This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Vertex uses Node.js 22. If you use nvm, run `nvm install` and `nvm use` from the repo root to load the version in `.nvmrc`. Vercel uses the Node major declared in `package.json`.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.


## Sanity Studio and content reads

The Studio runs from the separate `studio/` workspace. Copy [studio/.env.example](studio/.env.example) to `studio/.env.local` and set the Sanity project and dataset if you use a different environment.

```bash
npm --prefix studio install
npm --prefix studio run dev
```

Open [Sanity Studio](http://localhost:3333/) and sign in with your Sanity account. The learner app runs separately on port 3000. Edit modules inside Courses and add lesson references in teaching order.

Set `SANITY_API_READ_TOKEN` to a viewer token in the web app's ignored `.env.local` and in the web deployment environment. The web read functions live in `sanity/lib/data.ts` and return published content.

Regenerate the query types after editing the schema or queries:

```bash
npm --prefix studio run typegen
```

Studio builds and hosting are independent of the Next.js app. Run `npm --prefix studio run build` to build the local Studio.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
