import { searchInput, type SearchEvent } from "../../search/contract";
import { searchLearning } from "../../../sanity/search/context";

const encoder = new TextEncoder();

function encodeEvent(event: SearchEvent) {
  return encoder.encode(`${JSON.stringify(event)}\n`);
}

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return Response.json({ error: "Cross-site search requests are unavailable." }, { status: 403 });
  }
  if (Number(request.headers.get("content-length")) > 4096) {
    return Response.json({ error: "Search request is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 4096) {
      return Response.json({ error: "Search request is too large." }, { status: 413 });
    }
    body = JSON.parse(text);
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
      } catch {
        if (controller.signal.aborted) return;
        console.error("Vertex search could not read the published catalog.");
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
