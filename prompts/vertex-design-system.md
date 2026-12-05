# Implement the Vertex design system dashboard

## Goal

Implement the dashboard in `design/Vertex Design System Dashboard-5.png` as a responsive Next.js page with shared design tokens and reusable component styles for later Vertex pages.

## Context inspected

- Read `AGENTS.md` and the local Next.js 16.5 App Router guides for layouts and pages, server and client components, CSS, and fonts. The work is local to the existing frontend, so no additional integration skill applies.
- Inspected `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, `next.config.ts`, `package.json`, `tsconfig.json`, and existing public assets. The root route is still the default Next.js starter. Tailwind 4 is already configured, and there are no existing Vertex components or routes to reuse.
- Viewed the supplied 1024 × 1536 reference. It is the source of truth for desktop layout, wording, and visual states.

## Implementation

- Replace the starter page at `/` with the Vertex design system. Treat this as the only page requested, using the existing root Next.js workspace.
- Recreate the pill-shaped header, Vertex mark, avatar, pale blue background, translucent panels, and compact spacing. Reproduce the reference panel groups and ordering, including colors, typography, type scale, spacing, radius and shadows, icons, buttons, inputs, badges, status indicators, progress, cards, navigation, and principles.
- Use Inter and Playfair Display. Match the on-page type hierarchy from the image and show the documented display and body sizes in the specimen. Use shared CSS variables for palette, spacing, radii, shadows, and typography. Reuse component styles across button, input, badge, surface, and progress variants. Keep page-specific layout styles scoped to the dashboard.
- Keep the desktop composition at the reference width and preserve its proportions on wider screens. At narrow widths, reflow panels and their contents while preserving reading order and keeping the type scale and button states legible.
- Use live markup and CSS. Recreate the decorative background with CSS and use the supplied avatar artwork if it can be isolated cleanly. Keep the dashboard readable when backdrop effects are unavailable.
- Render page content on the server. Give the search field and select working native controls and visible keyboard focus. Show actual disabled states and give icon-only controls accessible names where applicable. Treat course, lesson, account, and notification UI as component specimens since the app destinations do not exist yet. Avoid fabricated destinations and network actions for the examples.
- Update the browser title and description to Vertex branding.

## Reference specifications

### Desktop composition

The reference is 1024 × 1536. Use these approximate panel bounds in pixels as the desktop comparison baseline. Keep the content live and responsive.

| Top | Left column or panel | Right column or remaining panels |
| --- | --- | --- |
| 8 | Header spans x=27–996, height 55 | Vertex wordmark, Courses, My Learning, outline bell, circular portrait |
| 91 | Intro x=60–405, starting at y=103 | 01 Colors x=449–984, height 247 |
| 356 | 02 Typography x=35–440 | 03 Type Scale x=453–989. Both panels are 216 high |
| 584 | 04 Spacing System x=35–511 | 05 Radius & Shadows x=522–989. Both panels are 216 high |
| 812 | 06 Icons x=35–315 | 07 Buttons x=326–737. 08 Inputs x=748–989. All three are 245 high |
| 1068 | 09 Badges / Tags x=35–315 | 10 Status / Indicators x=326–671. 11 Progress Bar x=680–989. All three are 90 high |
| 1168 | 12 Cards x=35–989, height 181 | Four cards in a single row |
| 1359 | 13 Navigation x=35–989, height 76 | Wordmark and tabs, breadcrumbs, pagination |
| 1435 | 14 Principles x=35–989, height 82 | Four principles beside the section label |

The intro reads **DESIGN SYSTEM**, **Design System**, “A unified design language for Vertex learning platform. Clean, modern and focused on clarity, consistency and intuitive learning experiences.” and **VERSION 1.0 • MAY 2025**. The main title is sans serif in the screenshot. Playfair Display is demonstrated in the typography panel and documented in the type scale.

Use a pale blue-gray backdrop with a large luminous curved glass shape in the upper-right, a frosted white pill header, and light translucent panels with roughly 16–18px corners, thin white borders, and restrained shadows. Panel labels use uppercase tracking and two-digit numbers in light blue pills. For surfaces without a printed hex, use the sampled screenshot colors as visual targets. The backdrop is near `#F2F3FB` at upper left and `#F1F0F5` at lower left, with a blue highlight around `#A9BCDA` at upper right. Panel fills range around `#F3F3F8`–`#F9FAFB`. The blue progress fill and pale track are approximately `#4D85D2` and `#DFE1E7`, and the intro pill is near `#DFECFD`. Preserve the screenshot's visible tint and translucency when applying these samples.

