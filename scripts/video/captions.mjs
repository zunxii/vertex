const maxChunkLength = 400;
const maxChunkSpan = 30;
const maxCueGap = 7;

const timestamp = /^(?:(\d{2,}):)?([0-5]\d):([0-5]\d)(?:[.,](\d{3}))?$/;

export function parseTimestamp(value) {
  const match = typeof value === "string" ? timestamp.exec(value) : null;
  if (match) {
    const [, hours, minutes, seconds, milliseconds] = match;
    value = Number(hours ?? 0) * 3600 + Number(minutes) * 60 + Number(seconds) + Number(milliseconds ?? 0) / 1000;
  }
  if (typeof value !== "number" || value < 0 || !Number.isSafeInteger(Math.round(value * 1000))) {
    throw new Error("Invalid timestamp");
  }
  return Math.round(value * 1000) / 1000;
}

export function cueText(source) {
  const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", lrm: "", rlm: "" };
  return source
    .replace(/<\/?(?:b|i|u|c|v|lang|ruby|rt|font)(?:[ .][^<>]*)?>|<\d{2,}:\d{2}[:.][\d:.]+>/gi, "")
    .replace(/&([a-z]+|#\d+|#x[0-9a-f]+);/gi, (entity, key) => {
      if (!key.startsWith("#")) return Object.hasOwn(entities, key) ? entities[key] : entity;
      const code = key.toLowerCase().startsWith("#x") ? Number.parseInt(key.slice(2), 16) : Number(key.slice(1));
      return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : entity;
    })
    .replace(/\s+/g, " ")
    .trim();
}

export function parseCaptions(source, format) {
  const blocks = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim().split(/\n[ \t]*\n+/);
  if (format === ".vtt") {
    if (!/^WEBVTT(?:[ \t][^\n]*)?(?:\n|$)/.test(blocks[0])) throw new Error("Missing WEBVTT header");
    blocks.shift();
  }

  const cues = [];
  for (const [index, block] of blocks.entries()) {
    if (format === ".vtt" && /^(?:NOTE(?:[ \t]|\n|$)|STYLE(?:\n|$)|REGION(?:\n|$))/.test(block)) continue;
    const lines = block.split("\n");
    const timingIndex = lines[0].includes("-->") ? 0 : 1;
    const match = /^\s*(\S+)\s+-->\s+(\S+)(?:[ \t]+.*)?\s*$/.exec(lines[timingIndex] ?? "");
    if (!match) throw new Error(`Cue block ${index + 1} has no valid timing line`);
    const start = parseTimestamp(match[1]);
    const end = parseTimestamp(match[2]);
    if (end <= start) throw new Error(`Cue block ${index + 1} must end after it starts`);
    const text = cueText(lines.slice(timingIndex + 1).join(" "));
    if (text) cues.push({ start, end, text });
  }
  if (cues.length === 0) throw new Error("No nonempty timed captions");
  return cues.sort((a, b) => a.start - b.start || a.end - b.end);
}

function removeOverlap(previous, next) {
  const before = previous.split(" ");
  const after = next.split(" ");
  for (let size = Math.min(before.length, after.length); size > 0; size--) {
    if (before.slice(-size).every((word, index) => word === after[index])) {
      return after.slice(size).join(" ");
    }
  }
  return next;
}

function fragments(text) {
  const parts = [];
  while (text.length > maxChunkLength) {
    const limit = /[\uD800-\uDBFF]/.test(text[maxChunkLength - 1]) ? maxChunkLength - 1 : maxChunkLength;
    const end = text.lastIndexOf(" ", limit);
    const boundary = end > 0 ? end : limit;
    parts.push(text.slice(0, boundary));
    text = text.slice(boundary).trimStart();
  }
  if (text) parts.push(text);
  return parts;
}

export function chunkCaptions(cues) {
  const chunks = [];
  let previous;
  let current;
  let lastEnd = 0;

  for (const cue of cues) {
    const text = previous && cue.start <= previous.end ? removeOverlap(previous.text, cue.text) : cue.text;
    previous = cue;
    for (const part of fragments(text)) {
      if (current && cue.start - current.startSeconds < maxChunkSpan &&
          cue.start - lastEnd <= maxCueGap && current.text.length + part.length + 1 <= maxChunkLength) {
        current.text += ` ${part}`;
      } else {
        current = { startSeconds: cue.start, text: part };
        chunks.push(current);
      }
      lastEnd = cue.end;
    }
  }
  return chunks;
}
