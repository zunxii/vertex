import { createHash } from "node:crypto";
import { parseTimestamp } from "./captions.mjs";

function keyed(items, type, textField) {
  const unique = new Map();
  for (const item of items) {
    const fingerprint = JSON.stringify([item.startSeconds, item[textField]]);
    const key = createHash("sha256").update(fingerprint).digest("hex").slice(0, 20);
    unique.set(key, { _key: key, _type: type, ...item });
  }
  return [...unique.values()];
}

function readChapters(chapters = []) {
  if (!Array.isArray(chapters)) throw new Error("chapters must be an array");
  const labels = new Map();
  for (const chapter of chapters) {
    const label = typeof chapter?.label === "string" ? chapter.label.trim() : "";
    if (!label) throw new Error("Each chapter needs a nonempty label");
    const startSeconds = parseTimestamp(chapter.startSeconds);
    if (labels.has(startSeconds) && labels.get(startSeconds) !== label) {
      throw new Error(`Conflicting chapters start at ${startSeconds} seconds`);
    }
    labels.set(startSeconds, label);
  }
  return [...labels].sort(([a], [b]) => a - b).map(([startSeconds, label]) => ({ startSeconds, label }));
}

export function videoDocument(id, chapters, chunks) {
  return {
    _id: `video-youtube-${id}`,
    _type: "video",
    url: `https://www.youtube.com/watch?v=${id}`,
    chapters: keyed(readChapters(chapters), "videoChapter", "label"),
    chunks: keyed(chunks, "videoChunk", "text"),
  };
}
