# ProStockFund independent rebuild

## Existing repository

Repository: `Iffxeyyy07526/prostockfund-website`
Working branch: `rebuild/platform-foundation`
Base: existing `main` branch; do not replace or discard existing website work.

## Product boundaries

This is an independent implementation based on publicly observable product surfaces. It does not contain the original private source, server implementation, customer records, or credentials.

### Applications

- Public website: existing Next.js App Router application.
- Trading terminal: Next.js route group under `/terminal`; paper-trading first.
- Admin: Next.js `/admin` foundation; must be protected server-side before operational use.
- Mobile: Flutter app in `mobile/`, sharing the same API contracts.

### Agreed engineering toolkit

- Next.js, React, TypeScript, Tailwind CSS.
- shadcn/ui as the accessible component foundation.
- Magic UI and Aceternity UI for selective motion/visual components; avoid excessive animation in trading views.
- TradingView Lightweight Charts for financial charts.
- TanStack Table for large sortable/filterable datasets.
- React Hook Form + Zod for forms and validation.
- Supabase Auth, PostgreSQL, Realtime and Storage.
- Vercel hosting, CI/CD and deployment verification.
- Lucide icons.

## Implementation phases

1. Stabilise current website, package lock and CI.
2. Establish typed API contracts and Supabase migrations.
3. Implement authentication, profiles, roles and server-side route protection.
4. Implement market-data adapter contracts; all quotes carry provider, timestamp, delay and market-state metadata.
5. Implement paper-trading order state machine and immutable ledger.
6. Wire terminal watchlists, charts, orders, positions and history to backend APIs.
7. Build Flutter mobile client against the same API contracts.
8. Build protected admin operations and append-only audit logs.
9. Add integration tests, RLS tests, accessibility, load tests, backup/restore and production verification.

## Financial safety

- Paper trading is the initial execution mode. The current terminal screen is a front-end demonstration only; it does not persist orders or calculate account P&L.
- No real deposits, withdrawals, custody, broker execution, or investment advice are implemented.
- Never use browser-side state as a source of truth for balances or order status.
- Use numeric/decimal arithmetic for financial values, idempotency keys, atomic transactions, and append-only ledger entries.
- Do not expose Supabase service-role/secret keys in client bundles.
- Every exposed Supabase table must have RLS and explicit least-privilege policies.
- Admin authorisation must be based on trusted server-side claims, not user-editable profile metadata.

## Market data

The existing homepage uses a BiQuote REST + SignalR integration for an indicative CFD catalogue. Treat this as an existing adapter, not proof of exchange-grade data. Validate current provider terms, availability, latency, instrument mapping and commercial permissions before launch. Label snapshots with source and observed time. Never fabricate a live status or price.

## Quality gates

- TypeScript: `npx tsc --noEmit`
- Lint: `npm run lint`
- Production build: `npm run build`
- Database: migrations applied to a disposable/staging project; RLS and policy tests pass.
- Security: no service key in client assets; admin endpoints deny unauthorised users.
- Product: simulated and real execution are visibly distinct.
