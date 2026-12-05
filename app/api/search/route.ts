import { searchInput, type SearchEvent } from "../../search/contract";
import { searchLearning } from "../../../sanity/search/context";

const encoder = new TextEncoder();

function encodeEvent(event: SearchEvent) {
  return encoder.encode(`${JSON.stringify(event)}\n`);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = searchInput.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Enter a search query between 1 and 200 characters." },
      { status: 400 },
    );
  }

  const query = parsed.data.query;
  const controller = new AbortController();

  const onAbort = () => controller.abort();
  request.signal.addEventListener("abort", onAbort, { once: true });

  const stream = new ReadableStream<Uint8Array>({
    async start(streamController) {
      try {
        streamController.enqueue(encodeEvent({ type: "loading" }));
        const data = await searchLearning(query, controller.signal);
        if (controller.signal.aborted) return;
        streamController.enqueue(encodeEvent({ type: "results", data }));
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Search route failed:", error instanceof Error ? error.message : "Unknown error");
        streamController.enqueue(encodeEvent({ type: "error" }));
      } finally {
        request.signal.removeEventListener("abort", onAbort);
        try {
          streamController.close();
        } catch {
          // Stream may already be cancelled/closed.
        }
      }
    },
    cancel() {
      controller.abort();
      request.signal.removeEventListener("abort", onAbort);
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
