import { createClient } from '@supabase/supabase-js'

// Freely-Staging Supabase client (separate from main BugTracker database)
const FREELY_SUPABASE_URL = 'https://baikdpzqvfkvuxirysop.supabase.co'
const FREELY_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJhaWtkcHpxdmZrdnV4aXJ5c29wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk3Nzc3NTUsImV4cCI6MjA3NTM1Mzc1NX0.lO5D49YZX5yPgpP77Ie9UtyRFdshJvAIdtWPSrWnGiQ'

export const freelyClient = createClient(FREELY_SUPABASE_URL, FREELY_SUPABASE_ANON_KEY)

// Table names in Freely-Staging database
export const FREELY_TABLES = {
  BUG_REPORTS: 'bug_reports',
  BUG_ACTIONS: 'bug_actions'
}