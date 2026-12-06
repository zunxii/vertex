# Vertex offline video ingestion

Build the Node 22 CLI that generates Sanity `video` documents with timestamped transcript chunks and chapter markers. This is offline tooling for the existing YouTube lesson videos.

## Existing code and evidence

- Use the Sanity best-practices and migration skills for schema validation and repeatable import. Read `AGENTS.md` sections 8 and 9, `studio/schemaTypes/index.ts`, the existing lesson schema and player, and `scripts/seed/videos.json` and `scripts/seed/seed.ndjson`.
- All 120 lesson links in the current seed are YouTube. The metadata file has IDs, titles, channels, durations, and source queries. Live Sanity has zero video documents. Caption cues and chapter times do not exist in either seed.
- Use supplied WebVTT or SRT caption exports and a manifest of source chapter timestamps as input. The YouTube caption download API requires permission to edit the video’s captions. [Google’s caption download reference](https://developers.google.com/youtube/data/reference/rest/v3/captions/download)

## Implementation

- Register the internal `video` document type in the standalone Studio. It stores a canonical video URL and ordered arrays of `{startSeconds, label}` chapters and `{startSeconds, text}` transcript chunks. Validate timestamps, order, nonempty labels and text, and repeated entries. Preserve source timing in the stored data.
- Build a manifest-driven CLI with deterministic identifiers derived from normalized YouTube URLs. Match provided IDs and lesson videos, and deduplicate watch, short, and embed URL variants. Accept caption paths relative to the manifest and authored chapter timestamps. Validate all entries before writing output. Conserve caption meaning while merging short neighboring cues and deduplicating overlap, and bound chunk length and span. Missing chapters remain an empty array. Missing required captions fail with a file or record error.
- Generate import-ready NDJSON to stdout for review or file redirection. Document an explicit Sanity CLI import command using scoped input. Keep source files intact. This task builds and verifies the pipeline locally. Publishing real video documents requires supplied caption files, and any production import or schema deployment is a separate remote operation.
- Keep the pipeline independent from the request path. Leave existing search, playback, course and lesson content, and seed files intact. Do not create transcript text or invent chapter markers for the published catalog.

## Expected changes and verification

- Add the CLI and concise usage instructions, Studio video schema registration, and regenerated Sanity types if needed. Use no long-lived write secret and do not log credentials or full captions.
- Test valid WebVTT and SRT cues, normalized duplicate URLs, imported chapter order, long cues, malformed input, and repeatable IDs. Confirm every generated line fits the Studio schema. Run the Node 22 web type check and lint plus the Studio type check and build.
- Manual check: prepare one manifest record with a seeded lesson URL, a caption export path, and actual chapter starts. Run the CLI twice and compare the outputs. Inspect the resulting NDJSON, then import that reviewed file with Sanity CLI when ready.
