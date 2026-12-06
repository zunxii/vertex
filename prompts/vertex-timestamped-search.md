# Search real video moments in Vertex

## Goal

Make the video cards on `/search` link to real matching moments from the ingested Sanity video index. Keep the existing lesson search alongside them. Match the current search design, with the thumbnail timestamp and **Watch from mm:ss** action.

## Existing code and evidence

- Use Sanity best-practices GROQ guidance and the Context integration skill for the existing server-side split. Follow AGENTS.md sections 7, 9, 11, and 12.
- Inspect `sanity/search/catalog.ts`, `sanity/search/context.ts`, `app/api/search/route.ts`, `app/search/contract.ts`, `app/search/search-results.tsx`, and the existing YouTube lesson player. Reuse the lesson route builder and shared YouTube URL normalizer.
- Published Sanity has 119 indexed videos. For “Caching and revalidation,” a real chapter named “Caching overview” starts at 80 seconds. “Streaming with Suspense” has no chapters and has a published transcript match at 130 seconds. The SQL Injection lesson is still unindexed.
- The keyword path works today. The live Context connection is still unconfigured. Use the trusted Sanity read client to retrieve the internal video index for both search paths, so the browser and model see only public result fields and the model does not need direct access to video documents.

## Implementation

- Match normalized query terms against chapter labels first for each video. Only fall back to matching transcript chunks for a video when no relevant chapter matches. Rank precise multiword matches above weaker token matches. Use passed query parameters and filter arrays inside GROQ, with a small per-video bound on excerpts. Preserve all qualifying courses and lessons without a fixed page-level cap.
- Join the video index to published lesson placements through the canonical YouTube ID already used by ingestion. Produce video cards only for valid indexed moments attached to existing lessons. Keep lesson cards for published matches, including lessons with no ingested video. Deduplicate repeated moments and derive the course count from the combined list.
- Use the exact stored chapter label or a short transcript excerpt as evidence in each video card. Display the real timestamp in the thumbnail and action. Keep duration text only when its meaning is supported by stored data. Build same-site lesson links with `?start=SECONDS` at the provider’s whole-second precision and link to the player. Keep the Play gesture and background playback cleanup from the current lesson player.
- Feed the same timestamp matcher through keyword and Context-assisted search. Keep matching and ranking server-side. Treat missing results and upstream errors consistently with the existing UI. Do not pass full transcripts, arbitrary model queries, credentials, or provider URLs to the client.

## Files and verification

- Expect focused changes to the search result contract, UI, catalog/ranking, and Context orchestration. Add a server-only video query module or use the existing Sanity query module if it fits, and regenerate TypeGen if changing a named query. Add a player anchor only if needed. No new dependencies, schema changes, or Sanity writes.
- Run Node 22 lint, type check, and production build. Verify the live API returns a chapter match for “caching overview,” a transcript fallback for “suspense,” accurate result counts, relevant lesson cards, a valid empty state, and no fabricated moment for unindexed videos.
- In Chrome, submit those searches from the homepage, follow an actual timestamp action, press Play, and verify the active YouTube player starts at the reported second. Verify navigating away still stops playback and check the responsive layout. Report the separate live Context verification status based on installed credentials.
