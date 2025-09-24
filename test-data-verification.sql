-- Test Management Data Verification Script
-- Run this in your Supabase SQL editor to verify the test management setup

-- Check if test management tables exist and have proper structure
SELECT 
  table_name,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_name IN ('test_cases', 'test_runs', 'test_executions', 'test_case_bugs')
ORDER BY table_name, ordinal_position;

-- Check if enums are properly created
SELECT 
  t.typname as enum_name,
  e.enumlabel as enum_value
FROM pg_type t 
JOIN pg_enum e ON t.oid = e.enumtypid  
WHERE t.typname IN ('test_status', 'test_run_status', 'test_execution_status')
ORDER BY t.typname, e.enumsortorder;

-- Sample data insertion (optional - run if you want test data)
-- Insert a sample test case
INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  feature_area,
  tags,
  project_id,
  created_by
) VALUES (
  'Login Functionality Test',
  'Verify that users can successfully log in with valid credentials',
  'User account exists in the system',
  '["1. Navigate to login page", "2. Enter valid username", "3. Enter valid password", "4. Click login button"]',
  'User should be redirected to dashboard',
  'high',
  'Authentication',
  '["login", "authentication", "security"]',
  (SELECT id FROM projects LIMIT 1),
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
) ON CONFLICT DO NOTHING;

-- Insert a sample test run
INSERT INTO test_runs (
  name,
  description,
  project_id,
  assigned_to,
  created_by,
  status,
  scheduled_start,
  scheduled_end
) VALUES (
  'Sprint 1 Regression Testing',
  'Comprehensive testing of core functionality before release',
  (SELECT id FROM projects LIMIT 1),
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1),
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1),
  'planned',
  NOW() + INTERVAL '1 day',
  NOW() + INTERVAL '3 days'
) ON CONFLICT DO NOTHING;

-- Verify the data was inserted
SELECT 'Test Cases' as table_name, COUNT(*) as record_count FROM test_cases
UNION ALL
SELECT 'Test Runs' as table_name, COUNT(*) as record_count FROM test_runs
UNION ALL
SELECT 'Test Executions' as table_name, COUNT(*) as record_count FROM test_executions;