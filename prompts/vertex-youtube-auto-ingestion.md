# Automatically ingest Vertex’s YouTube lessons

## Goal

Adapt the YouTube fetching workflow from [vertex-learning](https://github.com/zunxii/vertex-learning/blob/main/studio/scripts/ingest/README.md) for this Vertex workspace. Fetch the existing public caption tracks and available chapter markers for the published lesson videos, build documents using our existing schema, and populate the standalone Studio’s Video intelligence view.

## Evidence and skills

- Apply the Sanity migration and best-practices skills for deterministic conversion, validation, and scoped Sanity CLI imports.
- Inspect the reference repository’s ingestion runner, YouTube adapter, and NDJSON builder. Inspect the existing `scripts/video/`, shared `lib/video/youtube.mjs`, Studio video schema, and Structure entry. All 120 seeded YouTube IDs match the reference repo.
- The reference adapter fetched 293, 205, and 73 caption cues for three actual Vertex videos. Those videos had 21, 6, and 0 chapter markers. The adapter uses an undocumented YouTube endpoint that may change. [Reference YouTube adapter](https://github.com/zunxii/vertex-learning/blob/main/studio/scripts/ingest/providers/youtube.mjs)

## Implementation

- Add a separate automatic fetch command that reads published lesson URLs from the configured Sanity dataset, deduplicates by the existing shared URL parser, and fetches captions and chapters using a focused YouTube adapter. Preserve manual WebVTT and SRT ingestion for any unavailable caption track.
- Normalize the provider data into the existing chunking and document format. Keep stable document IDs, array keys, ordering, and timestamps. Preserve the existing empty-chapters behavior when a video supplies none.
- Cache fetched data locally outside version control, throttle provider requests, set timeouts, and retry transient failures within a fixed budget. Report missing captions and unsupported videos by ID. An unavailable video may be retried later. A partial caption or failed response must not become an empty transcript document.
- Generate NDJSON using the local schema shape, validate it with the standalone Studio CLI, and import validated video documents into `production` with Sanity CLI. Replace existing video records only for matching generated video IDs so reruns converge. Leave course, lesson, and seed data intact. No Studio deployment or search changes are part of this work.

## Checks and expected files

- Update the local `scripts/video/` code and guide, adding only the provider adapter, fetch command, and cache ignore rule needed. Reuse the current output builder and schema wherever possible.
- Smoke-test a small sample first, then run the published catalog. Validate the generated NDJSON, import once validated, and query production for total videos, videos with transcripts and chapters, and any published lesson video IDs with no record.
- Verify cached reruns, sorted timestamps, stable IDs, real caption text, chapterless videos, and failures. Run Node 22 lint and type check.
- Manual check: refresh the local Studio, open **Structure → Video intelligence**, and select the video for Caching and revalidation. Check its published chapters and transcript chunks against the imported video ID.
