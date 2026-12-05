# Set up Clerk authentication in Vertex

## Goal

Connect the existing Next.js Vertex project to the Clerk Dashboard application `app_3JQLnwFxv9wxVTbdBwffyyx8Dou` selected by the user. Add the Clerk developer tooling and working sign-in, sign-up, and signed-in account controls, and start the local app.

## Context inspected

- Read `AGENTS.md`, the user's attached Clerk setup instructions, the `clerk`, `clerk-setup`, `clerk-nextjs-patterns`, and `plugin-management` skills, and the installed Next.js guides for Proxy, authentication with Cache Components, and environment variables.
- Inspected `package.json`, `next.config.ts`, the route tree, `app/layout.tsx`, `app/page.tsx`, and `.gitignore`. Vertex uses npm, Node 20.19.6, Next.js 16.5 App Router, and Cache Components. The homepage has a demo profile control. There is no existing application authentication, middleware, or session store. No environment file contents were read.
- Checked connected tools and the plugin catalog for Clerk. Local Clerk skills are present. The Clerk plugin and its MCP connection are unverified, and catalog search did not return a Clerk listing.

## Setup sequence

1. After approval, offer the Clerk plugin by its exact supplied ID `plugin_asdk_app_6ae4e34683b08191933207035aa0d3ac` if it is absent. If the offer fails, run the attached fallback `npx -y plugins add clerk/skills --yes` and verify what it installed. Confirm a connection before using MCP account tools. Continue with the CLI when MCP is unavailable or needs sign-in.
2. Check Clerk CLI sign-in state without exposing credentials. If signed out, have the user authenticate in their host terminal with `npx -y clerk@latest auth login` and verify again. If an existing link appears, verify that it matches the selected app before changing configuration.
3. Run `npx -y clerk@latest init --app app_3JQLnwFxv9wxVTbdBwffyyx8Dou` from the project root once the CLI can access the selected app. Let the CLI detect Next.js and npm and install skills. Use the existing app throughout. If initialization is incomplete, apply the official Next.js quickstart and use the existing-app linking and environment pull steps as needed.
4. Review the generated changes. Integrate the current Clerk SDK into the existing root layout with `ClerkProvider` within `body` and the standard Next.js 16 `proxy.ts`. Keep public browsing and the design-system route accessible. Keep the homepage visual design and fit the signed-out Sign in and Sign up controls and the signed-in user button into the existing header. Keep sign-in and sign-up pages if initialized, or complete the generated/auth quickstart routes if needed. Apply local Suspense boundaries around auth-dependent server UI and Clerk catch-all components with Cache Components enabled.
5. Add a placeholder-only `.env.example` listing the required Clerk variables and let Git track only that example. Keep local development keys private. Leave account sign-in settings, user creation, and production deployment for separate user direction.

## Expected files

- `package.json` and `package-lock.json` for the Clerk Next.js SDK.
- `proxy.ts`, `app/layout.tsx`, homepage account markup and scoped styles, and sign-in or sign-up route files generated or required by setup.
- `.env.example` and `.gitignore` for placeholders and private local configuration. Clerk tooling may also update agent skills and configuration.

## Security and acceptance criteria

- Link only the designated development application. Avoid accountless provisioning, environment-file inspection, secret output, and production key pulls. The secret key stays server-side. Use Clerk's normal session flow and exclude any key or claim files from Git.
- Public home and design-system routes remain accessible. Signed-out visitors see both auth actions. A signed-in visitor sees the Clerk account button and can sign out. No test users are created in the existing app without explicit user approval.

## Verification and manual steps

1. Run `npx -y clerk@latest doctor`, `npm run lint`, `npx tsc --noEmit`, and `npm run build`. Confirm dev keys are available through the Clerk tooling without printing or reading their values.
2. Start or restart the development server so it loads the selected app's development configuration. Open `/` in a signed-out browser and confirm the header controls render alongside the existing course layout. Open `/design-system` and confirm it renders.
3. Open Sign in and Sign up and verify that the Clerk screens load. The user can sign in or sign up with their own test account, verify that the profile button appears, then sign out.