### 01 Colors

Use the printed HEX values as the reusable tokens. The displayed swatches can pick up the screenshot's glass tint without changing those token definitions.

| Primary swatch | Hex | Neutral swatch | Hex |
| --- | --- | --- | --- |
| Primary 700 | `#0F172A` | Neutral 900 | `#0B0B0C` |
| Primary 600 | `#1E293B` | Neutral 700 | `#27272A` |
| Primary 500 | `#334155` | Neutral 500 | `#71717A` |
| Primary 400 | `#64748B` | Neutral 300 | `#D4D4D8` |
| Primary 300 | `#94A3B8` | Neutral 200 | `#E5E7EB` |
| | | Neutral 100 | `#F3F4F6` |
| | | White | `#FFFFFF` |

Show five swatches on the Primary row and seven on the Neutral row, each labeled with its name and value.

### 02 Typography and 03 Type Scale

Show two large “Aa” samples with **Playfair Display** and “Elegant • Readable • Timeless”, then **Inter** and “Clean • Modern • Highly legible”.

| Style | Font | Size / line height (px) | Weight | Use |
| --- | --- | --- | --- | --- |
| Display 1 | Playfair Display | 48 / 56 | Bold (700) | Page titles |
| Display 2 | Playfair Display | 36 / 44 | Bold (700) | Section titles |
| Heading 1 | Inter | 28 / 36 | Semi Bold (600) | Card titles |
| Heading 2 | Inter | 22 / 30 | Semi Bold (600) | Sub section |
| Heading 3 | Inter | 18 / 26 | Medium (500) | Small titles |
| Body Large | Inter | 16 / 24 | Regular (400) | Body copy |
| Body | Inter | 14 / 20 | Regular (400) | Supporting text |
| Small | Inter | 12 / 16 | Regular (400) | Captions, meta |

Show these values in a compact five-column table. The rows are documentation specimens within the dashboard and should retain the compact text size of the reference.

### 04 Spacing System and 05 Radius & Shadows

- Use a 4px base unit. Label the growing blue spacing specimens `4 (0.25rem)`, `8 (0.5rem)`, `12 (0.75rem)`, `16 (1rem)`, `24 (1.5rem)`, `32 (2rem)`, `40 (2.5rem)`, `48 (3rem)`, and `64 (4rem)`.
- Show radius specimens `4px (xs)`, `8px (sm)`, `12px (md)`, `16px (lg)`, `24px (xl)`, and `Full (circle)`.
- **Sm** uses `0 1px 2px 0 rgba(15, 23, 42, 0.06)`.
- **Md** uses `0 4px 12px -2px rgba(15, 23, 42, 0.08)`.
- **Lg** uses `0 12px 24px -4px rgba(15, 23, 42, 0.10)`.
- **Xl** uses `0 20px 40px -8px rgba(15, 23, 42, 0.12)`.

### 06 Icons, 07 Buttons, and 08 Inputs

- **Outline Style** shows bell, search, play circle, document, bookmark, clock, user, right chevron. **Filled Style** shows bell, search, filled play circle, filled document, ascending bars, filled clock, filled user, right chevron. Use a 24 × 24 icon grid, 2px outline stroke, rounded caps, and consistent optical balance.
- Buttons show **Default**, **Hover**, and **Disabled** rows for **Primary** (“Get Started”), **Secondary** (“Explore”), **Tertiary** (“View Lesson” with external-link icon), and **Text** (“Watch Video” with play-circle icon). Use 44px default height, 0 16px large or 0 12px medium padding, 12px radius, and 14–16px Inter Medium. Keep the examples scaled down to fit the desktop matrix as pictured. Primary is dark navy with white text, secondary and tertiary are light with subtle borders, text is blue, and disabled styles are muted.
- Use **Search / Text Input** with a search icon, “Search anything...” placeholder, and `⌘ K` hint. Wire the displayed shortcut to focus the specimen field. Use **Select** with “Most Relevant” selected. Fields have 44px default height, 12px radius, 1px solid `#E5E7EB` border, 0 16px padding, and focus border `#94A3B8`. Render compact desktop specimens while keeping the shared field defaults available.

