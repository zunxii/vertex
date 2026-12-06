import "server-only";

import { createMCPClient, type MCPClient } from "@ai-sdk/mcp";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText, Output, stepCountIs, tool } from "ai";
import { z } from "zod";
import type { SearchResponse } from "../../app/search/contract";
import {
  catalogQuery,
  keywordSearch,
  queryWords,
  rankCourses,
  searchCourses,
  searchTerms,
  type SearchCourses,
} from "./catalog";

import { findVideoMoments } from "./moments";

const DEFAULT_MODEL = "gpt-5-mini";
const INITIAL_CONTEXT_TTL_MS = 5 * 60 * 1000;
const MCP_TIMEOUT_MS = 14_000;
const INITIAL_CONTEXT_TIMEOUT_MS = 5_000;

let cachedInitialContext: { url: string; value: string; expiresAt: number } | null = null;

const SEARCH_SYSTEM_PROMPT = `You are the search intent router for Vertex, a developer learning platform.

Schema notes:
- Published content lives in course and lesson documents.
- Each course embeds an ordered modules array, and each module holds ordered references to lesson documents.
- Lessons do not store their parent course directly; the search_catalog tool traverses courses -> modules -> lessons and searches course titles/summaries, module titles/summaries, lesson titles, keyPoints, and Notes plain text.

Rules:
- Use search_catalog with concise keyword terms derived from the user's query (and direct technical equivalents when the user asks in plain English, such as auth -> clerk/session/login or styling -> css/tailwind).
- Keep terms focused and grounded. For gibberish or off-topic queries, pass only the literal query terms and do not broaden to unrelated topics.
- Do not fabricate courses, lessons, durations, or timestamps.`;

const intentToolSchema = z.object({
  terms: z.array(z.string().trim().min(1).max(40)).min(1).max(12),
});

const intentOutputSchema = z.object({
  terms: z.array(z.string().trim().min(1).max(40)).max(12),
});

type SearchConfig = {
  mcpUrl: string;
  orgToken: string;
  openAiKey: string;
  modelId: string;
};

export function getSearchConfig(): SearchConfig | null {
  const mcpUrl = process.env.SANITY_CONTEXT_MCP_URL?.trim();
  const orgToken = process.env.SANITY_ORGANIZATION_TOKEN?.trim();
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const modelId = process.env.OPENAI_SEARCH_MODEL?.trim() || DEFAULT_MODEL;

  if (!mcpUrl || !orgToken || !openAiKey) return null;
  return { mcpUrl, orgToken, openAiKey, modelId };
}

function combineSignals(parent?: AbortSignal, timeoutMs?: number): AbortSignal {
  const signals: AbortSignal[] = [];
  if (parent) signals.push(parent);
  if (timeoutMs && timeoutMs > 0) signals.push(AbortSignal.timeout(timeoutMs));
  if (signals.length === 0) return new AbortController().signal;
  if (signals.length === 1) return signals[0];
  return AbortSignal.any(signals);
}

