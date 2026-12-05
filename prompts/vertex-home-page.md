# Implement the Vertex learning home page

## Goal

Build the Vertex home page at `/` from `design/Vertex Intelligent Learning Home page.png`. Preserve access to the existing component showcase at `/design-system`.

## Context inspected

- Read the repository's `AGENTS.md` and the installed Next.js 16.5 App Router guides for routes, CSS, server and client components, and images. This task implements the supplied UI in the existing web workspace. No project integration skill applies.
- Inspected `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, the design-system dashboard, icon and input examples, assets, and package scripts. The root page is currently a placeholder. Shared Inter typography, color tokens, glass surfaces, buttons, fields, focus styles, and an icon set already exist.
- Inspected the supplied 1122 × 1402 PNG and sampled colors from the areas where the design has no printed hex values.

## Desktop composition

Treat these reference measurements as comparison targets. Use fluid sizing and responsive CSS.

| Region | Approximate reference geometry and appearance |
| --- | --- |
| Outer frame | x=11–1113, y=11–1393. Rounded corners of about 26px, a fine white edge, and a subtle blue-gray shadow |
| Header | y=11–95. Vertex mark and wordmark at x=72, selected Courses pill x=329–465, My Learning x=506, outline bell x=966, 54px circular portrait x=1022 |
| Hero badge | Centered around x=563 at y=168. Light gray-blue pill about 238 × 46px |
| Heading | Starts around y=238. Two centered lines at roughly 64px, tight letter spacing, and about 72px line height |
| Supporting copy | Centered around y=405–467. Two lines around 24px with 36px line height |
| Search | x=136–997, y=518–591. 73px high frosted pill with a large outline search icon, left-aligned placeholder, and an inset `⌘ K` keycap |
| Explore action | x=411–721, y=627–694. Rounded dark button about 310 × 67px, with centered white label and right arrow |
| Course section heading | Starts around x=66, y=747. 30px bold sans heading, with a right-aligned link and arrow around x=875 |
| Course cards | x=64–386, x=410–723, and x=746–1070, beginning y=817 and ending y=1193. Three columns with roughly 24px gaps and 28px corners |
| Weekly note | Centered on a single row around y=1273, with an outlined blue star and roughly 23px muted copy |

Cards use approximately 36px horizontal padding and 30px top padding. Each displays a roughly 70px mark, a two-line heading of around 30px with tight tracking, then muted supporting copy of about 19px and bottom-aligned difficulty and duration. Match the black rounded Next.js mark, blue Docker whale with containers, and blue TypeScript square. Keep the duration and difficulty rows aligned across all three cards.

Use existing Vertex tokens for nearly black `#0B0B0C` headings, dark slate supporting text near `#334155`, and the blue accent. Reference samples include exterior `#F3F4F9`, near-white base `#FAFAFE`, upper-right lavender-blue `#EFF2FD` and `#E0E7F7`, and lower wave `#E5EAF7`. The selected Courses fill is near `#E7F1FE`, the hero badge near `#EBF0F7`, search glass near `#F7F9FE`, and the dark CTA transitions through `#3D4250` to `#2B303C`. Reuse shared styles and apply page-specific tint, size, and radius overrides. Create the white-edged upper-right and lower-corner curves in CSS. Keep the page legible when transparency effects are unavailable.

## Exact copy and content

- Header shows **Vertex**, **Courses** as selected, and **My Learning**.
- Hero pill reads **Intelligent Learning**.
- Hero heading reads **Search your learning** on the first desktop line and **in plain English.** on the second.
- Supporting copy reads “Vertex understands what you want to learn and finds the exact lessons across all your courses.”
- Search placeholder reads “Ask anything about your learning...” with `⌘ K` beside it.
- Primary action reads **Explore Courses**. Catalog heading reads **All Courses** and its link reads **View all courses**.
- Weekly note reads “New courses and lessons added every week.”

| Card heading | Description | Level | Duration |
| --- | --- | --- | --- |
| Next.js for Production | Build scalable, high-performance web applications with Next.js. | Intermediate | 18h 24m |
| Docker Essentials | Containerize applications and streamline your development workflow. | Beginner | 10h 12m |
| TypeScript Deep Dive | Go beyond the basics and write safer, more expressive code. | Intermediate | 14h 36m |

At the reference width, wrap the card titles after “Next.js for”, “Docker”, and “TypeScript”. Use the ascending-bars icon for difficulty and the outline clock for duration.

## Behavior and scope

- Build the page as live semantic HTML with a server-rendered course preview and scoped styles. Reuse the shared Vertex mark, focus style, and icon system. Add the missing arrow and star designs there if needed. Use the provided portrait and course artwork as local assets when they can be isolated cleanly.
- Courses, Explore Courses, and View all courses jump to the corresponding on-page catalog or card-list anchor. Keep course cards, My Learning, and account UI presentational until their destinations exist.
- The hero field supports typing and focuses via `⌘ K`, `Ctrl K`, or the visible keycap. If a learner submits a nonempty query, show a short accessible inline status explaining current search availability. Keep the reference's initial appearance. Integration with Sanity Context, the search results page, Clerk, progress, and analytics is outside this UI request.
- At tablet and mobile widths, reflow cards, scale the hero and controls, and preserve reading order. Keep all controls reachable by keyboard and the main page free of horizontal overflow down to 320px.
- Use page-level metadata for the home page and the existing design-system showcase. Keep current unrelated workspace changes.

## Expected files and security

- `app/page.tsx`, `app/layout.tsx`, and `app/design-system/page.tsx` for routes and metadata.
- Home page CSS module and a small client search component under `app/`. Reuse `app/globals.css` and extend `app/design-system/icons.tsx` where needed.
- Local reference assets under `public/vertex/` if needed.
- Use only the supplied static course content and artwork. The input stays in the browser. No secrets, persistence, remote actions, or deployments are required.

## Acceptance criteria and checks

1. Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` from the repository root.
2. Run or reuse `npm run dev`. Open `/` and `/design-system` and verify HTTP 200 responses and distinct browser titles.
3. At 1122 × 1402, compare the frame, hero line breaks, search and CTA bounds, three aligned cards, background curves, and weekly note with the reference. Confirm each course's title, description, level, and duration.
4. At 1440, 768, 390, and 320px, verify that the layout reflows and no horizontal scrolling occurs.
5. Tab through the interactive elements. Check that the course links jump to their targets. Use both search shortcuts and the keycap, type a query, and verify the submit status. Confirm the design-system specimens still render at their new route.
