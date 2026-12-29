-- ProStockFund core schema snapshot. Already applied to project jl xnaijlusmhckjtmkmy.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.instruments (
  id uuid primary key default gen_random_uuid(),
  symbol text not null unique,
  name text not null,
  asset_class text not null check (asset_class in ('equity','index','future','option','commodity','currency','crypto')),
  exchange text,
  currency text not null default 'INR',
  is_active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.market_quotes (
  instrument_id uuid primary key references public.instruments(id) on delete cascade,
  last_price numeric,
  change numeric,
  change_percent numeric,
  bid numeric,
  ask numeric,
  high numeric,
  low numeric,
  volume numeric,
  source text not null default 'unconfigured',
  is_delayed boolean not null default true,
  observed_at timestamptz not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.watchlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My Watchlist' check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now()
);

create table if not exists public.watchlist_items (
  id uuid primary key default gen_random_uuid(),
  watchlist_id uuid not null references public.watchlists(id) on delete cascade,
  instrument_id uuid not null references public.instruments(id) on delete cascade,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (watchlist_id, instrument_id)
);

create table if not exists public.price_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  instrument_id uuid not null references public.instruments(id) on delete cascade,
  condition text not null check (condition in ('above','below')),
  target_price numeric not null check (target_price > 0),
  is_enabled boolean not null default true,
  triggered_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) <= 254),
  phone text,
  interest text not null check (interest in ('Markets and products','Trading tools','Partner programme','General enquiry')),
  message text not null check (char_length(message) between 10 and 2000),
  status text not null default 'new' check (status in ('new','in_progress','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.partner_applications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  partner_type text not null check (partner_type in ('authorised_partner','referral_partner')),
  organisation text,
  message text,
  status text not null default 'new' check (status in ('new','reviewing','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.market_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  country_code char(2),
  currency_code char(3),
  impact text check (impact in ('low','medium','high')),
  starts_at timestamptz not null,
  actual text,
  forecast text,
  previous text,
  source text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.instruments enable row level security;
alter table public.market_quotes enable row level security;
alter table public.watchlists enable row level security;
alter table public.watchlist_items enable row level security;
alter table public.price_alerts enable row level security;
alter table public.contact_enquiries enable row level security;
alter table public.partner_applications enable row level security;
alter table public.market_events enable row level security;

create policy "Users can view own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users can update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Public can read active instruments" on public.instruments for select to anon, authenticated using (is_active = true);
create policy "Public can read market quotes" on public.market_quotes for select to anon, authenticated using (true);
create policy "Users can view own watchlists" on public.watchlists for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can create own watchlists" on public.watchlists for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can update own watchlists" on public.watchlists for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users can delete own watchlists" on public.watchlists for delete to authenticated using ((select auth.uid()) = user_id);
create policy "Users can view items in own watchlists" on public.watchlist_items for select to authenticated using (exists (select 1 from public.watchlists w where w.id = watchlist_id and w.user_id = (select auth.uid())));
create policy "Users can add items to own watchlists" on public.watchlist_items for insert to authenticated with check (exists (select 1 from public.watchlists w where w.id = watchlist_id and w.user_id = (select auth.uid())));
create policy "Users can remove items from own watchlists" on public.watchlist_items for delete to authenticated using (exists (select 1 from public.watchlists w where w.id = watchlist_id and w.user_id = (select auth.uid())));
create policy "Users can view own price alerts" on public.price_alerts for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can create own price alerts" on public.price_alerts for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can update own price alerts" on public.price_alerts for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users can delete own price alerts" on public.price_alerts for delete to authenticated using ((select auth.uid()) = user_id);
create policy "Public can read market events" on public.market_events for select to anon, authenticated using (true);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

insert into public.instruments (symbol,name,asset_class,exchange,currency) values
 ('NIFTY50','NIFTY 50','index','NSE','INR'),
 ('SENSEX','S&P BSE SENSEX','index','BSE','INR'),
 ('BANKNIFTY','NIFTY BANK','index','NSE','INR'),
 ('GIFTNIFTY','GIFT NIFTY','index','NSE IFSC','USD'),
 ('XAUUSD','Gold / US Dollar','commodity','OTC','USD'),
 ('EURUSD','Euro / US Dollar','currency','OTC','USD'),
 ('GBPUSD','British Pound / US Dollar','currency','OTC','USD'),
 ('USDINR','US Dollar / Indian Rupee','currency','NSE','INR')
on conflict (symbol) do nothing;
