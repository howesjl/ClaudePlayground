-- Influencer Engagement Funnel Schema
-- Run this in your Supabase SQL editor to set up the database

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),

  -- Submitter info
  submitter_name text not null,
  submitter_email text not null,
  submitter_team text not null,

  -- Event details
  event_name text not null,
  event_date date not null,
  event_location text not null,
  event_description text not null,
  expected_audience_size integer,
  audience_type text, -- e.g. "developers", "executives", "general public"

  -- Influencer ask
  influencer_role text not null, -- e.g. "keynote speaker", "panel moderator", "attendee"
  influencer_tier text, -- e.g. "top-tier (1M+)", "mid-tier (100k-1M)", "micro (<100k)"
  influencer_topics text, -- comma-separated topics/interests
  budget_range text,

  -- Status flow
  status text not null default 'pending', -- pending | approved | rejected

  -- Approver fields
  approved_by text,
  approved_at timestamptz,
  rejection_reason text,
  approver_notes text,

  -- AI-generated fields
  ai_summary text,
  ai_conflicts text
);

-- Index for fast status filtering
create index if not exists events_status_idx on events(status);
create index if not exists events_date_idx on events(event_date);
