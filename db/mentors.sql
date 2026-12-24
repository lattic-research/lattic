-- Lattic's mentor database. It is separate from the student database, so neither one holds the other's details.
-- Safe to run again and again: it only adds what is missing.
CREATE SCHEMA IF NOT EXISTS lattic;
REVOKE ALL ON SCHEMA lattic FROM PUBLIC;

CREATE TABLE IF NOT EXISTS lattic.mentor_applications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  timestamptz NOT NULL DEFAULT now(),
  name        text NOT NULL,
  email       text NOT NULL,
  institution text NOT NULL,
  degree      text NOT NULL,
  field       text NOT NULL,
  hours       text NOT NULL,
  profile_url text,
  why         text NOT NULL,
  commit_text text,                              -- the exact words they ticked (null for applications made before this was kept)
  bounced_at  timestamptz
);
CREATE INDEX IF NOT EXISTS mentors_created_idx ON lattic.mentor_applications (created_at DESC);
CREATE INDEX IF NOT EXISTS mentors_email_idx ON lattic.mentor_applications (lower(email));

CREATE TABLE IF NOT EXISTS lattic.mentor_emails (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  mentor_id   uuid NOT NULL REFERENCES lattic.mentor_applications(id) ON DELETE CASCADE,
  kind        text NOT NULL,
  to_email    text NOT NULL,
  subject     text NOT NULL,
  status      text NOT NULL,                     -- sending, sent, delivered, failed, bounced, complained, not_connected
  provider_id text,
  error       text
);
CREATE INDEX IF NOT EXISTS mentor_emails_mentor_idx ON lattic.mentor_emails (mentor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS mentor_emails_provider_idx ON lattic.mentor_emails (provider_id);
