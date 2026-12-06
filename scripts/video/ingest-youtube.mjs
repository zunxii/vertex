import { execFile } from "node:child_process";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";
import { youtubeVideoId } from "../../lib/video/youtube.mjs";
import { chunkCaptions } from "./captions.mjs";
import { videoDocument } from "./documents.mjs";
import { fetchYouTubeVideo } from "./providers/youtube.mjs";

const studio = fileURLToPath(new URL("../../studio/", import.meta.url));
const defaultCache = fileURLToPath(new URL(".cache/", import.meta.url));

async function lessonVideos() {
  const { stdout } = await promisify(execFile)(join(studio, "node_modules/.bin/sanity"), [
    "documents", "query",
    '*[_type == "lesson" && defined(videoUrl) && !(_id in path("drafts.**")) && !(_id in path("versions.**"))] | order(_id asc).videoUrl',
  ], { cwd: studio, timeout: 30000 });
  const urls = JSON.parse(stdout);
  if (!Array.isArray(urls) || !urls.length) throw new Error("No published lesson video URLs in the configured Studio dataset");

  const ids = new Set();
  let unsupported = 0;
  for (const url of new Set(urls)) {
    const id = youtubeVideoId(url);
    if (id) ids.add(id);
    else unsupported++;
  }
  return { ids: [...ids], unsupported };
}

async function readCache(path, id) {
  try {
    const document = JSON.parse(await readFile(path, "utf8"));
    if (document?._id === `video-youtube-${id}` && document._type === "video" &&
        Array.isArray(document.chapters) && Array.isArray(document.chunks) && document.chunks.length > 0) {
      return document;
    }
  } catch (error) {
    if (error.code !== "ENOENT" && !(error instanceof SyntaxError)) throw error;
  }
  return undefined;
}

async function writeAtomically(path, data) {
  const temporary = `${path}.${process.pid}.tmp`;
  await writeFile(temporary, data);
  await rename(temporary, path);
}

async function main() {
  const { values } = parseArgs({ options: {
    limit: { type: "string" },
    force: { type: "boolean" },
    output: { type: "string" },
    "cache-dir": { type: "string" },
    help: { type: "boolean" },
  } });

  if (values.help) {
    console.log("Usage: node scripts/video/ingest-youtube.mjs --output videos.ndjson [--limit 3] [--force] [--cache-dir PATH]");
    return;
  }
  if (!values.output) throw new Error("Set --output to an NDJSON file. Use --help for usage.");
  const limit = values.limit === undefined ? undefined : Number(values.limit);
  if (limit !== undefined && (!/^[1-9]\d*$/.test(values.limit) || !Number.isSafeInteger(limit))) {
    throw new Error("Set --limit to a positive integer");
  }

  const { ids, unsupported } = await lessonVideos();
  const cache = resolve(values["cache-dir"] ?? defaultCache);
  await mkdir(cache, { recursive: true });
  const queue = ids.slice(0, limit);
  const documents = [];
  const failed = [];
  let cached = 0;

  console.log(`${ids.length} distinct YouTube videos, ${queue.length} selected, ${unsupported} unsupported URLs.`);
  async function processVideo(id) {
    const path = join(cache, `video-youtube-${id}.json`);
    try {
      const previous = values.force ? undefined : await readCache(path, id);
      if (previous) {
        documents.push(previous);
        cached++;
        return false;
      }

      const { cues, chapters } = await fetchYouTubeVideo(id);
      const chunks = chunkCaptions(cues);
      if (!chunks.length) throw new Error("Caption track produced no transcript chunks");
      const doc = videoDocument(id, chapters, chunks);
      await writeAtomically(path, JSON.stringify(doc) + "\n");
      documents.push(doc);
      console.log(`${id}: ${doc.chunks.length} chunks, ${doc.chapters.length} chapters`);
    } catch (error) {
      failed.push(id);
      console.warn(`${id}: ${error.message}`);
    }
    return true;
  }

  for (let index = 0; index < queue.length; index += 2) {
    const attempted = await Promise.all(queue.slice(index, index + 2).map(processVideo));
    if (attempted.some(Boolean) && index + 2 < queue.length) await delay(1200);
  }

  if (!documents.length) throw new Error("No video documents were prepared");
  documents.sort((a, b) => a._id.localeCompare(b._id, "en"));
  const output = resolve(values.output);
  await mkdir(dirname(output), { recursive: true });
  await writeAtomically(output, documents.map((doc) => JSON.stringify(doc)).join("\n") + "\n");
  console.log(`Wrote ${documents.length} video documents (${cached} cached) to ${output}`);
  if (failed.length) {
    console.warn(`${failed.length} videos were skipped after errors. Rerun to retry: ${failed.join(", ")}`);
    process.exitCode = 1;
  }
}

try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
