import { setTimeout as delay } from "node:timers/promises";
import { cueText, parseTimestamp } from "../captions.mjs";

// Public YouTube player client identifier used by the reference ingestion adapter.
const playerKey = "AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8";
const client = {
  clientName: "IOS",
  clientVersion: "20.10.4",
  deviceModel: "iPhone16,2",
  hl: "en",
  gl: "US",
};
const captionAgent = `com.google.ios.youtube/${client.clientVersion} (${client.deviceModel}; U; CPU iOS 18_3_2 like Mac OS X)`;
const watchAgent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

async function fetchText(url, agent, init) {
  for (let attempt = 0; ; attempt++) {
    let response;
    try {
      response = await fetch(url, {
        ...init,
        headers: { "User-Agent": agent, "Accept-Language": "en-US,en", ...init?.headers },
        signal: AbortSignal.timeout(10000),
      });
      if (response.ok) return await response.text();
    } catch {
      if (attempt > 0) throw new Error(`Could not read ${new URL(url).hostname}`);
      response = undefined;
    }
    if (response && (attempt > 0 || (response.status !== 429 && response.status < 500))) {
      throw new Error(`HTTP ${response.status} from ${new URL(url).hostname}`);
    }
    await response?.body?.cancel();
    await delay(2000);
  }
}

async function fetchCues(id) {
  const player = JSON.parse(await fetchText(`https://www.youtube.com/youtubei/v1/player?key=${playerKey}`, captionAgent, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoId: id, context: { client } }),
  }));
  const status = player.playabilityStatus?.status;
  if (status && status !== "OK") throw new Error(`Video unavailable to the provider (${status})`);

  const tracks = player.captions?.playerCaptionsTracklistRenderer?.captionTracks ?? [];
  const priority = (track) => (track.languageCode?.startsWith("en") ? 2 : 0) + (track.kind === "asr" ? 0 : 1);
  const track = [...tracks].sort((a, b) => priority(b) - priority(a))[0];
  if (!track?.baseUrl) throw new Error("No public caption track");

  const captionUrl = new URL(track.baseUrl);
  if (captionUrl.origin !== "https://www.youtube.com") throw new Error("Unrecognized caption origin");
  captionUrl.searchParams.set("fmt", "json3");
  const body = (await fetchText(captionUrl, captionAgent)).trim();
  if (!body) throw new Error("Caption track returned no cues");

  const raw = body.startsWith("<")
    ? [...body.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/g)].map(([, attributes, text]) => ({
        start: Number(/\bstart="([\d.]+)"/.exec(attributes)?.[1]),
        duration: Number(/\bdur="([\d.]+)"/.exec(attributes)?.[1]),
        text,
      }))
    : (JSON.parse(body).events ?? []).filter((event) => Array.isArray(event.segs)).map((event) => ({
        start: event.tStartMs / 1000,
        duration: event.dDurationMs / 1000,
        text: event.segs.map((segment) => segment.utf8 ?? "").join(""),
      }));
  const cues = raw.flatMap(({ start, duration, text }) => {
    const normalized = cueText(text);
    if (!Number.isFinite(start) || start < 0 || !normalized) return [];
    const end = Number.isFinite(duration) && duration > 0 ? start + duration : start;
    return [{ start: parseTimestamp(start), end: parseTimestamp(end), text: normalized }];
  }).sort((a, b) => a.start - b.start || a.end - b.end);

  if (!cues.length) throw new Error("Caption track returned no usable cues");
  return { cues, duration: Number(player.videoDetails?.lengthSeconds) };
}

async function fetchChapters(id) {
  const html = await fetchText(`https://www.youtube.com/watch?v=${id}&hl=en`, watchAgent);
  const payload = /var ytInitialData\s*=\s*(\{.*?\});\s*<\/script>/s.exec(html)?.[1];
  if (!payload) throw new Error("Could not read published chapter markers");

  const chapters = new Map();
  function collect(node) {
    if (!node || typeof node !== "object") return;
    const marker = node.chapterRenderer ?? node.macroMarkersListItemRenderer;
    const label = marker?.title?.simpleText ?? marker?.title?.runs?.map((run) => run.text).join("");
    const milliseconds = Number(marker?.timeRangeStartMillis);
    if (typeof label === "string" && label.trim() && Number.isFinite(milliseconds) && milliseconds >= 0) {
      const startSeconds = parseTimestamp(milliseconds / 1000);
      if (!chapters.has(startSeconds)) chapters.set(startSeconds, { startSeconds, label: label.trim() });
    }
    Object.values(node).forEach(collect);
  }
  collect(JSON.parse(payload));
  return [...chapters.values()];
}

export async function fetchYouTubeVideo(id) {
  const { cues, duration } = await fetchCues(id);
  const chapters = await fetchChapters(id);
  return { cues, chapters: chapters.filter(({ startSeconds }) => !duration || startSeconds < duration) };
}
