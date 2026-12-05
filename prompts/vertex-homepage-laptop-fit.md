# Fit the reference Vertex homepage to laptop screens

## Goal

Restore the homepage design shown in the latest attached screenshot and adapt its proportions to laptop widths. The page should scroll naturally through the cards and weekly note. This replaces the previous compact, edge-to-edge visual direction and its one-screen target.

## Context inspected

- Inspected `AGENTS.md`, the installed Next.js App Router CSS guide used for the homepage, `app/page.tsx`, `app/home.module.css`, `app/layout.tsx`, `app/globals.css`, and the existing input and icon components. No project integration skill applies.
- Compared the user's screenshot with the existing homepage markup and the original build prompt at `prompts/vertex-home-page.md`. Current markup already contains the right content and controls. The compact CSS replaced the pictured frame, waves, pill controls, and tall cards.
- Keep the existing Inter font, Vertex mark, portrait, course logos, and shared component styles.

## Visual requirements

- Use the attached screenshot as the source of truth. Restore the rounded frosted frame with a fine white border, the small surrounding inset, the thin header divider, the blue selected Courses pill, and the portrait and bell at the right.
- Bring back the pale blue and lavender page material and its white-edged upper-right and lower-corner curves. Reuse the reference palette near `#F3F4F9`, `#FAFAFE`, `#E0E7F7`, and `#E5EAF7`, the blue-gray controls, and the charcoal CTA.
- Keep the centered hero badge, two-line heading and supporting copy, wide frosted search pill and shortcut keycap, broad dark Explore Courses button, and the same vertical sequence.
- Restore the All Courses row, the right-aligned View all courses link, and the three tall translucent cards with the original marks, two-line titles, and bottom-aligned metadata. Keep the star and weekly note below the cards.
- Fit the frame to available laptop width with a small inset and use fluid internal gutters. Set component dimensions with responsive CSS. Size the header around 68–76px, the hero title around 50–56px, the search around 58–64px high, and the cards around 300–340px high at typical laptop widths. Preserve the reference's shape and proportions while keeping the row and lower note naturally scrollable.
- Target a visible hero and beginning of the cards at 1366 × 768. At 1440 × 900 the three cards should extend below the fold, with the weekly note reached by scrolling. Use normal document scrolling and avoid cropping, horizontal overflow, fixed-height shells, CSS zoom, or transform scaling.
- Preserve a three-column laptop grid. At narrower widths wrap to two or one column and retain the same content, reading order, and glass treatment.

## Files and behavior

- Update `app/page.tsx` and `app/home.module.css` to restore the relevant markup and responsive styling. Keep changes in the existing homepage. Remove shared values introduced for the compact design only if they become unused.
- Preserve course records, links and anchors, search shortcuts and submit feedback, the existing assets, keyboard focus, and `/design-system`.
- This task uses static local assets and client-only input behavior. It requires no credentials, additional services, network actions, or data changes.

## Checks and manual steps

1. Run lint, TypeScript, and the Next.js production build. Run or reuse the dev server and verify that `/` and `/design-system` both return HTTP 200.
2. Open `/` at 1366 × 768 and 1440 × 900. Compare the frame, decorative curves, centered hero, pills, and glass cards with the provided image. Scroll to the card metadata and weekly note in the same document.
3. Check 1920 × 1080, 768px, 390px, and 320px for stable navigation, readable cards, and no horizontal overflow. Check both search shortcuts, the keycap, submit feedback, and the course jump links.
