-- Run this once in your Supabase SQL Editor to create the RSVP table
create extension if not exists "pgcrypto";

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  status text not null check (status in ('attending', 'declined')),
  guests_count integer not null default 1 check (guests_count >= 0 and guests_count <= 20),
  guest_names text not null default '',
  dietary jsonb not null default '[]'::jsonb,
  dietary_notes text not null default '',
  song_request text not null default '',
  message text not null default '',
  show_on_wall boolean not null default true,
  invited_as text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_rsvps_updated_at on public.rsvps (updated_at desc);

-- Lock down direct public access; Next.js API routes use SUPABASE_SERVICE_ROLE_KEY
alter table public.rsvps enable row level security;
