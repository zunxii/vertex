# Offline video indexing

The pipeline builds Sanity `video` documents with timestamped transcript chunks and chapter labels.

## Fetch published YouTube captions

From the repo root on Node 22, with the Studio CLI signed in:

```sh
node scripts/video/ingest-youtube.mjs --limit 3 --output /tmp/vertex-videos-smoke.ndjson
node scripts/video/ingest-youtube.mjs --output /tmp/vertex-videos.ndjson
```

The command reads published lesson URLs from the configured Studio dataset and fetches captions and chapter markers from YouTube. It reuses successful records in `scripts/video/.cache/`. Use `--force` to refresh them or `--cache-dir PATH` to use a different cache. Failures are logged by video ID. A partial run writes only the successful records, returns a nonzero exit status, and retries failed videos on the next run. Review and validate the output before importing.

YouTube’s caption endpoint can change. Use the manifest command below for videos with a caption export.

## Import caption exports

The manifest command reads local files and writes NDJSON to stdout.

Create a JSON manifest with one record per video. For example, this record uses a seeded lesson to look up its YouTube ID:

```json
[
  {
    "lessonSlug": "nextjs-app-router-in-depth-caching-and-revalidation",
    "captions": "captions/caching-and-revalidation.vtt",
    "chapters": []
  }
]
```

You can use `url` instead of `lessonSlug`. If both are present, they must identify the same video. Copy chapter markers from the video source as `{ "startSeconds": 45.5, "label": "Chapter label" }` records. Times may also use a string such as `"00:00:45.500"`. Caption paths are relative to the manifest and can use WebVTT or SRT. The seed files contain video metadata, so supply the caption exports separately.

From the repo root on Node 22:

```sh
node scripts/video/ingest.mjs path/to/manifest.json > path/to/videos.ndjson
```

The CLI validates the entire manifest before emitting documents. Watch, short and embed URLs for the same video produce the same ID. Identical duplicate inputs are collapsed. Differing inputs for the same video produce an error. Each transcript chunk uses its first cue’s start time. Long cues are split while retaining their original timing.

Review the generated file and validate it against the Studio schema. From the Studio workspace, specify your input file and intended dataset:

```sh
npm exec -- sanity documents validate --file /absolute/path/to/videos.ndjson --yes
npm exec -- sanity datasets import --dataset DATASET /absolute/path/to/videos.ndjson --replace
```

The import replaces video documents with the same IDs on reruns. Only include generated video documents in that file. The loader needs the permissions of your signed-in Sanity CLI account. No network calls or credentials are used while generating the file.
