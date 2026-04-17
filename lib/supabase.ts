import { createClient } from '@supabase/supabase-js'

const url  = process.env.NEXT_PUBLIC_SUPABASE_URL  || ''
const key  = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Returns null if env vars aren't set — app falls back to demo mode
export const supabase = (url && key) ? createClient(url, key) : null

export const SUPABASE_CONFIGURED = !!(url && key)

/*
  ── SUPABASE SETUP (run once in your Supabase SQL editor) ──────────────────

  -- 1. Registrations table
  CREATE TABLE registrations (
    id            uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    county        text NOT NULL,
    fingerprint   text NOT NULL UNIQUE,   -- hardware fingerprint hash
    device_type   text DEFAULT 'web',
    created_at    timestamptz DEFAULT now()
  );

  -- 2. Enable Row Level Security
  ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;

  -- 3. Allow anyone to insert (anonymous registrations)
  CREATE POLICY "allow_insert" ON registrations
    FOR INSERT WITH CHECK (true);

  -- 4. Allow anyone to read aggregates (needed for real-time counts)
  CREATE POLICY "allow_read" ON registrations
    FOR SELECT USING (true);

  -- 5. Realtime — enable on the table
  -- In Supabase dashboard: Database → Replication → enable for "registrations"

  ── COUNTY COUNTS VIEW (optional, efficient) ──────────────────────────────

  CREATE VIEW county_counts AS
    SELECT county, COUNT(*) as count
    FROM registrations
    GROUP BY county;

*/
