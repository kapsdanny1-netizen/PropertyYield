# PropertyYield

PropertyYield is a **simulated** real-estate investing application. All balances, holdings, yields, prices, property documents and payouts are illustrative; no real money or securities are involved. It is not financial advice.

## Run locally

Requires Node.js 20+ and npm. Install dependencies with `npm ci`, copy `.env.example` to `.env.local`, set a unique `NEXTAUTH_SECRET`, and run `npm run dev`. Open http://localhost:3000. The default `DATA_PROVIDER=local` stores demo data in `.data/` on the server. This local JSON store is intended for a single-process demo, not production or serverless deployments. `npm run typecheck` checks types and `npm run build` creates a production build.

Demo accounts (virtual $250,000 initial wallets):

- Investor: `investor@propertyyield.com` / `Invest123!`
- Admin: `admin@propertyyield.com` / `Admin123!`

Use the demo buttons on the login screen. You can browse without an account; sign in for checkout, portfolio and account features. The dashboard can simulate rental payouts and the portfolio supports share sales. Wallet top-ups and payments are entirely virtual. Notifications are a simulated outbox; password reset links appear in the demo response. PDFs are generated on demand.

## PostgreSQL / Supabase option

For a PostgreSQL-backed installation, configure `DATA_PROVIDER=prisma` and `DATABASE_URL` in your environment, and provision the schema using the Prisma schema and migrations under `prisma/`. A generated Prisma client matching the installed Prisma version is required in the deployment environment. See `.env.example` for optional OAuth and email settings. Database connectivity and deployment depend on your infrastructure; do not use demo secrets in production.

## Deploying to Vercel

Use a persistent PostgreSQL database for accounts and investments. In the Vercel project settings, configure `DATA_PROVIDER=prisma`, `DATABASE_URL` (a PostgreSQL connection string), `NEXTAUTH_SECRET` (a unique secret), and `NEXTAUTH_URL` (the site's actual HTTPS origin). Configure these for the target environment, apply the committed Prisma migrations to the intended database, and redeploy. Do not paste secrets into source control or support messages. Seed demo data only if desired, and only against the intended database.

The standard `npm run build` detects Vercel and generates Prisma Client before building, even when Vercel caches dependencies. Do not override the Vercel build command with `next build`, since that skips client generation. The local JSON store is **not persistent or shared on Vercel**; it is for local demos only and cannot provide reliable registered accounts. Prisma configuration, schema setup, and connectivity must be verified against the actual deployment. If an error persists, check the Vercel runtime log for the full exception and stack trace; the numeric digest alone cannot identify it.

## Architecture

Next.js 14 App Router and TypeScript provide pages and route handlers. NextAuth credentials sessions and server-side role checks protect investor and admin functions. `src/lib/store/` defines the local and Prisma data providers; `src/lib/portfolio.ts` contains portfolio calculations. React Hook Form and Zod support forms, Zustand persists display preferences and local wishlist/compare selections, Recharts provides charts, and Leaflet uses an offline canvas map by default. The ledger is in USD with indicative fixed display conversion rates. Styling uses Tailwind and Radix UI primitives. Local images are served from `public/images/`.

This project is a demo, not a production investment service. Before any production use, replace demo authentication and storage assumptions, audit financial calculations and security, and obtain appropriate legal and regulatory review.

### Embedded preview sign-in

For an HTTPS application embedded in a cross-site preview frame, set `PY_EMBEDDED_PREVIEW=true` before building and starting the application. This opts in to Secure, SameSite=None, partitioned authentication cookies; leave it disabled for normal deployments. Browsers that block embedded cookies or do not support partitioned cookies may require opening the app in a separate tab. Set `NEXTAUTH_URL` to the actual public origin for a deployed application.
