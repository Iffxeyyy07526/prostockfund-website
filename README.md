# ProStockFund

Independent, clean-room rebuild of a multi-surface trading platform based on public product observations. No private source code, credentials, user data, or server internals from the reference product are used.

## Architecture

- `apps/web`: public website, terminal and admin surfaces in the Next.js App Router.
- `apps/mobile`: Flutter client (Android first).
- `packages/contracts`: shared API and domain contracts.
- `supabase/migrations`: versioned database schema changes. Never reset a connected project without explicit approval.
- `docs`: architecture, security, data and release decisions.

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Quality gates

```bash
npm run typecheck
npm run lint
npm run build
```

## Safety defaults

The first release is paper trading. Market data is explicitly marked demo until a provider and its redistribution rights are verified. No real-money order routing, custody, deposits or withdrawals are enabled by default. Admin routes require server-side role checks before operational use.

## Stack

Next.js, React, TypeScript, Tailwind CSS, Supabase, TradingView Lightweight Charts, TanStack Table, React Hook Form, Zod, Flutter and Vercel.
