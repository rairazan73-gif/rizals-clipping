-- Run this in Supabase Dashboard > SQL Editor.
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  platform text not null default 'Other',
  reward text default '',
  description text default '',
  original_url text not null,
  referral_url text not null,
  status text not null default 'Active' check (status in ('Active','Paused')),
  created_at timestamptz not null default now()
);
alter table public.campaigns enable row level security;

-- Public visitors can read campaigns. Only authenticated admins can change them.
create policy "Anyone can view campaigns"
on public.campaigns for select
to anon, authenticated using (true);

create policy "Authenticated admins can insert campaigns"
on public.campaigns for insert
to authenticated with check (true);

create policy "Authenticated admins can update campaigns"
on public.campaigns for update
to authenticated using (true) with check (true);

create policy "Authenticated admins can delete campaigns"
on public.campaigns for delete
to authenticated using (true);

-- Basic referral click logging. It records clicks, not confirmed registrations.
create table if not exists public.referral_clicks (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references public.campaigns(id) on delete set null,
  clicked_at timestamptz not null default now()
);
alter table public.referral_clicks enable row level security;
create policy "Anyone can record a referral click"
on public.referral_clicks for insert
to anon, authenticated with check (true);

-- No public read policy for click data: only authenticated users can read it.
create policy "Authenticated admins can read referral clicks"
on public.referral_clicks for select
to authenticated using (true);
