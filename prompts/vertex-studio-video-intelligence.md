# Show video intelligence in Sanity Studio

Add a **Video intelligence** entry to the standalone Studio’s Content navigation so the user can inspect the output of offline video ingestion.

Use the Sanity best-practices Studio Structure guidance. The existing custom list in `studio/structure.ts` only includes Courses, Lessons, Instructors, and Categories. The registered `video` schema in `studio/schemaTypes/video.ts` already provides read-only URL, chapters with start times, and transcript chunks with start times. The production dataset currently has zero published video documents.

Add the entry in `studio/structure.ts` using the existing document list builder and remove new-document templates from that list so it guides users to ingestion. Keep the existing schema and dataset. No documents, transcript content, or remote deployment will be created as part of this navigation fix.

Run the Studio type check and build. Verify locally at `http://localhost:3333`. In the browser, sign in, open **Video intelligence** from the Structure tool, and confirm the list opens. After an authorized caption import, selecting a video should show its authored chapters and timestamped transcript chunks.
