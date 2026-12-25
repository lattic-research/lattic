-- Lattic's student database (mentors have their own, in mentors.sql). Safe to run again and again: it only adds what is missing and never deletes anything.
-- Everything lives in its own private schema, so Neon's Data API and Auth roles cannot reach it.
CREATE SCHEMA IF NOT EXISTS lattic;
REVOKE ALL ON SCHEMA lattic FROM PUBLIC;

CREATE TABLE IF NOT EXISTS lattic.students (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  completed_at   timestamptz,                    -- set when step 2 is saved
  -- step 1
  name           text NOT NULL,
  email          text NOT NULL,
  email_key      text NOT NULL UNIQUE,           -- normalised, so one inbox counts once
  grade          text NOT NULL,
  grade_other    text,
  consent_text   text NOT NULL,
  consent_at     timestamptz NOT NULL DEFAULT now(),
  -- step 2
  city           text,
  school         text,
  topics         text[] NOT NULL DEFAULT '{}',
  question       text,
  phone_country  text,                           -- e.g. IN
  phone          text,                           -- e.g. +919876543210
  heard_from     text,
  heard_other    text,
  -- referrals
  referral_code  text NOT NULL UNIQUE,
  referred_by    uuid REFERENCES lattic.students(id) ON DELETE SET NULL,
  referred_code  text,                           -- the code they arrived with, even if it was not valid
  page_token     text NOT NULL UNIQUE,           -- secret in the link to their own page
  join_key       text,                           -- secret from their browser, so a retry on bad internet picks up where it left off
  -- where they came from
  source         jsonb NOT NULL DEFAULT '{}',
  -- safety
  network_id     text,                           -- one-way hash of the IP address, never the address itself
  flags          text[] NOT NULL DEFAULT '{}',
  bounced_at     timestamptz,
  removed_at     timestamptz,
  admin_note     text
);
CREATE INDEX IF NOT EXISTS students_created_idx ON lattic.students (created_at DESC);
CREATE INDEX IF NOT EXISTS students_referred_idx ON lattic.students (referred_by);

CREATE TABLE IF NOT EXISTS lattic.emails (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  student_id  uuid REFERENCES lattic.students(id) ON DELETE CASCADE,
  kind        text NOT NULL,
  to_email    text NOT NULL,
  subject     text NOT NULL,
  status      text NOT NULL,                     -- sending, sent, delivered, failed, bounced, complained, not_connected
  provider_id text,
  error       text
);
CREATE INDEX IF NOT EXISTS emails_student_idx ON lattic.emails (student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS emails_provider_idx ON lattic.emails (provider_id);

CREATE TABLE IF NOT EXISTS lattic.admin_codes (
  id          text PRIMARY KEY,                  -- hash of the browser's sign-in attempt
  code_hash   text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL,
  attempts    int NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS lattic.admin_sessions (
  id          text PRIMARY KEY,                  -- hash of the session cookie
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS lattic.admin_log (
  id          bigserial PRIMARY KEY,
  at          timestamptz NOT NULL DEFAULT now(),
  action      text NOT NULL,
  student_id  uuid,
  detail      jsonb NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS lattic.rate_limits (
  key          text NOT NULL,
  window_start timestamptz NOT NULL,
  count        int NOT NULL DEFAULT 1,
  PRIMARY KEY (key, window_start)
);

-- Messages from the contact page. Anyone can write, so these aren't tied to a student.
CREATE TABLE IF NOT EXISTS lattic.contact_messages (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at   timestamptz NOT NULL DEFAULT now(),
  name         text NOT NULL,
  email        text NOT NULL,
  who          text NOT NULL,
  message      text NOT NULL,
  email_status text NOT NULL DEFAULT 'not sent'   -- did it also reach the team's inbox?
);
CREATE INDEX IF NOT EXISTS contact_created_idx ON lattic.contact_messages (created_at DESC);

-- How many visits the site gets. Only totals: nothing here says who visited.
CREATE TABLE IF NOT EXISTS lattic.visits (
  day date NOT NULL,
  page text NOT NULL,
  source text NOT NULL,
  n integer NOT NULL DEFAULT 1,
  PRIMARY KEY (day, page, source)
);
