# Build the Vertex content model and server-only Sanity data layer

## Goal

Turn Vertex's existing embedded `/studio` into an authoring interface for courses, modules, lessons, instructors, and categories. Add a typed, server-only data layer for the existing Next.js app to consume. Keep the existing project `0lkr9x7w`, dataset `production`, and Node 22 target.

## Context inspected

- Read `AGENTS.md`, the Sanity best-practices and content-modeling skills, their schema, GROQ, reference, TypeGen, and Next.js guidance, the official Sanity query and dataset docs, and the installed Next.js server/client and Cache Components guidance.
- Inspected the existing user-created `/studio` route, `sanity.config.ts`, `sanity.cli.ts`, schema registry, Studio structure, generated Sanity client helpers, Next.js config, manifests, and environment variable names. The scaffold is embedded with an empty schema and the generic read client lacks a server-only boundary.
- The user selected the existing embedded Studio. This overrides the standalone layout in `AGENTS.md`. Update just the conflicting architecture guidance to record that choice and distinguish Studio editor sessions from the web app's private server token.
- An unauthenticated Content Lake count query succeeds and returns zero visible documents. No application read token is configured. Check authenticated dataset visibility and document count including drafts before changing any remote setting.

## Schema and Studio

| Type | Kind | Fields and relationships |
| --- | --- | --- |
| Course | Document | Title, unique slug, summary, cover image with alt text, level, nonnegative price, optional popular flag, nonnegative student count, learning outcomes containing icon/title/description, instructor reference, category reference, ordered embedded modules |
| Module | Embedded object | Title, summary, ordered references to lessons |
| Lesson | Document | Title, unique slug, video URL, poster image with alt text, duration in seconds, free-preview flag, nonnegative student count, Portable Text notes, key points, optional pro tip, typed resources containing type/title/description/URL |
| Instructor | Document | Name, unique slug, photo with alt text, expertise, Portable Text bio |
| Category | Document | Title, unique slug, description |

- Use meaningful Studio labels, required fields where feasible, safe URL protocols, positive duration validation, nonnegative counts and prices, and concise previews. Use a fixed beginner/intermediate/advanced level set and a numeric USD price. Free preview is display metadata.
- Use strong references for authored relationships. Keep module position derived from course array order and lesson position from module reference order. Resolve course membership through reverse containment references and keep a lesson usable in multiple courses.
- Configure the Studio navigation around Courses, Lessons, Instructors, and Categories. Modules are edited as part of Courses. Keep Vision and the existing `/studio` URL. Adapt any incompatible generated route setting to the repo's Next.js Cache Components configuration.

## Server data layer

- Adapt the existing Sanity client into a lazy server-only client using `import "server-only"`, the published perspective, the existing public project and dataset identifiers, and a private read-only `SANITY_API_READ_TOKEN`. Keep image URL construction separate from credentialed requests. Remove the unused generated Live helper if it has zero callers.
- Add parameterized `defineQuery` projections and narrow read functions for the course catalog, course by slug, lesson in a course or its course memberships, instructor by slug and associated courses, and category listing. Filter unavailable references without changing the ordering of valid ones. Handle missing single records as `null` and empty collections as arrays. Surface connection/configuration failures.
- Configure Sanity TypeGen using the CLI config and check in the generated TypeScript query types. Add a repeatable TypeGen command and update the canonical `.env.example` and project README with the setup and checks.
- Leave the current learner UI and Clerk integration in place. This work supplies the data contract and editor. Search, ingestion, authored content, and progress are separate tasks.

## Shared Sanity settings covered by this approval

- Use the existing `production` dataset. If it is public and an authenticated count confirms it is still empty, set it to private. Stop for a decision if an existing public dataset contains documents or if CLI permissions prevent the change. Preserve all documents and other dataset settings.
- If a server read token is still missing, create a viewer-only token named `Vertex web read — local development` and write it directly to the ignored root `.env.local` under `SANITY_API_READ_TOKEN`. Avoid exposing it in output or modifying existing unrelated variables. Reuse a working token if one appears.
- Verify that local embedded Studio can reach the configured dataset. Add the exact authenticated CORS origin `http://localhost:3000` only if missing. This approval covers that local development origin. Production publishing and external Studio registration depend on the deployed URL and are separate from this local implementation.

## Files and acceptance checks

- Touch the existing `sanity/` schema, structure, and server data files, `sanity.config.ts`, `sanity.cli.ts`, the existing Studio catch-all route where needed, `package.json` and its lockfile if needed, `.env.example`, `README.md`, and the conflicting architecture notes in `AGENTS.md`.
- On Node 22, run Sanity schema extraction and TypeGen, followed by web lint, TypeScript, and the production build. Validate query syntax and fixture results for cross-course membership and ordering. Run a scoped authenticated read against the live private dataset and confirm its unauthenticated endpoint rejects reads.
- Start or restart Next.js on Node 22, load the learner homepage, Clerk sign-in, `/studio`, and a nested Studio route. Check schema registrations and the editor shell. Verify authenticated editor navigation when an authorized browser session is available.
- In Studio, open Courses and confirm the module editor can select existing lesson references. Open Lessons to verify Portable Text notes and resources. Check the Instructor and Category entries and read functions without creating test documents in the production dataset.

## User correction during execution

Use a standalone Studio in `studio/` instead of the embedded scaffold. Move Studio configuration and schema files to that workspace, retire the generated Next.js Studio route, and preserve the web Cache Components configuration. Keep credentials and dependencies isolated between workspaces. Smoke-test the local editor at port 3333, the learner app at port 3000, and the absence of the old build error. The authorized read-token and empty-dataset privacy checks still apply. The already configured authenticated Studio origin is `http://localhost:3333`. This correction replaces the embedded-route instructions above.
