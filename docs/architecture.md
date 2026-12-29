# ProStockFund clean architecture

## Applications

- Next.js App Router: public website, trader terminal and admin surface.
- Flutter: Android-first mobile client.
- Shared API/domain contracts: one backend and one source of truth for identity, orders, positions and balances.

## Stack

Next.js, React, TypeScript, Tailwind CSS, Supabase Auth/Postgres/Realtime/Storage, TradingView Lightweight Charts, TanStack Table, React Hook Form, Zod, Lucide and Vercel.

## Domain services

1. Identity and access
2. Instrument master and market-data normalisation
3. Watchlists and alerts
4. Paper order management and execution simulator
5. Positions, P&L and portfolio
6. Append-only ledger
7. Notifications
8. Admin audit and support

## Execution safety

Paper trading only at first. The browser must never determine account balances, order acceptance, fills or P&L. All financial state transitions run server-side with idempotency, decimal-safe arithmetic, atomic transactions and audit events. Real execution requires authorised broker APIs, legal review and explicit product approval.

## Data policy

Every quote must include provider, instrument identifier, observed timestamp, market status, delay classification and data-quality state. No placeholder values may be labelled live. Provider terms must permit the intended use and redistribution.

## Security

Enable RLS on exposed Supabase tables. Keep service credentials server-only. Use trusted server-side role claims for admin access. Audit privileged actions. Do not reset or migrate an existing Supabase project until its current state and data-retention requirements are reviewed.
