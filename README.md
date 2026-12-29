# ProStockFund Website

Official ProStockFund website rebuild.

## Stack
- Next.js 15 App Router
- React 19 + TypeScript
- Tailwind CSS v4
- Supabase PostgreSQL (server-side lead capture)
- BiQuote REST + SignalR feed for indicative Forex and metals quotes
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

The homepage includes a live Forex and Gold quote board using BiQuote's public REST snapshot and SignalR streaming endpoints. The current symbols are XAUUSD, EURUSD, GBPUSD, USDJPY, AUDUSD and USDCAD. The UI marks stale quotes and identifies the data as indicative MT5 broker-feed pricing, not exchange-official or guaranteed executable prices. The provider's published terms permit commercial display within a product but prohibit reselling or redistributing its raw feed as a separate data service. Review the provider's current terms and service health before launch; upstream feed availability is not guaranteed by this project.

## Data integrity and launch requirements

- Market prices and chart graphics shown in the initial UI are illustrative placeholders, not live quotes.
- No market-data provider is configured. Do not publish live-price, execution-speed, uptime, instrument-count or performance claims until independently verified and contractually supported.
- Partner applications are enquiries only. They do not confer regulatory status, brokerage authority, guaranteed commissions or an approved relationship.
- Configure the production domain and environment variables in Vercel before launch.
- Apply the SQL migrations in `supabase/migrations` to a new environment; the currently provisioned project already has these schema changes applied.

## Brand direction
- Navy: #101A2B
- Primary blue: #1E5EFF
- White and pale-blue surfaces
- High-contrast, accessible typography
- Responsive layouts with restrained motion
