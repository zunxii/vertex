# Vertex course detail page

Implement the public course detail route at `/courses/[slug]` using the desktop design in `design/Vertex Next.js Production Course Dashboard-1.png`. Use the Sanity best-practices skill for server-side reads and image delivery, and the installed Next.js guidance for dynamic routes with Cache Components and remote images.

## Existing code

Reuse the Vertex homepage navigation, design tokens and icons from `app/page.tsx`, `app/home.module.css`, `app/globals.css`, and `app/design-system/icons.tsx`. Keep the Clerk behavior from the root layout. Use `getCourseBySlug` in `sanity/lib/data.ts`, its projections in `sanity/lib/queries.ts`, and the URL builder in `sanity/lib/image.ts`. The Studio and published seed data already exist. `next.config.ts` enables Cache Components.

## Requirements

- Match the desktop reference's pill-shaped navigation, breadcrumb, cover and hero, two-column outcome tiles, frosted curriculum accordion, and bottom progress panel. Preserve its pale blue curves, restrained borders, charcoal buttons, typography, and section spacing. Use the 1024 × 1536 reference as the desktop comparison and allow normal page scrolling. At narrower widths, stack the hero and learning outcomes and make the curriculum controls fit without horizontal scrolling.
- Render the published Sanity title, cover and alt text, summary, popularity, level, student count, outcomes, instructor, and ordered modules and lessons. Derive module and lesson numbering from their order and sum stored lesson durations for the metadata and curriculum. Use the seeded course `nextjs-app-router-in-depth` as the primary verification case. Its current title is “Next.js App Router in Depth” and it has four modules. Use its own cover and content in the reference layout.
- Let users expand modules with keyboard and pointer controls. Display a control to reveal the remaining modules when a course has more than six. Use the stored lesson titles, durations, and preview flags in expanded content.
- Connect the Next.js homepage card to the seeded course route and use the matching Sanity title for its link. Link the breadcrumb back to the homepage course section.
- The app has no lesson route or learner-progress backend yet. Use “Start Learning” for the initial state and open the first available module in the curriculum from either CTA. Render zero tracked progress and allow the bookmark to toggle for the current page session. Include a clean missing-course state for unknown slugs.

## Expected changes

- Add the course route, scoped styles, and interactive controls under `app/courses/`.
- Reuse shared navigation, icons, and tokens, making narrow changes to the homepage as needed for navigation and course discovery.
- Configure the Sanity CDN image origin for Next Image if needed.

## Security and acceptance

- Keep the read token server-side and use the published dataset perspective. Send only the data needed by the page and its interactive controls. Make no Sanity content or permission changes.
- A direct request renders the seeded course and other valid slugs. Unknown slugs display a not-found state. Homepage navigation and Clerk controls still work. The desktop page follows the supplied composition and mobile has no horizontal overflow.
- Run the workspace type check, lint, and production build on Node 22. Verify against the development server with the live private dataset.

## Manual checks

1. Open `/#courses` and follow the Next.js course card. Confirm the course title, cover, outcomes, and four ordered modules on `/courses/nextjs-app-router-in-depth`.
2. Compare the course page against the reference at 1024px wide, then check 1440px desktop and mobile at 390px and 320px. Scroll through the curriculum and progress panel.
3. Expand and collapse a module with the keyboard, use each Start Learning button, toggle the bookmark, and follow the breadcrumb.
4. Open `/courses/typescript-for-application-developers` and an unknown slug to verify dynamic content and the missing-course state.
