# Standardize Vertex on Node 22 and remove the local Sanity Studio

## Goal

Use one Node runtime for the remaining Vertex application. Set the repo to Node 22 LTS, the version discussed for the existing setup, then remove the current standalone Studio and its local server.

## Context inspected

- Read `AGENTS.md` and referred to the previously applied Sanity best-practices project structure guidance to identify the standalone workspace boundary.
- Inspected the root package scripts, Node types dependency, current system Node and npm versions, deployment runtime support, Studio config and schema, Git status, and local listening processes.
- The terminal currently resolves Node 20.19.6 from `/usr/bin/node`. Node 22 is available as a separately fetched runtime. The isolated Studio is an untracked scaffold under `studio-vertex/` with an empty schema and a separate Node process on port 3333. The root Next.js app and Clerk integration are independent of it.
- Node 22 meets the installed Next.js and Clerk runtime requirements. Vercel supports Node 22 LTS and accepts `engines.node: "22.x"` in the app manifest. See https://vercel.com/docs/functions/runtimes/node-js/node-js-versions.

## Implementation

1. Set the repo runtime to Node 22 LTS with `.nvmrc` and `engines.node` in the root `package.json`. Match `@types/node` to the runtime and update the lockfile. Add concise use instructions to the existing README if needed.
2. Use Node 22 for local verification and the Next.js dev server. Scope the runtime setup to the repo, preserving the OS package manager's current Node and other projects' runtimes.
3. Identify the Studio listener and stop it. Permanently remove the local `studio-vertex/` folder, including its installed dependencies and generated cache. Preserve the hosted Sanity project, dataset, and account credentials. Check for any Studio-specific root references and clean up only stale entries.
4. Keep the existing Vertex and Clerk application behavior. The requested work is the runtime upgrade and local Studio removal.

## Files and safety

- Expected changes are `.nvmrc`, `package.json`, `package-lock.json`, and the Node instructions in `README.md`, plus deletion of the local `studio-vertex/` folder.
- Recheck Git status and the resolved Studio path immediately before deleting. Target only the approved local folder. Confirm the port 3333 process belongs to this Studio before stopping it. Keep credentials private and preserve unrelated changes.

## Acceptance criteria and manual checks

1. Verify `node -v` is Node 22 in the repo verification shell. Verify package metadata and the lockfile resolve the intended Node and type versions.
2. Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` on Node 22. Start the Next.js dev server on Node 22 and open `http://localhost:3000/`, `/design-system`, and `/sign-in`.
3. Verify `studio-vertex/` is absent and its previous process has released port 3333. Inspect the final Git diff for the expected scope.
