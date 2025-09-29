-- Complete Test Cases Insertion Script for BugTracker
-- This script creates prerequisites and inserts all 191 unit test cases

-- Step 1: Create a default project if none exists
INSERT INTO projects (name, description, created_by)
SELECT 
    'Unit Testing Project',
    'Default project for housing unit test cases from the React BugTracker application',
    (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM projects LIMIT 1);

-- Step 2: Show current state
SELECT 'BEFORE INSERTION' as status, COUNT(*) as existing_test_cases FROM test_cases;-- Unit Test Cases for BugTracker Application
-- Generated on 2025-09-29T21:33:12.781Z
-- Total test cases: 191

-- First, let's get a project ID to associate test cases with
-- This assumes at least one project exists in the database

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'AuthContext - provides initial state',
  'Unit test for AuthContext: provides initial state',
  'Component AuthContext is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"authcontext","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'AuthContext - handles existing session on load',
  'Unit test for AuthContext: handles existing session on load',
  'Component AuthContext is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"authcontext","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'AuthContext - handles admin user role correctly',
  'Unit test for AuthContext: handles admin user role correctly',
  'Component AuthContext is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"authcontext","authentication","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'AuthContext - signIn function works correctly',
  'Unit test for AuthContext: signIn function works correctly',
  'Component AuthContext is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"authcontext","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'AuthContext - signUp function works correctly',
  'Unit test for AuthContext: signUp function works correctly',
  'Component AuthContext is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"authcontext","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'AuthContext - signOut function works correctly',
  'Unit test for AuthContext: signOut function works correctly',
  'Component AuthContext is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"authcontext","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'AuthContext - throws error when useAuth is used outside AuthProvider',
  'Unit test for AuthContext: throws error when useAuth is used outside AuthProvider',
  'Component AuthContext is properly initialized and dependencies are mocked',
  '["render(<TestComponent />)"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"authcontext","authentication","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'AuthContext - handles auth state changes',
  'Unit test for AuthContext: handles auth state changes',
  'Component AuthContext is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"authcontext","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'AuthContext - handles profile fetch error gracefully',
  'Unit test for AuthContext: handles profile fetch error gracefully',
  'Component AuthContext is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"authcontext","authentication","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'App - renders without crashing',
  'Unit test for App: renders without crashing',
  'Component App is properly initialized and dependencies are mocked',
  '["render(<App />)"]',
  'Test should pass without throwing errors',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Application Core',
  '{"app","application-core","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Supabase Configuration - supabase client is created',
  'Unit test for supabase: supabase client is created',
  'Component supabase is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Action should complete successfully with correct data handling',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Configuration',
  '{"supabase","configuration","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Supabase Configuration - TABLES constants are defined correctly',
  'Unit test for supabase: TABLES constants are defined correctly',
  'Component supabase is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Configuration',
  '{"supabase","configuration","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Supabase Configuration - USER_ROLES constants are defined correctly',
  'Unit test for supabase: USER_ROLES constants are defined correctly',
  'Component supabase is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Configuration',
  '{"supabase","configuration","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Supabase Configuration - BUG_STATUS constants are defined correctly',
  'Unit test for supabase: BUG_STATUS constants are defined correctly',
  'Component supabase is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Configuration',
  '{"supabase","configuration","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Supabase Configuration - BUG_PRIORITY constants are defined correctly',
  'Unit test for supabase: BUG_PRIORITY constants are defined correctly',
  'Component supabase is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Configuration',
  '{"supabase","configuration","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Supabase Configuration - BUG_SEVERITY constants are defined correctly',
  'Unit test for supabase: BUG_SEVERITY constants are defined correctly',
  'Component supabase is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Configuration',
  '{"supabase","configuration","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Supabase Configuration - TEST_STATUS constants are defined correctly',
  'Unit test for supabase: TEST_STATUS constants are defined correctly',
  'Component supabase is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Configuration',
  '{"supabase","configuration","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Supabase Configuration - TEST_EXECUTION_STATUS constants are defined correctly',
  'Unit test for supabase: TEST_EXECUTION_STATUS constants are defined correctly',
  'Component supabase is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Configuration',
  '{"supabase","configuration","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Supabase Configuration - TEST_RUN_STATUS constants are defined correctly',
  'Unit test for supabase: TEST_RUN_STATUS constants are defined correctly',
  'Component supabase is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Configuration',
  '{"supabase","configuration","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - does not render when user is not logged in',
  'Unit test for Navbar: does not render when user is not logged in',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","rendering","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - renders navigation when user is logged in',
  'Unit test for Navbar: renders navigation when user is logged in',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","rendering","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - displays user name when userProfile has full_name',
  'Unit test for Navbar: displays user name when userProfile has full_name',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - displays user email when userProfile has no full_name',
  'Unit test for Navbar: displays user email when userProfile has no full_name',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - shows admin menu when user is admin',
  'Unit test for Navbar: shows admin menu when user is admin',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - does not show admin menu when user is not admin',
  'Unit test for Navbar: does not show admin menu when user is not admin',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - handles sign out correctly',
  'Unit test for Navbar: handles sign out correctly',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - toggles mobile menu',
  'Unit test for Navbar: toggles mobile menu',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - closes mobile menu when nav link is clicked',
  'Unit test for Navbar: closes mobile menu when nav link is clicked',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - has correct navigation links',
  'Unit test for Navbar: has correct navigation links',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - admin links have correct hrefs',
  'Unit test for Navbar: admin links have correct hrefs',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - renders all required icons',
  'Unit test for Navbar: renders all required icons',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Test should pass without throwing errors',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - has correct styling structure',
  'Unit test for Navbar: has correct styling structure',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - mobile menu contains all navigation items for regular user',
  'Unit test for Navbar: mobile menu contains all navigation items for regular user',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navbar - mobile menu contains admin items for admin user',
  'Unit test for Navbar: mobile menu contains admin items for admin user',
  'Component Navbar is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Layout & Navigation',
  '{"navbar","layout-&-navigation","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render - renders registration form with all fields',
  'Unit test for Register: renders registration form with all fields',
  'Component Register is properly initialized and dependencies are mocked',
  '["render("]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render - renders all icons correctly',
  'Unit test for Register: renders all icons correctly',
  'Component Register is properly initialized and dependencies are mocked',
  '["render(","test(''renders login link'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render - renders login link',
  'Unit test for Register: renders login link',
  'Component Register is properly initialized and dependencies are mocked',
  '["render("]',
  'Component should render and display expected elements correctly',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Validation - shows validation errors for empty fields',
  'Unit test for Register: shows validation errors for empty fields',
  'Component Register is properly initialized and dependencies are mocked',
  '["render("]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","validation","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Validation - validates email format',
  'Unit test for Register: validates email format',
  'Component Register is properly initialized and dependencies are mocked',
  '["render("]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Validation - validates password length',
  'Unit test for Register: validates password length',
  'Component Register is properly initialized and dependencies are mocked',
  '["render("]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Validation - validates password confirmation',
  'Unit test for Register: validates password confirmation',
  'Component Register is properly initialized and dependencies are mocked',
  '["render("]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Validation - shows error styling on invalid fields',
  'Unit test for Register: shows error styling on invalid fields',
  'Component Register is properly initialized and dependencies are mocked',
  '["render("]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Input Handling - updates form data on input change',
  'Unit test for Register: updates form data on input change',
  'Component Register is properly initialized and dependencies are mocked',
  '["render(","user.type(fullNameInput, ''John Doe'')","user.type(emailInput, ''john@example.com'')","user.type(passwordInput, ''password123'')","user.type(confirmPasswordInput, ''password123'')"]',
  'Form fields should contain expected values',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Input Handling - clears validation errors on valid input',
  'Unit test for Register: clears validation errors on valid input',
  'Component Register is properly initialized and dependencies are mocked',
  '["render("]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","validation","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Submission - submits form with valid data',
  'Unit test for Register: submits form with valid data',
  'Component Register is properly initialized and dependencies are mocked',
  '["Fill form with data","Submit the form","Verify submission process"]',
  'Action should complete successfully with correct data handling',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","form-submission","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Submission - shows loading state during submission',
  'Unit test for Register: shows loading state during submission',
  'Component Register is properly initialized and dependencies are mocked',
  '["render(","user.type(screen.getByPlaceholderText(''Enter your full name''), ''John Doe'')","user.type(screen.getByPlaceholderText(''Enter your email''), ''john@example.com'')","user.type(screen.getByPlaceholderText(''Enter your password''), ''password123'')","user.type(screen.getByPlaceholderText(''Confirm your password''), ''password123'')","user.click(screen.getByRole(''button'', { name: /create account/i }))"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","loading-states","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Submission - handles signup error from auth context',
  'Unit test for Register: handles signup error from auth context',
  'Component Register is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Submission - handles unexpected error during submission',
  'Unit test for Register: handles unexpected error during submission',
  'Component Register is properly initialized and dependencies are mocked',
  '["render(","user.type(screen.getByPlaceholderText(''Enter your full name''), ''John Doe'')","user.type(screen.getByPlaceholderText(''Enter your email''), ''john@example.com'')","user.type(screen.getByPlaceholderText(''Enter your password''), ''password123'')","user.type(screen.getByPlaceholderText(''Confirm your password''), ''password123'')","user.click(screen.getByRole(''button'', { name: /create account/i }))"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Success State - shows success message after successful registration',
  'Unit test for Register: shows success message after successful registration',
  'Component Register is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Success State - redirects to login page after successful registration',
  'Unit test for Register: redirects to login page after successful registration',
  'Component Register is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","navigation","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Success State - allows manual navigation to login from success page',
  'Unit test for Register: allows manual navigation to login from success page',
  'Component Register is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Edge Cases - prevents form submission when validation fails',
  'Unit test for Register: prevents form submission when validation fails',
  'Component Register is properly initialized and dependencies are mocked',
  '["render(","user.click(screen.getByRole(''button'', { name: /create account/i }))"]',
  'Appropriate validation errors should be displayed',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","validation","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Edge Cases - handles form submission with preventDefault',
  'Unit test for Register: handles form submission with preventDefault',
  'Component Register is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"register","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - renders login form correctly',
  'Unit test for Login: renders login form correctly',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()"]',
  'Component should render and display expected elements correctly',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - handles email input changes',
  'Unit test for Login: handles email input changes',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()","user.type(emailInput, ''test@example.com'')"]',
  'Form fields should contain expected values',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - handles password input changes',
  'Unit test for Login: handles password input changes',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()","user.type(passwordInput, ''password123'')"]',
  'Form fields should contain expected values',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - validates required email field',
  'Unit test for Login: validates required email field',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()"]',
  'Test should pass without throwing errors',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - validates email format',
  'Unit test for Login: validates email format',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - validates required password field',
  'Unit test for Login: validates required password field',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()"]',
  'Test should pass without throwing errors',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - clears field errors when user starts typing',
  'Unit test for Login: clears field errors when user starts typing',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","error-handling","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - submits form with valid data',
  'Unit test for Login: submits form with valid data',
  'Component Login is properly initialized and dependencies are mocked',
  '["Fill form with data","Submit the form","Verify submission process"]',
  'Action should complete successfully with correct data handling',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","form-submission","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - navigates to dashboard on successful login',
  'Unit test for Login: navigates to dashboard on successful login',
  'Component Login is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","navigation","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - displays error message on login failure',
  'Unit test for Login: displays error message on login failure',
  'Component Login is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - handles unexpected errors',
  'Unit test for Login: handles unexpected errors',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - shows loading state during sign in',
  'Unit test for Login: shows loading state during sign in',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","loading-states","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - disables form fields during loading',
  'Unit test for Login: disables form fields during loading',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","loading-states","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - has link to register page',
  'Unit test for Login: has link to register page',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()","test(''renders icons correctly'', () => {"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - renders icons correctly',
  'Unit test for Login: renders icons correctly',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - applies error styling to fields with errors',
  'Unit test for Login: applies error styling to fields with errors',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - removes error styling when errors are cleared',
  'Unit test for Login: removes error styling when errors are cleared',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - validates form and prevents submission with invalid data',
  'Unit test for Login: validates form and prevents submission with invalid data',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Login - form submission triggers validation',
  'Unit test for Login: form submission triggers validation',
  'Component Login is properly initialized and dependencies are mocked',
  '["renderLogin()"]',
  'Appropriate validation errors should be displayed',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Authentication',
  '{"login","authentication","validation","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render and Data Fetching - shows loading spinner initially',
  'Unit test for BugList: shows loading spinner initially',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","loading-states","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render and Data Fetching - fetches users, projects, and bugs on mount',
  'Unit test for BugList: fetches users, projects, and bugs on mount',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render and Data Fetching - renders bug list header with count',
  'Unit test for BugList: renders bug list header with count',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render and Data Fetching - renders filters section',
  'Unit test for BugList: renders filters section',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Data should be filtered/searched according to criteria',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","rendering","data-filtering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Bug List Display - renders bug table with all columns',
  'Unit test for BugList: renders bug table with all columns',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Bug List Display - renders bug data correctly',
  'Unit test for BugList: renders bug data correctly',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Bug List Display - shows delete button only for admin users',
  'Unit test for BugList: shows delete button only for admin users',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Bug List Display - hides delete button for non-admin users',
  'Unit test for BugList: hides delete button for non-admin users',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Bug List Display - shows empty state when no bugs found',
  'Unit test for BugList: shows empty state when no bugs found',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Bug List Display - shows filtered empty state when filters applied',
  'Unit test for BugList: shows filtered empty state when filters applied',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Data should be filtered/searched according to criteria',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","data-filtering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Filtering - handles search filter',
  'Unit test for BugList: handles search filter',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Data should be filtered/searched according to criteria',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","data-filtering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Filtering - handles status filter',
  'Unit test for BugList: handles status filter',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Data should be filtered/searched according to criteria',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","data-filtering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Filtering - handles priority filter',
  'Unit test for BugList: handles priority filter',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Data should be filtered/searched according to criteria',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","data-filtering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Filtering - handles assignee filter - assigned to me',
  'Unit test for BugList: handles assignee filter - assigned to me',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Data should be filtered/searched according to criteria',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","data-filtering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Filtering - handles assignee filter - unassigned',
  'Unit test for BugList: handles assignee filter - unassigned',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Data should be filtered/searched according to criteria',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","data-filtering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Filtering - handles reporter filter - reported by me',
  'Unit test for BugList: handles reporter filter - reported by me',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Data should be filtered/searched according to criteria',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","data-filtering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Filtering - clears all filters',
  'Unit test for BugList: clears all filters',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Data should be filtered/searched according to criteria',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","data-filtering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Delete Functionality - shows delete modal when delete button clicked',
  'Unit test for BugList: shows delete modal when delete button clicked',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Modal should open/close correctly with proper interactions',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","user-interaction","modal","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Delete Functionality - closes delete modal on cancel',
  'Unit test for BugList: closes delete modal on cancel',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Modal should open/close correctly with proper interactions',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","modal","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Delete Functionality - deletes bug successfully',
  'Unit test for BugList: deletes bug successfully',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Delete Functionality - handles delete error',
  'Unit test for BugList: handles delete error',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Error Handling - handles fetch error gracefully',
  'Unit test for BugList: handles fetch error gracefully',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Error Handling - handles timeout error',
  'Unit test for BugList: handles timeout error',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Links and Navigation - renders correct links',
  'Unit test for BugList: renders correct links',
  'Component BugList is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"buglist","bug-management","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render and Data Fetching - renders create bug form with all sections',
  'Unit test for CreateBug: renders create bug form with all sections',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Action should complete successfully with correct data handling',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render and Data Fetching - fetches projects and users on mount',
  'Unit test for CreateBug: fetches projects and users on mount',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render and Data Fetching - populates project dropdown with fetched data',
  'Unit test for CreateBug: populates project dropdown with fetched data',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render and Data Fetching - populates user dropdown with fetched data',
  'Unit test for CreateBug: populates user dropdown with fetched data',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render and Data Fetching - sets default project when only one project exists',
  'Unit test for CreateBug: sets default project when only one project exists',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render and Data Fetching - handles fetch errors gracefully',
  'Unit test for CreateBug: handles fetch errors gracefully',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Input Handling - updates form data on input change',
  'Unit test for CreateBug: updates form data on input change',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Input Handling - clears validation errors on input change',
  'Unit test for CreateBug: clears validation errors on input change',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Provide invalid input","Trigger validation","Check error messages"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","validation","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Input Handling - handles all form field changes correctly',
  'Unit test for CreateBug: handles all form field changes correctly',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Validation - validates required fields',
  'Unit test for CreateBug: validates required fields',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Validation - shows error styling on invalid fields',
  'Unit test for CreateBug: shows error styling on invalid fields',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Validation - passes validation with required fields filled',
  'Unit test for CreateBug: passes validation with required fields filled',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Provide invalid input","Trigger validation","Check error messages"]',
  'Appropriate validation errors should be displayed',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","validation","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Submission - submits form with correct data',
  'Unit test for CreateBug: submits form with correct data',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Fill form with data","Submit the form","Verify submission process"]',
  'Action should complete successfully with correct data handling',
  'high',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","form-submission","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Submission - handles unassigned bug correctly',
  'Unit test for CreateBug: handles unassigned bug correctly',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Submission - shows loading state during submission',
  'Unit test for CreateBug: shows loading state during submission',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","loading-states","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Submission - navigates to bug detail on successful creation',
  'Unit test for CreateBug: navigates to bug detail on successful creation',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","navigation","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Submission - handles submission error',
  'Unit test for CreateBug: handles submission error',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Submission - triggers Zencoder webhook when environment info is provided',
  'Unit test for CreateBug: triggers Zencoder webhook when environment info is provided',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Form Submission - handles Zencoder webhook failure gracefully',
  'Unit test for CreateBug: handles Zencoder webhook failure gracefully',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navigation - navigates back to bugs list on back button click',
  'Unit test for CreateBug: navigates back to bugs list on back button click',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","user-interaction","navigation","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Navigation - navigates back to bugs list on cancel button click',
  'Unit test for CreateBug: navigates back to bugs list on cancel button click',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","user-interaction","navigation","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Priority and Severity Options - renders all priority options',
  'Unit test for CreateBug: renders all priority options',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Priority and Severity Options - renders all severity options',
  'Unit test for CreateBug: renders all severity options',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Priority and Severity Options - has correct default priority and severity values',
  'Unit test for CreateBug: has correct default priority and severity values',
  'Component CreateBug is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Bug Management',
  '{"createbug","bug-management","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'LoadingSpinner - renders with default message',
  'Unit test for LoadingSpinner: renders with default message',
  'Component LoadingSpinner is properly initialized and dependencies are mocked',
  '["render(<LoadingSpinner />)","test(''renders with custom message'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"loadingspinner","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'LoadingSpinner - renders with custom message',
  'Unit test for LoadingSpinner: renders with custom message',
  'Component LoadingSpinner is properly initialized and dependencies are mocked',
  '["render(<LoadingSpinner message={customMessage} />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"loadingspinner","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'LoadingSpinner - renders with empty string message',
  'Unit test for LoadingSpinner: renders with empty string message',
  'Component LoadingSpinner is properly initialized and dependencies are mocked',
  '["render(<LoadingSpinner message=\"\" />)"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"loadingspinner","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'LoadingSpinner - has correct CSS structure',
  'Unit test for LoadingSpinner: has correct CSS structure',
  'Component LoadingSpinner is properly initialized and dependencies are mocked',
  '["render(<LoadingSpinner message=\"Test message\" />)","test(''renders multiple instances independently'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"loadingspinner","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'LoadingSpinner - renders multiple instances independently',
  'Unit test for LoadingSpinner: renders multiple instances independently',
  'Component LoadingSpinner is properly initialized and dependencies are mocked',
  '["const { rerender } = render(<LoadingSpinner message=\"First spinner\" />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"loadingspinner","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Modal - renders when isOpen is true',
  'Unit test for Modal: renders when isOpen is true',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Modal - does not render when isOpen is false',
  'Unit test for Modal: does not render when isOpen is false',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} isOpen={false} />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Modal - calls onClose when close button is clicked',
  'Unit test for Modal: calls onClose when close button is clicked',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Modal - calls onClose when overlay is clicked',
  'Unit test for Modal: calls onClose when overlay is clicked',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Modal - does not call onClose when modal content is clicked',
  'Unit test for Modal: does not call onClose when modal content is clicked',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} />)"]',
  'Modal should open/close correctly with proper interactions',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Modal - calls onClose when Escape key is pressed',
  'Unit test for Modal: calls onClose when Escape key is pressed',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Modal - does not call onClose for other keys',
  'Unit test for Modal: does not call onClose for other keys',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Modal - sets body overflow to hidden when open',
  'Unit test for Modal: sets body overflow to hidden when open',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Modal - resets body overflow when closed',
  'Unit test for Modal: resets body overflow when closed',
  'Component Modal is properly initialized and dependencies are mocked',
  '["const { rerender } = render(<Modal {...defaultProps} />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Modal - cleans up event listeners and body style on unmount',
  'Unit test for Modal: cleans up event listeners and body style on unmount',
  'Component Modal is properly initialized and dependencies are mocked',
  '["const { unmount } = render(<Modal {...defaultProps} />)"]',
  'Test should pass without throwing errors',
  'low',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'size variants - applies medium size by default',
  'Unit test for Modal: applies medium size by default',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'size variants - applies small size correctly',
  'Unit test for Modal: applies small size correctly',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} size=\"small\" />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'size variants - applies medium size correctly',
  'Unit test for Modal: applies medium size correctly',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} size=\"medium\" />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'size variants - applies large size correctly',
  'Unit test for Modal: applies large size correctly',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} size=\"large\" />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'size variants - applies full size correctly',
  'Unit test for Modal: applies full size correctly',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} size=\"full\" />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'size variants - falls back to medium size for unknown size',
  'Unit test for Modal: falls back to medium size for unknown size',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} size=\"unknown\" />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'size variants - renders title correctly',
  'Unit test for Modal: renders title correctly',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} title=\"Custom Title\" />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'size variants - renders children content',
  'Unit test for Modal: renders children content',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps}>{customChildren}</Modal>)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'size variants - renders close icon with correct size',
  'Unit test for Modal: renders close icon with correct size',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'size variants - has correct CSS structure',
  'Unit test for Modal: has correct CSS structure',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'size variants - does not add escape listener when closed',
  'Unit test for Modal: does not add escape listener when closed',
  'Component Modal is properly initialized and dependencies are mocked',
  '["render(<Modal {...defaultProps} isOpen={false} />)"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"modal","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'default status type - renders open status correctly',
  'Unit test for StatusBadge: renders open status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"open\" />)","test(''renders in_progress status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'default status type - renders in_progress status correctly',
  'Unit test for StatusBadge: renders in_progress status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"in_progress\" />)","test(''renders resolved status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'default status type - renders resolved status correctly',
  'Unit test for StatusBadge: renders resolved status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"resolved\" />)","test(''renders closed status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'default status type - renders closed status correctly',
  'Unit test for StatusBadge: renders closed status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"closed\" />)","test(''renders reopened status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'default status type - renders reopened status correctly',
  'Unit test for StatusBadge: renders reopened status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"reopened\" />)","test(''renders unknown status with default class'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'default status type - renders unknown status with default class',
  'Unit test for StatusBadge: renders unknown status with default class',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"unknown\" />)","describe(''priority type'', () => {","test(''renders low priority correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'priority type - renders low priority correctly',
  'Unit test for StatusBadge: renders low priority correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"low\" type=\"priority\" />)","test(''renders medium priority correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'priority type - renders medium priority correctly',
  'Unit test for StatusBadge: renders medium priority correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"medium\" type=\"priority\" />)","test(''renders high priority correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'priority type - renders high priority correctly',
  'Unit test for StatusBadge: renders high priority correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"high\" type=\"priority\" />)","test(''renders critical priority correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'priority type - renders critical priority correctly',
  'Unit test for StatusBadge: renders critical priority correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"critical\" type=\"priority\" />)","test(''renders unknown priority with default class'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'priority type - renders unknown priority with default class',
  'Unit test for StatusBadge: renders unknown priority with default class',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"unknown\" type=\"priority\" />)","describe(''test_case_status type'', () => {","test(''renders active test case status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'test_case_status type - renders active test case status correctly',
  'Unit test for StatusBadge: renders active test case status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"active\" type=\"test_case_status\" />)","test(''renders inactive test case status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'test_case_status type - renders inactive test case status correctly',
  'Unit test for StatusBadge: renders inactive test case status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"inactive\" type=\"test_case_status\" />)","test(''renders deprecated test case status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'test_case_status type - renders deprecated test case status correctly',
  'Unit test for StatusBadge: renders deprecated test case status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"deprecated\" type=\"test_case_status\" />)","describe(''test_run_status type'', () => {","test(''renders planned test run status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'test_run_status type - renders planned test run status correctly',
  'Unit test for StatusBadge: renders planned test run status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"planned\" type=\"test_run_status\" />)","test(''renders in_progress test run status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'test_run_status type - renders in_progress test run status correctly',
  'Unit test for StatusBadge: renders in_progress test run status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"in_progress\" type=\"test_run_status\" />)","test(''renders paused test run status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'test_run_status type - renders paused test run status correctly',
  'Unit test for StatusBadge: renders paused test run status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"paused\" type=\"test_run_status\" />)","test(''renders completed test run status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'test_run_status type - renders completed test run status correctly',
  'Unit test for StatusBadge: renders completed test run status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"completed\" type=\"test_run_status\" />)","test(''renders cancelled test run status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'test_run_status type - renders cancelled test run status correctly',
  'Unit test for StatusBadge: renders cancelled test run status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"cancelled\" type=\"test_run_status\" />)","describe(''test_execution_status type'', () => {","test(''renders pending test execution status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'test_execution_status type - renders pending test execution status correctly',
  'Unit test for StatusBadge: renders pending test execution status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"pending\" type=\"test_execution_status\" />)","test(''renders passed test execution status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'test_execution_status type - renders passed test execution status correctly',
  'Unit test for StatusBadge: renders passed test execution status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"passed\" type=\"test_execution_status\" />)","test(''renders failed test execution status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'test_execution_status type - renders failed test execution status correctly',
  'Unit test for StatusBadge: renders failed test execution status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"failed\" type=\"test_execution_status\" />)","test(''renders blocked test execution status correctly'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'test_execution_status type - renders blocked test execution status correctly',
  'Unit test for StatusBadge: renders blocked test execution status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"blocked\" type=\"test_execution_status\" />)"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'formatting - formats status with underscore correctly',
  'Unit test for StatusBadge: formats status with underscore correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"test_status_example\" />)"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'formatting - formats simple status correctly',
  'Unit test for StatusBadge: formats simple status correctly',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"simple\" />)"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'formatting - handles empty status',
  'Unit test for StatusBadge: handles empty status',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"\" />)","describe(''unknown type fallback'', () => {","test(''falls back to default class for unknown type'', () => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'unknown type fallback - falls back to default class for unknown type',
  'Unit test for StatusBadge: falls back to default class for unknown type',
  'Component StatusBadge is properly initialized and dependencies are mocked',
  '["render(<StatusBadge status=\"test\" type=\"unknown_type\" />)"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Common Components',
  '{"statusbadge","common-components","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render and Data Fetching - shows loading spinner initially',
  'Unit test for Dashboard: shows loading spinner initially',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","loading-states","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render and Data Fetching - fetches dashboard data on mount',
  'Unit test for Dashboard: fetches dashboard data on mount',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Initial Render and Data Fetching - renders dashboard title and greeting',
  'Unit test for Dashboard: renders dashboard title and greeting',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Statistics Display - displays bug statistics correctly',
  'Unit test for Dashboard: displays bug statistics correctly',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Statistics Display - displays user-specific statistics',
  'Unit test for Dashboard: displays user-specific statistics',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Statistics Display - displays test case statistics',
  'Unit test for Dashboard: displays test case statistics',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Statistics Display - displays test run statistics',
  'Unit test for Dashboard: displays test run statistics',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Statistics Display - calculates statistics correctly',
  'Unit test for Dashboard: calculates statistics correctly',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Recent Bugs Section - displays recent bugs section',
  'Unit test for Dashboard: displays recent bugs section',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Recent Bugs Section - displays recent bugs with correct data',
  'Unit test for Dashboard: displays recent bugs with correct data',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Recent Bugs Section - shows empty state when no recent bugs',
  'Unit test for Dashboard: shows empty state when no recent bugs',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Quick Actions - renders quick action buttons',
  'Unit test for Dashboard: renders quick action buttons',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Quick Actions - quick action links point to correct routes',
  'Unit test for Dashboard: quick action links point to correct routes',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Execute test scenario","Verify expected behavior","Confirm test assertions"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Error Handling - handles fetch error gracefully',
  'Unit test for Dashboard: handles fetch error gracefully',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["render(","waitFor(() => {"]',
  'Appropriate validation errors should be displayed',
  'critical',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","error-handling","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Error Handling - displays zero values when data fetch fails',
  'Unit test for Dashboard: displays zero values when data fetch fails',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["render(","waitFor(() => {"]',
  'Component should render and display expected elements correctly',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Responsive Design and Icons - renders all necessary icons',
  'Unit test for Dashboard: renders all necessary icons',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Render the component","Verify component structure","Check for required elements"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","rendering","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Responsive Design and Icons - handles user profile changes',
  'Unit test for Dashboard: handles user profile changes',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["const { rerender } = render("]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

