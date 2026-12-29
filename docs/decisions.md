# Architecture decision record

## Initial release mode

Paper trading only. No real-money broker integration, deposit/withdrawal flow, custody, or exchange routing is enabled.

## Market data

Provider-agnostic interface. A quote is valid only when source, timestamp, instrument mapping and delay status are available. The unconfigured provider returns null prices and an unavailable status; it never fabricates prices.

## Supabase

Use publishable keys in browser clients and server-side cookie sessions via `@supabase/ssr`. Service-role keys are server-only and should not be introduced until a narrowly scoped privileged operation requires one. All exposed tables need explicit RLS policies.

## Existing Supabase project

This repository reset does not reset, drop, truncate, or migrate any connected Supabase project. Inspect the project and take a backup before planning new migrations.

## UI toolkit

shadcn/ui for primitives; Magic UI and Aceternity UI selectively for motion and visual polish; TradingView Lightweight Charts for chart rendering; TanStack Table for data grids; React Hook Form and Zod for form state and validation.
