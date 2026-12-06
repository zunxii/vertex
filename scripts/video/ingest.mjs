import { readFile } from "node:fs/promises";
import { dirname, extname, resolve } from "node:path";
import { youtubeVideoId } from "../../lib/video/youtube.mjs";
import { chunkCaptions, parseCaptions } from "./captions.mjs";

import { videoDocument } from "./documents.mjs";

const seedPath = new URL("../seed/videos.json", import.meta.url);

function youtubeId(entry, seed) {
  const fromUrl = entry.url === undefined ? undefined : youtubeVideoId(entry.url);
  const fromSeed = entry.lessonSlug === undefined ? undefined
    : typeof entry.lessonSlug === "string" && Object.hasOwn(seed, entry.lessonSlug)
      ? seed[entry.lessonSlug]?.id : undefined;

  if (entry.url !== undefined && !fromUrl) throw new Error("Enter a supported HTTPS YouTube URL");
  if (entry.lessonSlug !== undefined && !fromSeed) throw new Error("Unknown lessonSlug in scripts/seed/videos.json");
  if (fromUrl && fromSeed && fromUrl !== fromSeed) throw new Error("URL and seeded lesson video do not match");

  const id = fromUrl ?? fromSeed;
  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) throw new Error("Provide a URL or a seeded lessonSlug");
  return id;
}

async function buildDocument(entry, directory, seed) {
  if (!entry || typeof entry !== "object") throw new Error("Expected a video record");
  const id = youtubeId(entry, seed);
  const format = typeof entry.captions === "string" ? extname(entry.captions).toLowerCase() : "";
  if (![".vtt", ".srt"].includes(format)) throw new Error("Provide a .vtt or .srt caption file");
  let chunks;
  try {
    const captionSource = await readFile(resolve(directory, entry.captions), "utf8");
    chunks = chunkCaptions(parseCaptions(captionSource, format));
  } catch (error) {
    throw new Error(`${entry.captions}: ${error.message}`);
  }

  return videoDocument(id, entry.chapters, chunks);
}

async function main(args) {
  if (args.includes("--help")) {
    console.log("Usage: node scripts/video/ingest.mjs manifest.json > videos.ndjson");
    return;
  }
  if (args.length !== 1) throw new Error("Provide one JSON manifest. Use --help for usage.");

  const path = resolve(args[0]);
  const entries = JSON.parse(await readFile(path, "utf8"));
  if (!Array.isArray(entries) || entries.length === 0) throw new Error("Manifest must contain a nonempty array of video records");
  const seed = JSON.parse(await readFile(seedPath, "utf8"));
  const documents = new Map();

  for (const [index, entry] of entries.entries()) {
    try {
      const doc = await buildDocument(entry, dirname(path), seed);
      const existing = documents.get(doc._id);
      if (existing && JSON.stringify(existing) !== JSON.stringify(doc)) {
        throw new Error(`Different inputs describe the same video (${doc._id})`);
      }
      documents.set(doc._id, doc);
    } catch (error) {
      throw new Error(`Manifest record ${index + 1}: ${error.message}`);
    }
  }

  const lines = [...documents.values()].sort((a, b) => a._id.localeCompare(b._id, "en")).map((doc) => JSON.stringify(doc));
  process.stdout.write(lines.join("\n") + "\n");
  process.stderr.write(`Prepared ${documents.size} video document${documents.size === 1 ? "" : "s"}.\n`);
}

try {
  await main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
