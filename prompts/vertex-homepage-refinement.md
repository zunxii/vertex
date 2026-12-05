# Refine the Vertex homepage for desktop and mobile

## Goal

Refine the existing homepage at `/` into a full-viewport web application. Use the attached home reference for its visual language and the refinement brief for its proportions. Fit the complete hero and first row of three courses within 1440 × 900.

## Context inspected

- Read `AGENTS.md` and the local Next.js App Router CSS guide. Inspected `app/layout.tsx`, `app/globals.css`, `app/page.tsx`, `app/home.module.css`, and `app/learning-search.tsx`. No project integration skill applies to this CSS and layout change.
- The root layout already provides Inter and has no content width constraint. The boxed appearance comes from the homepage's padded `.canvas` and `.frame`. The frame has `max-width: 1102px`, a 1382px minimum height, centered margins, a border, 27px radius, and a shadow. Decorative layers attach to this frame.
- The page also hardcodes a 64px hero headline, 73px search bar, 67px CTA, and 377px minimum card height. The existing shared surface, field, button, type, spacing, and focus declarations can support the smaller dimensions.

## Layout and visual requirements

- Remove the frame markup, canvas gutters, outer border, radius, and shadow. Give the homepage shell the viewport width and at least 100vh height. Apply a mainly white or neutral-gray background to the full page. Remove the wave elements and keep any pastel-blue gradient local and faint.
- Make the navigation bar full-width with a thin bottom border and desktop height of 64–72px. Use shared fluid page gutters of 48–64px on desktop and smaller values at tablet and mobile widths. Keep the logo around 28–32px high and navigation labels at 14–15px.
- Center the hero within the full-width content area. Use Inter, a 44–48px medium-to-semibold heading and tight tracking, and 16–17px supporting copy. Let the text wrap responsively. Use compact spacing between the badge, heading, description, search, and CTA.
- Give the search field a 48–54px height, up to 680px width, and a restrained radius, keycap, border, and shadow. Keep the charcoal Explore Courses button 40–44px high and sized to its content. Maintain visible keyboard focus and reserve room for the search status at narrow widths.
- Use a 22–24px course section heading and an equal-width three-column grid with consistent gaps. Use approximately 24px card padding and 220–250px card height at normal desktop widths. Keep course logos and metadata compact, use 18–20px titles, 14px descriptions, and 12–13px metadata. Let cards grow if needed for wrapped text and align their metadata rows.
- Use neutral white glass surfaces with thin edges, restrained blur, and soft shadows. Reserve blue for the active navigation, focus, and small accents. Preserve the existing course marks and brand assets. Use CSS sizing and responsive grids with one column on mobile and two columns where appropriate on tablets.

## Behavior and files

- Update `app/page.tsx` and `app/home.module.css` to remove the frame and simplify the responsive structure. Reuse the current root layout, icons, metadata, course records, and search component.
- Update `app/globals.css` where useful for reusable page gutters and material styling. Use opt-in tokens or variants where the design-system showcase depends on the existing values.
- Preserve the brand link, the `#courses` and `#course-list` targets, and `/design-system`. Keep the home search input, both shortcuts, the keycap, and submit feedback working. Keep My Learning, account UI, and course cards presentational as they are today.
- Keep the current server and client boundaries. This refinement requires no data writes, remote calls, dependencies, credentials, or new routes.

## Acceptance criteria and manual checks

1. Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` from the repository root. Run or reuse the development server and verify HTTP 200 for `/` and `/design-system`.
2. Inspect the homepage in Chrome at 1440 × 900 and 1920 × 1080. Confirm that the page and header extend to both viewport edges, that the gutters are 48–64px, and that the full hero and all three cards fit at 1440 × 900.
3. Inspect 1024px and 768px tablet widths, plus 390px and 320px mobile widths. Confirm responsive columns, legible type, stable navigation, and zero horizontal overflow.
4. Activate Courses, Explore Courses, and View all courses. Confirm each jump target. Test both search shortcuts and the keycap, type a query, submit it, and check the existing status message and focus treatment.
5. Verify the three course titles, descriptions, levels, and durations. Open `/design-system` and confirm its 14 sections still render.
