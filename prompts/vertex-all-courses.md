# Vertex course catalog and homepage cards

Build a public `/courses` page that displays the full published Sanity catalog. Wire the homepage course cards to Sanity and connect the course navigation to the new route.

## Skills and existing code

- Apply Sanity best practices for the published server-only client, typed projections, and cropped Sanity CDN images. Follow the installed Next.js Cache Components guidance for request-time reads under Suspense.
- Reuse the existing `getCourses()` and `COURSES_QUERY` in `sanity/lib/`, the Sanity URL builder and Next Image config, and the duration formatter from `app/courses/course-format.ts`.
- Use the card design and background from `app/page.tsx`, `app/home.module.css`, and the supplied homepage reference. Reuse the shared `SiteHeader`, Vertex icons, tokens, and frosted surfaces. Keep the existing `/courses/[slug]` and nested lesson routes.

## Requirements

- Add an All Courses heading and responsive grid at `/courses`. Display every published course with a valid slug in the existing alphabetical order. Use a compact page heading, pale blue curves, translucent borders and surfaces, and the existing Inter typography. Use three grid columns on desktop, two on tablet, and one on mobile as space allows.
- Render each course card with its real title, summary, cover and alt text, difficulty, and duration. Show category and instructor where available on the full catalog. Use the existing icon style when a cover is missing. Make each card a single keyboard-accessible link to its own `/courses/[slug]` route.
- Keep the homepage preview at three cards and preserve the current Next.js, Docker, and TypeScript topic order. Resolve the three corresponding published course slugs against Sanity and fill any open preview slots from the remaining catalog. Source the actual displayed fields and cover images from Sanity.
- Point the homepage View all courses link and the shared navbar Courses link to `/courses`. Point the All Courses breadcrumbs and unavailable-page browse links there as well. Keep the homepage Explore Courses button as a shortcut to its on-page preview and preserve the search behavior.
- Show appropriate loading and empty catalog states. Keep the homepage hero available if the Sanity course read fails and show an error state in the affected list.

## Expected changes and security

- Add the catalog route and share the grid/card rendering with the homepage. Update `app/page.tsx`, `app/site-header.tsx`, and course and lesson breadcrumb and unavailable-page links. Use scoped styles and the existing server data layer, extending it only if needed.
- Keep the Sanity token server-side and read only the published catalog. Use the typed projection and validated route slugs. Make no writes to Sanity and no Studio or deployment changes.

## Acceptance and manual checks

1. On the homepage, verify the three previews use Sanity titles, summaries, covers, and metadata. Open each card and confirm it lands on the corresponding course.
2. Follow View all courses and the navbar Courses link to `/courses`. Verify the complete catalog against the published Sanity count, currently expected to be 10 from the seed. Check alphabetical order, card links, images, and available metadata.
3. Open a course and a lesson and follow the All Courses breadcrumbs back to the catalog. Verify the homepage Explore Courses button still scrolls to the preview.
4. Check the grid at 1440px and 1024px desktop widths and 390px and 320px mobile widths. Verify keyboard focus and no horizontal overflow.
5. Run the Node 22 TypeScript check, lint, production build, and browser smoke checks with the live dataset.
