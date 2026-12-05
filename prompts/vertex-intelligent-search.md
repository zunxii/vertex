# Vertex intelligent search

## Goal and scope

Connect the homepage search to `/search?q=…`, a server-side streaming `POST /api/search` route, and the Sanity Context MCP. Follow `design/Vertex Search Results_ Data Fetching-4.png` for the results page. Search published courses and their lessons and show ranked lesson and video cards. The same lesson can appear in both forms when its written content and its video are relevant.

The live production dataset currently contains 10 courses, 120 lessons, and zero video documents. The seed video file contains YouTube metadata without chapter or transcript timestamps. Use the lesson’s actual video and poster for a video card and link to playback from the beginning. Add no fabricated moments, clip lengths, or labels that imply a timestamp was found. The lesson route already supports explicit start times when timestamp data becomes available.

## Skills and code inspected

- Use `create-agent-with-sanity-context` and its Vercel AI SDK guidance for GROQ mode, initial context, tool discovery, and client lifecycle. Use Sanity best practices for the published read client, GROQ projections, images, and scoped credentials.
- The published vocabulary and course-to-lesson relationship are already specified in AGENTS.md and verified against the schema. Apply those deltas to the inline search prompt and use them when configuring a search-specific Context endpoint if setup is available.
- Read the installed Next.js route-handler and server/client guidance. Reuse `app/learning-search.tsx`, `app/vertex-frame.tsx`, `app/courses/course-format.ts`, `sanity/lib/client.ts`, and `sanity/lib/image.ts`. The homepage form currently shows a placeholder after submission.
- Use the current organization-level [Context MCP endpoint configuration](https://www.sanity.io/docs/context/configure-mcp). The server needs a Context endpoint URL, a separate organization API token with Context Viewer permissions, and an OpenAI key. The existing Sanity project read token is for the catalog and fallback reads.

## Implementation

- Add an accessible GET search form submission and a responsive results page with the existing Vertex header and glass styling. Preserve the search shortcut and the query in the URL. Show loading, empty, failure, and successful states, a real result and course count, and a default Most Relevant sort with a lesson-title option.
- Put all paid model and Context calls in the server route and server-only modules. Discover MCP tools and check that the endpoint supports GROQ. Load and briefly cache its initial context. Use the Vercel AI SDK with the OpenAI provider and Zod to validate the model’s search intent and tool inputs. Execute read-only, server-bounded keyword GROQ over Context. Constrain model tool input to search terms and keep document types, projections, query structure, and destinations under application control.
- Match course titles and summaries, module titles, and lesson titles, notes plain text, and key points. Normalize terms, OR wildcarded keywords, and rank precise lesson matches above broader module and course matches. Derive module order, labels, URLs, image data, and result text from published records. Return all relevant matches without a fixed top-results cap. Use only published course/lesson IDs and playable lesson videos.
- Provide the same structured result contract through a direct published-Sanity keyword fallback when the Context endpoint or OpenAI key is missing or unavailable. Indicate when keyword results are in use. An unconfigured Context path must be distinguishable from a successful MCP call.
- Use the configured Context endpoint when one is available. For a new Vertex endpoint, use the name `vertex-search` with the private `production` dataset, the published perspective, and the course/lesson filter. Confirm deployment prerequisites before creating it. Keep provisioning of missing remote configuration, tokens, or deploys explicit and record any unavailable or unverified dependency. This scope excludes transcript ingestion, schema changes, embeddings, Insights, and analytics. The endpoint and app integration come first. Instructions and tone tuning can follow using live search examples.

## Expected changes and security

- Add `app/api/search/route.ts`, `app/search/`, and the server-side search and Context code. Update the homepage search form, dependency manifests, and `.env.example` with empty server-only search environment entries.
- Keep secrets in the existing ignored environment or deployment settings. Validate and limit inputs, set timeouts and tool-step budgets, close or cancel connections, and avoid exposing raw tool responses, project credentials, or provider errors. The browser talks only to Vertex. Do not emit raw Markdown, synthetic content, full transcripts, or draft data.

## Checks

1. Submit “data fetching” from the homepage. Confirm shareable navigation to `/search`, ranked lesson and video results, accurate counts, and a working sort.
2. Follow a lesson card and a video card. Verify both routes refer to that published lesson and playback uses its existing video. Verify the empty state and catalog link for a nonsense query.
3. Test a more specific query such as “server component caching and revalidate” and confirm precise lesson matches rank above broad course matches. Test invalid input and the keyword fallback.
4. Verify desktop and mobile layouts, search shortcut, keyboard navigation, and loading or error states.
5. Run Node 22 type check, lint, and build. If credentials and deployment are available, run the live MCP discovery and a configured search. Otherwise verify the fallback and report which live path is blocked.
