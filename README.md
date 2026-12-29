# ProStockFund Website

Official ProStockFund website rebuild.

## Stack
- Next.js 15 App Router
- React 19 + TypeScript
- Tailwind CSS v4
- Supabase PostgreSQL (server-side lead capture)
- BiQuote REST + SignalR feed for the provider's available Forex, Crypto, Commodity, Index and Stock CFD catalogue
- Zod request validation
- Lucide icons

## Local development
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Required environment variables

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: browser-safe publishable key.
- `SUPABASE_URL`: server-side Supabase URL.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only secret key, required for contact and partner form inserts. Set this in the deployment provider's encrypted environment-variable settings. Never prefix it with `NEXT_PUBLIC_`, commit it, or send it to a browser.

The contact and partner endpoints validate input on the server, check request origin when supplied, and use a hidden honeypot field. Database tables are RLS-enabled and have no public insert policies; writes are performed only by server routes using the server-only key.

## Market data integration

The homepage discovers instruments dynamically from BiQuote's catalogue (using the recent-quote window) and presents searchable, filterable Forex, Crypto, Commodity, Index and Stock CFD markets. It batches initial REST snapshots and subscribes to SignalR ticks, with reconnection handling and stale/closed-market labelling. Coverage is controlled by the upstream provider: its catalogue lists roughly 1,700 instruments, while only around 280 quote at a given time. Do not interpret catalogue presence as a currently streaming quote. Quotes are indicative and may be delayed, interrupted, incomplete or wrong; they are not exchange-official or guaranteed executable prices. BiQuote's published terms permit display inside a commercial product, including paid products, but prohibit reselling or redistributing the raw feed as a separate data service. Review current terms and service health before launch.

## Data integrity and launch requirements

- The market board and intelligence panels are wired to BiQuote endpoints, but production build, browser connection, API response shape, and live coverage still require deployed verification.
- BiQuote market data is integrated in the homepage, but the production build, browser connection, complete instrument catalogue response and live quote coverage have not yet been verified in a deployed environment. Do not publish uptime, execution-speed or guaranteed-price claims.
- Partner applications are enquiries only. They do not confer regulatory status, brokerage authority, guaranteed commissions or an approved relationship.
- Configure the production domain and environment variables in Vercel before launch.
- Apply the SQL migrations in `supabase/migrations` to a new environment; the currently provisioned project already has these schema changes applied.

## Brand direction
- Navy: #101A2B
- Primary blue: #1E5EFF
- White and pale-blue surfaces
- High-contrast, accessible typography
- Responsive layouts with restrained motion


## Continuous integration

GitHub Actions runs a TypeScript check and Next.js production build for pushes and pull requests targeting `main`. See `.github/workflows/ci.yml`. The CI workflow validates the source build; it does not deploy to Vercel.
