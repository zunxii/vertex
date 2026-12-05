# Vertex lesson page

Build the lesson page at `/courses/[slug]/lessons/[lessonSlug]` from `design/Vertex Learning Dashboard_ Data Fetching & Caching-3.png`. Show the published Sanity lesson and play its video in the page.

## Skills and existing code

- Use Sanity best practices for the published server-side read client, Sanity image URLs, and provider-hosted video.
- Use the React guidance from Portable Text serialization and the existing `next-sanity` renderer for lesson notes.
- Follow the installed Next.js App Router docs for dynamic params, search params, and Suspense with Cache Components. Use YouTube’s documented iframe and start-time parameter.
- Reuse `app/site-header.tsx`, `app/globals.css`, `app/home.module.css`, `app/design-system/icons.tsx`, and the current course route. Read through `sanity/lib/data.ts`, `sanity/lib/queries.ts`, `sanity/lib/image.ts`, and the lesson schema.

## Design and behavior

- Follow the reference’s full-width glass header, pale blue accents, rounded left curriculum panel, wide lesson column, dark video frame, content tabs, blue pro tip, resource tiles, and full-width previous and next lesson bar. Use the 1024 × 1536 reference for desktop proportions. Collapse course navigation at narrow widths, reflow cards and footer controls, and keep the player usable on phones.
- Load the published lesson and containing course through the existing server-only data layer. Verify that the lesson belongs to the course in the URL. Derive the current module and lesson label, current sidebar item, and previous and next lesson from the ordered curriculum. Use the actual stored cover, poster, titles, durations, course level, and enrollment count. Surface the instructor with a small byline.
- Provide breadcrumbs back to the catalog and course. Link course curriculum lessons to their lesson pages. Make both course Start Learning buttons open the first published lesson when available. The lesson sidebar opens the current module and links to its lessons. The footer follows course order across module boundaries and omits an unavailable direction at the start or end.
- Show the seeded poster and a Play button in the video frame. On activation, embed the seeded YouTube video on the page with its native playback controls. Support a validated `?start=SECONDS` timestamp for deep links. All 120 lesson URLs in the seed use YouTube. Other video providers fall back to a clear unavailable state in this implementation.
- Use the first eligible paragraph from stored notes as the overview. Show key points, the optional pro tip, and valid resource links. The Notes tab displays the authored Portable Text with headings, lists, and links. Use proper keyboard navigation and tab semantics. Skip absent optional content.
- The sidebar progress starts at 0% because learner completion tracking does not exist yet. Use a session-only bookmark toggle consistent with the course page. Keep viewing public and the Free preview badge informational.

## Data checks and security

- The published lesson used for the design check is “Caching and revalidation” in module 3 of “Next.js App Router in Depth.” Its Sanity metadata includes a poster, a 1,522-second duration, three key points, one resource, and a pro tip. The provider returns an embed for its configured URL.
- Keep the Sanity token and document fetching server-side. Validate provider and resource URLs, pass the client only the data needed for controls, and handle missing lessons and mismatched course URLs with the route’s missing-lesson state. Use no Sanity writes, Studio deployment, or new content.

## Expected changes and acceptance

- Add the nested lesson route, scoped responsive styles, and the small interactive components it needs.
- Update the existing course route and controls for lesson link targets. Share existing formatting, icons, and bookmark behavior where practical. Extend the existing server data layer only if the route needs a projection it cannot already read.
- Run the Node 22 type check, lint, and production build. Verify on the running app against live Sanity.

## Manual checks

1. Open `/courses/nextjs-app-router-in-depth`. Follow Start Learning, then navigate to the Caching and revalidation lesson from the course or sidebar.
2. Open `/courses/nextjs-app-router-in-depth/lessons/nextjs-app-router-in-depth-caching-and-revalidation?start=45`. Press Play and verify the on-page provider player and timestamp. Check the poster, toolbar, and fullscreen control.
3. Verify lesson breadcrumbs, active sidebar state, previous and next transitions across a module boundary, the overview, key points, pro tip, resources, the Notes tab with keyboard input, and the bookmark toggle.
4. Compare the desktop view at 1024px and 1440px. Check sidebar, player, resources, and footer at 390px and 320px with no horizontal overflow. Test a missing slug and a lesson paired with the wrong course.