### 09 Badges / Tags, 10 Status / Indicators, and 11 Progress Bar

- Show **Video**, **Lesson**, and **Popular** labels over the **VIDEO**, **LESSON**, and **POPULAR** uppercase pills. Match the pale blue Video and Popular specimens and the neutral Lesson specimen in this panel. Use the blue Lesson treatment visible on the corresponding card.
- Show **In Progress** with a segmented blue ring, **Completed** with a green outlined check-circle, **Now Playing** with a blue filled play-circle, and **Locked** with an outline lock.
- Show a horizontal rounded track with a 35% blue fill and “**35%** complete” to its right.

### 12 Cards

| Specimen | Title and description | Details and action |
| --- | --- | --- |
| Course Card | **Next.js for Production**. “Build scalable, high-performance web applications with Next.js.” | Black Next.js mark. Intermediate · 18h 24m · 12 modules, with bars, clock, and document icons |
| Lesson Card (Video) | **Data Fetching in Server Components**. “Learn how to fetch data on the server using async/await and Next.js best practices.” | VIDEO badge. Lesson 5.1 · 12:45. Play-circle and “Watch from 12:45” |
| Lesson Card (Lesson) | **Data Fetching & Caching**. “Explore different data fetching methods in Next.js and how to cache and revalidate data for optimal performance.” | LESSON badge. Module 5. “View lesson” and an external-link icon |
| Resource Card | **Caching and Revalidation Guide**. “Deep dive into Next.js caching strategies.” | Document icon. PDF · 1.2 MB. External-link icon |

### 13 Navigation and 14 Principles

- Show the Vertex wordmark, an active **Courses** tab, and **My Learning**. Show **Breadcrumbs** with All Courses › Next.js for Production › Data Fetching & Caching. Show **Pagination** with ‹ 1 2 3 … 8 › and page 1 selected.
- **Clarity First** with an eye icon. “Every element should communicate clearly.”
- **Consistency** with a four-square icon. “Use components and patterns consistently across the platform.”
- **Focus & Calm** with a target icon. “Remove noise and help learners focus on what matters.”
- **Accessible** with an accessibility icon. “Design with accessibility and inclusivity in mind.”

## Expected files

- `app/page.tsx` for the dashboard entry point.
- `app/layout.tsx` for fonts and metadata.
- `app/globals.css` for shared Vertex styles and Tailwind tokens.
- Dashboard components and scoped CSS under `app/` for layout and specimens.
- Local brand, avatar, or font assets if needed.

## Security and scope

The page uses static reference content. Search input and select changes stay in the browser. This work requires no credentials, storage, analytics, backend services, or deployments. Preserve existing unrelated workspace changes.

## Acceptance criteria

- `/` shows every section from the supplied reference with matching desktop hierarchy, palette, layout, and sample states.
- Tokens and repeated variants can be used by future Vertex pages. The dashboard remains selectable HTML and usable with a keyboard.
- At 390 px the page fits the viewport, with panels, cards, and specimens reflowed and readable. The reference layout remains intact at 1024 px.
- Lint, type check, production build, and a local development smoke check pass.

## Checks and manual test steps

1. From the repository root, run `npm run lint`, `npx tsc --noEmit`, and `npm run build`. Generate Next.js route types first if required with `npx next typegen`.
2. Run `npm run dev` and open `/` at the reported local URL. Confirm the route responds with HTTP 200 and the browser title reads `Vertex Design System`.
3. Set the browser viewport to 1024 × 1536 and compare the panel bounds, frosted backgrounds, and card row with the source image. Verify all 12 swatch labels and values, all eight type rows, and the 35% fill, then inspect the layout at 1440 px.
4. Set the viewport to 390 × 844. Scroll through the page and confirm each section is present and no content forces horizontal scrolling.
5. Use Tab to reach the sample search field and select. Type into the field, verify the displayed keyboard shortcut focuses it, operate the select with the keyboard, and check focus, hover, and disabled button treatments.
