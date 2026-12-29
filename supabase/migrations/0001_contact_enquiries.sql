create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) <= 254),
  phone text,
  interest text not null check (interest in ('Markets and products', 'Trading tools', 'Partner programme', 'General enquiry')),
  message text not null check (char_length(message) between 10 and 2000),
  status text not null default 'new' check (status in ('new', 'in_progress', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.contact_enquiries enable row level security;

-- No anon/authenticated policies are intentionally created.
-- Inserts are performed only by the server API using the service-role key.
-- Never expose SUPABASE_SERVICE_ROLE_KEY in browser code.
create index if not exists contact_enquiries_created_at_idx
  on public.contact_enquiries (created_at desc);