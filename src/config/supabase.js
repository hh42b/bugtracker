import { createClient } from '@supabase/supabase-js'

// Replace these with your actual Supabase project URL and anon key
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'YOUR_SUPABASE_URL'
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database table names
export const TABLES = {
  USERS: 'users',
  PROJECTS: 'projects',
  BUGS: 'bugs',
  COMMENTS: 'comments',
  ATTACHMENTS: 'attachments',
  BUG_HISTORY: 'bug_history',
  TEST_CASES: 'test_cases',
  TEST_RUNS: 'test_runs',
  TEST_EXECUTIONS: 'test_executions',
  TEST_CASE_BUGS: 'test_case_bugs'
}

// Enums
export const USER_ROLES = {
  ADMIN: 'admin',
  TRACKER: 'tracker'
}

export const BUG_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
  REOPENED: 'reopened'
}

export const BUG_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
}

export const BUG_SEVERITY = {
  MINOR: 'minor',
  MAJOR: 'major',
  CRITICAL: 'critical',
  BLOCKER: 'blocker'
}

export const TEST_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  DEPRECATED: 'deprecated'
}

export const TEST_EXECUTION_STATUS = {
  NOT_RUN: 'not_run',
  PASSED: 'passed',
  FAILED: 'failed',
  BLOCKED: 'blocked',
  SKIPPED: 'skipped'
}

export const TEST_RUN_STATUS = {
  PLANNED: 'planned',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
}