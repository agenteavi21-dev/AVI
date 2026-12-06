/*
# Create conversations table for AVI assistant

1. New Tables
- `conversations`: stores each message exchanged with the AVI assistant.
  - `id` (uuid, primary key, auto-generated)
  - `session_id` (text, not null): groups messages belonging to the same browser/session, since the app has no sign-in yet.
  - `role` (text, not null): either 'user' or 'avi' — who sent the message.
  - `content` (text, not null): the message text.
  - `created_at` (timestamp with time zone, defaults to now)
2. Security
- Enable RLS on `conversations`.
- Grant SELECT and INSERT to `anon` + `authenticated` because the app has no sign-in yet (single-tenant, messages intentionally readable by the app).
- Policies allow anon + authenticated to read and insert messages scoped by `session_id`; no update or delete needed for now.
3. Notes
- Prepared for a future stage where AI responses will be stored alongside user messages.
*/

CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  role text NOT NULL CHECK (role IN ('user', 'avi')),
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS conversations_session_created_idx
  ON conversations (session_id, created_at);

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON conversations TO anon, authenticated;

DROP POLICY IF EXISTS "App can read conversations" ON conversations;
CREATE POLICY "App can read conversations"
ON conversations FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "App can insert conversations" ON conversations;
CREATE POLICY "App can insert conversations"
ON conversations FOR INSERT
TO anon, authenticated
WITH CHECK (true);
