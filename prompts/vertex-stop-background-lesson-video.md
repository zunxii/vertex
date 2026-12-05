# Stop lesson playback on navigation

## Goal and existing behavior

Stop the YouTube lesson video as soon as its route is hidden or left. Returning to the lesson should show its poster and require a new Play click. Lesson deep links should still start at the requested timestamp after Play.

The current `LessonVideo` in `app/courses/[slug]/lessons/[lessonSlug]/lesson-controls.tsx` mounts an autoplaying iframe on Play and stores that choice in React state. The lesson server component supplies the validated provider URL. `next.config.ts` enables Cache Components, and the installed Next.js “Preserving UI state” guide explains that navigation can hide a previously visited route with React Activity while leaving its DOM mounted.

## Implementation

- Use the installed Next.js guidance for media and transient UI cleanup under Activity. Only the lesson video control is affected. The Sanity read integration and lesson content are outside this fix.
- In the player’s layout-effect cleanup, unload the iframe and reset the Play state. Also handle browser `pagehide` so document-level navigation releases the player before a cached page can be restored. Replace the frame document with a blank page to avoid adding a browser history entry. [MDN’s Location.replace reference](https://developer.mozilla.org/en-US/docs/Web/API/Location/replace)
- Ensure cleanup is safe on repeated hide, show, and development effect cycles. Prevent a late iframe load from moving focus after navigation. Preserve the existing validated embed URL, player controls, poster, and fullscreen support.

## Security and acceptance

- Keep the existing HTTPS YouTube URL validation and iframe permissions. Use no new SDK, dependency, service, or Sanity write.
- Once an app navigation completes, the outgoing lesson’s YouTube frame must be unloaded, even if its route is kept in the DOM. Opening the next lesson or coming back through browser history must require a new Play click.

## Checks

1. Open `/courses/nextjs-app-router-in-depth/lessons/nextjs-app-router-in-depth-caching-and-revalidation?start=45` and click Play. Verify real playback and the 45-second start.
2. While it is playing, use Next Lesson, the Courses navbar link, and Back to course in separate runs. Verify the outgoing iframe is unloaded and the destination stays silent.
3. Use browser Back and Forward and revisit the original lesson. Verify the poster and Play button are visible before playback. Exercise a full-document navigation and return as well.
4. Run the Node 22 type check, lint, and production build. Run the regression in the browser against the built app.
