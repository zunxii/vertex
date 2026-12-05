# Standardize Vertex on Node 22 and embed Sanity at /studio

## Goal

Use Node 22 for the Vertex repository and serve the actual Sanity editor at `/studio` from the same Next.js deployment. Retire the existing local `studio-vertex/` workspace after verifying its replacement. Reuse project `0lkr9x7w`, dataset `production`, and the current schema and plugins.

## Context inspected

- Read `AGENTS.md`, the Sanity best-practices Next.js and project structure guides, the official Next.js embedding guide, and the installed Next.js navigation and Cache Components guides. Sanity recommends standalone by default and supports embedded `NextStudio` for this deployment requirement.
- Inspected both workspace manifests, the Studio and CLI configs, the schema, Git status, package peers, the running processes, and the authenticated Sanity CORS list. The existing schema registry is empty. Node 22 is available separately while the shell resolves system Node 20. The existing Sanity CORS allowlist contains the old local Studio origin on port 3333.
- The user selected a single embedded Studio and Node 22. Record that decision in the project guidance so later work uses the same architecture.

## Implementation

1. Set `engines.node` to `22.x` in the root manifest, add a `.nvmrc`, align `@types/node` with Node 22, and refresh the lockfile. Use Node 22.12+ for all verification and local development in this repo. Document the repo runtime selection and Vercel Node target.
2. Add the compatible Studio packages to the root Next.js workspace. Reuse the existing Studio schema, Structure and Vision plugins, project ID, and dataset. Define one embedded config with `basePath: "/studio"`, and keep a root Sanity CLI config for future schema and TypeGen work.
3. Add `app/studio/[[...tool]]/page.tsx` with the official `NextStudio` component and its metadata and viewport exports. Preserve Cache Components and adapt the route accordingly. Keep public learner pages and existing Clerk behavior. Use Sanity sign-in for editors.
4. Add the exact local origin `http://localhost:3000` to the existing Sanity project's CORS allowlist with authenticated requests, since it is needed for the new Studio. Preserve existing CORS origins and dataset settings. Document the equivalent production-domain setup for when the Vercel URL is known.
5. Verify the replacement, then stop the verified standalone Studio listener and permanently delete the local `studio-vertex/` folder. Preserve the existing hosted project, dataset, content, account, and credentials. Keep the new route in the single Next.js workspace.
6. Update the relevant architecture language in `AGENTS.md` and add concise dev and hosting instructions to `README.md`.

## Files and security

- Expect updates to `package.json`, `package-lock.json`, `.nvmrc`, `README.md`, and the Studio architecture sections of `AGENTS.md`.
- Add the catch-all page, root Sanity config and CLI config, and the relocated schema registry. Remove only the approved local `studio-vertex/` path after checking its resolved path and process ownership.
- Use only public project metadata in the editor bundle. Keep any project write tokens and secrets out of client code. The Sanity session controls editor access. Deployment and production CORS changes are separate from this local integration.

## Checks and manual steps

1. Under Node 22, run lint, TypeScript, and the production build. Start Next.js on port 3000 and verify the learner and Clerk routes still load.
2. Open `http://localhost:3000/studio` and a nested Studio URL. Confirm both render the editor shell and that the Sanity login option loads without a CORS failure. Verify editor navigation if an authorized browser session is available. Otherwise report the interactive sign-in check separately.
3. After the replacement routes work, confirm that port 3333 is released, the standalone workspace is absent, and root lint, TypeScript, build, and launch still work without it.
4. In a signed-in browser, open Structure and Vision from the same `/studio` deployment. The current empty schema should show the Studio interface without authored document types.