INSERT INTO test_cases (
  title,
  description,
  preconditions,
  test_steps,
  expected_result,
  priority,
  status,
  project_id,
  feature_area,
  tags,
  created_by
) VALUES (
  'Admin Features - shows admin-specific features when user is admin',
  'Unit test for Dashboard: shows admin-specific features when user is admin',
  'Component Dashboard is properly initialized and dependencies are mocked',
  '["Perform user interaction","Verify component response","Check state changes"]',
  'Test should pass without throwing errors',
  'medium',
  'active',
  (SELECT id FROM projects LIMIT 1),
  'Dashboard',
  '{"dashboard","user-interaction","unit-test","automated"}',
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);

-- Summary of inserted test cases by feature area:
-- Authentication: 47 test cases
-- Application Core: 1 test cases
-- Configuration: 9 test cases
-- Layout & Navigation: 15 test cases
-- Bug Management: 48 test cases
-- Common Components: 53 test cases
-- Dashboard: 18 test cases

-- Summary by priority:
-- medium: 144 test cases
-- critical: 27 test cases
-- high: 19 test cases
-- low: 1 test cases

-- Total: 191 test cases

-- Step 4: Show results after insertion
SELECT 'AFTER INSERTION' as status, COUNT(*) as total_test_cases FROM test_cases;

-- Step 5: Show breakdown by feature area
SELECT 
    feature_area,
    COUNT(*) as test_count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM test_cases), 2) as percentage
FROM test_cases
GROUP BY feature_area
ORDER BY test_count DESC;

-- Step 6: Show breakdown by priority
SELECT 
    priority,
    COUNT(*) as test_count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM test_cases), 2) as percentage
FROM test_cases
GROUP BY priority
ORDER BY 
    CASE priority
        WHEN 'critical' THEN 1
        WHEN 'high' THEN 2
        WHEN 'medium' THEN 3
        WHEN 'low' THEN 4
    END;

-- Step 7: Show sample test cases from each feature area
SELECT 
    feature_area,
    title,
    priority,
    array_length(tags, 1) as tag_count
FROM test_cases
WHERE id IN (
    SELECT DISTINCT ON (feature_area) id
    FROM test_cases
    ORDER BY feature_area, created_at
)
ORDER BY feature_area;

-- Success message
SELECT 'SUCCESS: All 191 unit test cases have been inserted into the database!' as completion_status;
