-- Verify and Insert Test Cases Script
-- This script first verifies prerequisites then inserts all unit test cases

-- Step 1: Check prerequisites
DO $$
DECLARE
    project_count INTEGER;
    admin_count INTEGER;
BEGIN
    -- Check if we have at least one project
    SELECT COUNT(*) INTO project_count FROM projects;
    IF project_count = 0 THEN
        RAISE EXCEPTION 'No projects found. Please create at least one project before inserting test cases.';
    END IF;
    
    -- Check if we have at least one admin user
    SELECT COUNT(*) INTO admin_count FROM users WHERE role = 'admin';
    IF admin_count = 0 THEN
        RAISE EXCEPTION 'No admin users found. Please create at least one admin user before inserting test cases.';
    END IF;
    
    RAISE NOTICE 'Prerequisites check passed: % projects, % admin users found', project_count, admin_count;
END $$;

-- Step 2: Create a default project if none exists
INSERT INTO projects (name, description, created_by)
SELECT 
    'Unit Testing Project',
    'Default project for housing unit test cases from the React BugTracker application',
    (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM projects LIMIT 1);

-- Step 3: Show current test cases count before insertion
SELECT 
    'Before insertion' as status,
    COUNT(*) as test_cases_count,
    COUNT(DISTINCT feature_area) as feature_areas_count,
    COUNT(DISTINCT priority) as priority_levels_count
FROM test_cases;

-- Step 4: Insert all test cases
\i insert-test-cases.sql

-- Step 5: Show results after insertion
SELECT 
    'After insertion' as status,
    COUNT(*) as test_cases_count,
    COUNT(DISTINCT feature_area) as feature_areas_count,
    COUNT(DISTINCT priority) as priority_levels_count
FROM test_cases;

-- Step 6: Show breakdown by feature area
SELECT 
    feature_area,
    COUNT(*) as test_count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM test_cases), 2) as percentage
FROM test_cases
GROUP BY feature_area
ORDER BY test_count DESC;

-- Step 7: Show breakdown by priority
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

-- Step 8: Show sample test cases from each feature area
SELECT 
    feature_area,
    title,
    priority,
    array_length(tags, 1) as tag_count
FROM test_cases
WHERE id IN (
    SELECT id 
    FROM (
        SELECT id, ROW_NUMBER() OVER (PARTITION BY feature_area ORDER BY created_at) as rn
        FROM test_cases
    ) ranked
    WHERE rn = 1
)
ORDER BY feature_area;

RAISE NOTICE 'Test cases insertion completed successfully!';