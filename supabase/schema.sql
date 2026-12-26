-- 3x Agentic backend schema. Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to re-run: every statement uses IF NOT EXISTS / OR REPLACE.
-- Security model: RLS is ON for every table with NO public policies, except read access to
-- published content. All writes go through the Next.js server with the service-role key.

create extension if not exists pgcrypto;

-- Keep updated_at fresh
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ───────────── Leads (contact, consultation, newsletter) ─────────────
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('contact','consultation','newsletter')),
  name text,
  email text not null,
  phone text,
  company text,
  industry text,
  company_size text,
  preferred_date text,
  message text,
  source_page text,
  status text not null default 'new' check (status in ('new','contacted','booked','won','lost')),
  notes text,
  email_sent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists leads_created_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);
drop trigger if exists leads_touch on public.leads;
create trigger leads_touch before update on public.leads for each row execute function public.touch_updated_at();
alter table public.leads enable row level security;

-- ───────────── Blog ─────────────
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  body text not null default '',          -- Markdown
  cover_url text,
  category text not null default 'Article',
  tags text[] not null default '{}',
  author text not null default '3x Agentic',
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists blog_pub_idx on public.blog_posts (published, published_at desc);
drop trigger if exists blog_touch on public.blog_posts;
create trigger blog_touch before update on public.blog_posts for each row execute function public.touch_updated_at();
alter table public.blog_posts enable row level security;
drop policy if exists "public read published posts" on public.blog_posts;
create policy "public read published posts" on public.blog_posts for select using (published = true);

-- ───────────── Case studies ─────────────
create table if not exists public.case_studies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  industry text not null,
  title text not null,
  summary text not null default '',
  hero_title text,
  hero_text text,
  detail_industry text,
  results jsonb not null default '[]',     -- [{label,value,suffix,detailLabel?,text?}] (up to 4)
  detail jsonb,                            -- optional, same shape as CaseDetail in lib/cases.ts
  sort_order int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists cases_touch on public.case_studies;
create trigger cases_touch before update on public.case_studies for each row execute function public.touch_updated_at();
alter table public.case_studies enable row level security;
drop policy if exists "public read published cases" on public.case_studies;
create policy "public read published cases" on public.case_studies for select using (published = true);

-- ───────────── Careers ─────────────
create table if not exists public.careers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  location text not null default 'Remote',
  arrangement text not null default 'Remote',
  job_type text not null default 'Full Time',
  tag text not null default '',
  details text[] not null default '{}',
  description text[] not null default '{}',
  skills text[] not null default '{}',
  process text[] not null default '{}',
  steps jsonb not null default '[]',       -- [{title,text}]
  published boolean not null default false,
  listed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists careers_touch on public.careers;
create trigger careers_touch before update on public.careers for each row execute function public.touch_updated_at();
alter table public.careers enable row level security;
drop policy if exists "public read published careers" on public.careers;
create policy "public read published careers" on public.careers for select using (published = true);

create table if not exists public.career_applications (
  id uuid primary key default gen_random_uuid(),
  career_id uuid references public.careers(id) on delete set null,
  career_title text not null,
  name text not null,
  email text not null,
  phone text,
  link text,                               -- portfolio / CV link
  message text,
  status text not null default 'new' check (status in ('new','reviewing','interview','rejected','hired')),
  created_at timestamptz not null default now()
);
create index if not exists applications_created_idx on public.career_applications (created_at desc);
alter table public.career_applications enable row level security;

-- ───────────── Storage: public bucket for blog covers ─────────────
insert into storage.buckets (id, name, public) values ('blog-covers','blog-covers', true)
on conflict (id) do nothing;
drop policy if exists "public read blog covers" on storage.objects;
create policy "public read blog covers" on storage.objects for select using (bucket_id = 'blog-covers');
-- Uploads happen server-side with the service-role key; no public write policy.