async function fetchInitialContext(mcpUrl: string, token: string, parentSignal?: AbortSignal): Promise<string | null> {
  const now = Date.now();
  if (cachedInitialContext && cachedInitialContext.url === mcpUrl && cachedInitialContext.expiresAt > now) {
    return cachedInitialContext.value;
  }

  try {
    const url = new URL(mcpUrl);
    url.pathname = `${url.pathname.replace(/\/$/, "")}/initial-context`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: combineSignals(parentSignal, INITIAL_CONTEXT_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const text = (await response.text()).trim();
    if (!text) return null;
    cachedInitialContext = { url: mcpUrl, value: text, expiresAt: now + INITIAL_CONTEXT_TTL_MS };
    return text;
  } catch {
    return null;
  }
}

type McpToolMap = Awaited<ReturnType<MCPClient["tools"]>>;
type McpTool = McpToolMap[string];

function findGroqTool(tools: McpToolMap): McpTool | null {
  return typeof tools.groq_query?.execute === "function" ? tools.groq_query : null;
}

function parseCoursesFromMcpResult(rawResult: unknown): SearchCourses {
  if (typeof rawResult !== "object" || rawResult === null) {
    throw new Error("Invalid Context MCP tool response");
  }

  const record = rawResult as {
    isError?: boolean;
    structuredContent?: unknown;
    content?: Array<{ type?: string; text?: string }>;
  };

  if (record.isError) {
    throw new Error("Context MCP GROQ tool returned an error");
  }

  const candidates: unknown[] = [];
  if (record.structuredContent !== undefined) {
    candidates.push(record.structuredContent);
  }
  if (Array.isArray(record.content)) {
    for (const part of record.content) {
      if (part?.type === "text" && typeof part.text === "string") {
        try {
          candidates.push(JSON.parse(part.text));
        } catch {
          // Ignore non-JSON text parts if another part carries JSON.
        }
      }
    }
  }

  for (const candidate of candidates) {
    const payload =
      typeof candidate === "object" && candidate !== null && !Array.isArray(candidate)
        ? ((candidate as { result?: unknown; data?: unknown }).result ??
           (candidate as { result?: unknown; data?: unknown }).data ??
           candidate)
        : candidate;

    const parsed = searchCourses.safeParse(payload);
    if (parsed.success) {
      return parsed.data;
    }
  }

  throw new Error("Context MCP response did not match published course schema");
}

async function runContextSearch(
  query: string,
  config: SearchConfig,
  parentSignal?: AbortSignal,
): Promise<SearchResponse> {
  const endpoint = new URL(config.mcpUrl);
  if (endpoint.origin !== "https://api.sanity.io" ||
      !/\/context\/organizations\/[^/]+\/mcp\/[^/]+\/?$/u.test(endpoint.pathname)) {
    throw new Error("Invalid Sanity Context endpoint");
  }

  const original = queryWords(query);
  const queryTerms = searchTerms(query);
  if (original.length === 0 || queryTerms.length === 0) {
    return { results: [], courseCount: 0, source: "context" };
  }

  const signal = combineSignals(parentSignal, MCP_TIMEOUT_MS);
  let mcpClient: MCPClient | undefined;

  const onAbort = () => {
    void mcpClient?.close().catch(() => {});
  };
  signal.addEventListener("abort", onAbort, { once: true });

  try {
    const [client, initialContext] = await Promise.all([
      createMCPClient({
        transport: {
          type: "http",
          url: config.mcpUrl,
          headers: { Authorization: `Bearer ${config.orgToken}` },
        },
        initializationOptions: {
          timeout: 6_000,
          signal,
        },
        maxRetries: 0,
      }),
      fetchInitialContext(config.mcpUrl, config.orgToken, signal),
    ]);
    mcpClient = client;

    const mcpTools = await client.tools();
    const groqTool = findGroqTool(mcpTools);
    if (!groqTool) {
      throw new Error("Configured Context MCP endpoint does not expose a GROQ query tool");
    }

    const capturedCourses = new Map<string, SearchCourses[number]>();
    const queriedTerms = new Set<string>();

    function mergeCourses(incoming: SearchCourses) {
      for (const course of incoming) {
        const previous = capturedCourses.get(course._id);
        if (!previous) {
          capturedCourses.set(course._id, course);
          continue;
        }
        const matchedNoteIds = new Set<string>();
        for (const mod of previous.modules) {
          for (const item of mod.lessons) {
            if (item?.noteMatch) matchedNoteIds.add(item._id);
          }
        }
        capturedCourses.set(course._id, {
          ...course,
          modules: course.modules.map((mod) => ({
            ...mod,
            lessons: mod.lessons.map((item) =>
              item ? { ...item, noteMatch: item.noteMatch || matchedNoteIds.has(item._id) } : item,
            ),
          })),
        });
      }
    }

    async function queryOverContext(terms: string[]) {
      const normalized = searchTerms(terms.join(" "));
      if (normalized.length === 0) {
        return { matchedCourseCount: 0, matchedLessonCount: 0, sampleLessonTitles: [] as string[] };
      }

      const groq = catalogQuery(normalized);
      const toolResult = await groqTool!.execute(
        { query: groq },
        { toolCallId: crypto.randomUUID(), messages: [], abortSignal: signal, context: {} },
      );

      const courses = parseCoursesFromMcpResult(toolResult);
      mergeCourses(courses);
      queriedTerms.add([...normalized].sort().join(" "));

      const preview = rankCourses(courses, queryWords(terms.join(" ")), normalized, "context");
      const lessonTitles = [
        ...new Set(preview.results.filter((entry) => entry.kind === "lesson").map((entry) => entry.title)),
      ];

      return {
        matchedCourseCount: preview.courseCount,
        matchedLessonCount: lessonTitles.length,
        sampleLessonTitles: lessonTitles.slice(0, 15),
      };
    }

    const initialContextTool =
      !initialContext && mcpTools.initial_context && typeof mcpTools.initial_context.execute === "function"
        ? mcpTools.initial_context
        : null;

    const tools = {
      search_catalog: tool({
        description:
          "Search published Vertex courses, embedded modules, and lessons using normalized keyword terms.",
        inputSchema: intentToolSchema,
        execute: async ({ terms }) => queryOverContext(terms),
      }),
      ...(initialContextTool
        ? {
            initial_context: tool({
              description: "Fetch the Context endpoint schema overview and dataset instructions.",
              inputSchema: z.object({}),
              execute: async () =>
                initialContextTool.execute(
                  {},
                  { toolCallId: crypto.randomUUID(), messages: [], abortSignal: signal, context: {} },
                ),
            }),
          }
        : {}),
    };

    const instructions = initialContext
      ? `${SEARCH_SYSTEM_PROMPT}\n\n# Data reference\n\n${initialContext}`
      : SEARCH_SYSTEM_PROMPT;

    const openai = createOpenAI({ apiKey: config.openAiKey });
    const result = await generateText({
      model: openai(config.modelId),
      instructions,
      prompt: `Search query: ${JSON.stringify(query)}`,
      tools,
      stopWhen: stepCountIs(4),
      maxRetries: 0,
      output: Output.object({ schema: intentOutputSchema }),
      abortSignal: signal,
      timeout: { totalMs: MCP_TIMEOUT_MS },
    });

    if (!queriedTerms.has([...queryTerms].sort().join(" "))) {
      await queryOverContext(queryTerms);
    }

    const modelTerms = searchTerms(result.output.terms.join(" "));
    const mergedTerms = [...new Set([...queryTerms, ...modelTerms])].slice(0, 12);

    const moments = await findVideoMoments(queryTerms, mergedTerms, signal);
    return rankCourses([...capturedCourses.values()], original, mergedTerms, "context", moments);
  } finally {
    signal.removeEventListener("abort", onAbort);
    await mcpClient?.close().catch(() => {});
  }
}

export async function searchLearning(query: string, signal?: AbortSignal): Promise<SearchResponse> {
  const config = getSearchConfig();
  if (!config) {
    return keywordSearch(query, signal);
  }

  try {
    return await runContextSearch(query, config, signal);
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }
    console.warn("Sanity Context search unavailable; falling back to direct Sanity keyword search.");
    return keywordSearch(query, signal);
  }
}
