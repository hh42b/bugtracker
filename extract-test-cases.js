const fs = require('fs');
const path = require('path');

// Test files to process
const testFiles = [
  'src/contexts/AuthContext.test.js',
  'src/App.test.js',
  'src/config/supabase.test.js',
  'src/components/Layout/Navbar.test.js',
  'src/components/Auth/Register.test.js',
  'src/components/Auth/Login.test.js',
  'src/components/Bugs/BugList.test.js',
  'src/components/Layout/ErrorBoundary.test.js',
  'src/components/Bugs/CreateBug.test.js',
  'src/components/Common/LoadingSpinner.test.js',
  'src/components/Common/Modal.test.js',
  'src/components/Common/StatusBadge.test.js',
  'src/components/Dashboard/Dashboard.test.js'
];

// Feature area mapping based on file path
const getFeatureArea = (originalPath) => {
  // Use forward slashes for consistency
  const filePath = originalPath.replace(/\\/g, '/');
  
  if (filePath.includes('components/Auth/') || filePath.includes('contexts/AuthContext')) return 'Authentication';
  if (filePath.includes('components/Bugs/')) return 'Bug Management';
  if (filePath.includes('components/Dashboard/')) return 'Dashboard';
  if (filePath.includes('components/Layout/')) return 'Layout & Navigation';
  if (filePath.includes('components/Common/')) return 'Common Components';
  if (filePath.includes('contexts/') && !filePath.includes('AuthContext')) return 'State Management';
  if (filePath.includes('config/')) return 'Configuration';
  if (filePath.includes('App.test.js')) return 'Application Core';
  return 'General';
};

// Priority mapping based on test type
const getPriority = (testName, featureArea) => {
  const testLower = testName.toLowerCase();
  
  // Critical tests
  if (testLower.includes('security') || testLower.includes('auth') || 
      testLower.includes('login') || testLower.includes('error') ||
      testLower.includes('crash') || testLower.includes('break')) {
    return 'critical';
  }
  
  // High priority tests
  if (testLower.includes('validation') || testLower.includes('required') ||
      testLower.includes('submit') || testLower.includes('create') ||
      testLower.includes('delete') || testLower.includes('update')) {
    return 'high';
  }
  
  // Medium priority (default for functionality tests)
  if (testLower.includes('render') || testLower.includes('display') ||
      testLower.includes('format') || testLower.includes('filter') ||
      testLower.includes('sort') || testLower.includes('search')) {
    return 'medium';
  }
  
  // Low priority for UI and styling tests
  if (testLower.includes('style') || testLower.includes('color') ||
      testLower.includes('icon') || testLower.includes('tooltip') ||
      testLower.includes('accessibility')) {
    return 'low';
  }
  
  return 'medium'; // default
};

// Tags generation based on test characteristics
const generateTags = (testName, featureArea, componentName) => {
  const tags = [];
  const testLower = testName.toLowerCase();
  
  // Component-based tags
  tags.push(componentName.toLowerCase().replace(/([A-Z])/g, '-$1').toLowerCase());
  
  // Feature-based tags
  tags.push(featureArea.toLowerCase().replace(/\s+/g, '-'));
  
  // Test type tags
  if (testLower.includes('render')) tags.push('rendering');
  if (testLower.includes('validation')) tags.push('validation');
  if (testLower.includes('submit')) tags.push('form-submission');
  if (testLower.includes('error')) tags.push('error-handling');
  if (testLower.includes('loading')) tags.push('loading-states');
  if (testLower.includes('click') || testLower.includes('user')) tags.push('user-interaction');
  if (testLower.includes('filter') || testLower.includes('search')) tags.push('data-filtering');
  if (testLower.includes('auth') || testLower.includes('login')) tags.push('authentication');
  if (testLower.includes('modal') || testLower.includes('dialog')) tags.push('modal');
  if (testLower.includes('navigate') || testLower.includes('redirect')) tags.push('navigation');
  if (testLower.includes('async') || testLower.includes('await')) tags.push('async-operations');
  
  // Unit test tag
  tags.push('unit-test');
  tags.push('automated');
  
  return tags.filter((tag, index, arr) => arr.indexOf(tag) === index); // Remove duplicates
};

// Extract test cases from a file
function extractTestCases(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const testCases = [];
    
    // Get component name from file path
    const componentName = path.basename(filePath, '.test.js');
    const featureArea = getFeatureArea(filePath);
    
    // Extract describe blocks and test cases
    const lines = content.split('\n');
    let currentDescribe = '';
    let inDescribe = false;
    let braceLevel = 0;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Track brace level for proper nesting
      braceLevel += (line.match(/\{/g) || []).length;
      braceLevel -= (line.match(/\}/g) || []).length;
      
      // Find describe blocks
      const describeMatch = line.match(/describe\s*\(\s*['"`]([^'"`]*)['"`]/);
      if (describeMatch) {
        currentDescribe = describeMatch[1];
        inDescribe = true;
        continue;
      }
      
      // Find test cases
      const testMatch = line.match(/(?:test|it)\s*\(\s*['"`]([^'"`]*)['"`]/);
      if (testMatch && inDescribe) {
        const testName = testMatch[1];
        const fullTestName = `${currentDescribe} - ${testName}`;
        
        // Extract test steps and expected result from the test body
        let testSteps = [];
        let expectedResult = 'Test should pass without throwing errors';
        let j = i + 1;
        let testBraceLevel = 0;
        let inTestBody = false;
        
        // Parse test body
        while (j < lines.length && (testBraceLevel > 0 || !inTestBody || lines[j].trim() !== '})')) {
          const testLine = lines[j].trim();
          testBraceLevel += (testLine.match(/\{/g) || []).length;
          testBraceLevel -= (testLine.match(/\}/g) || []).length;
          
          if (testLine.includes('{')) {
            inTestBody = true;
          }
          
          // Extract meaningful steps
          if (testLine.includes('user.') || testLine.includes('fireEvent.') || 
              testLine.includes('await') || testLine.includes('click') ||
              testLine.includes('type') || testLine.includes('render')) {
            const step = testLine.replace(/^\s*await\s+/, '').replace(/^\s*/, '');
            if (step && !step.startsWith('//') && !step.startsWith('expect')) {
              testSteps.push(step);
            }
          }
          
          // Extract expected results
          if (testLine.includes('expect(') && testLine.includes('toBeInTheDocument')) {
            expectedResult = 'Component should render and display expected elements correctly';
          } else if (testLine.includes('expect(') && testLine.includes('toHaveValue')) {
            expectedResult = 'Form fields should contain expected values';
          } else if (testLine.includes('expect(') && testLine.includes('toHaveBeenCalled')) {
            expectedResult = 'Expected functions should be called with correct parameters';
          } else if (testLine.includes('expect(') && testLine.includes('toBeDisabled')) {
            expectedResult = 'Elements should be in expected disabled/enabled state';
          }
          
          j++;
          if (testBraceLevel === 0 && inTestBody) break;
        }
        
        // Generate meaningful test steps if none found
        if (testSteps.length === 0) {
          if (testName.toLowerCase().includes('render')) {
            testSteps = ['Render the component', 'Verify component structure', 'Check for required elements'];
          } else if (testName.toLowerCase().includes('submit')) {
            testSteps = ['Fill form with data', 'Submit the form', 'Verify submission process'];
          } else if (testName.toLowerCase().includes('validation')) {
            testSteps = ['Provide invalid input', 'Trigger validation', 'Check error messages'];
          } else if (testName.toLowerCase().includes('click') || testName.toLowerCase().includes('user')) {
            testSteps = ['Perform user interaction', 'Verify component response', 'Check state changes'];
          } else {
            testSteps = ['Execute test scenario', 'Verify expected behavior', 'Confirm test assertions'];
          }
        }
        
        // Create more specific expected results based on test name
        if (testName.toLowerCase().includes('validation') || testName.toLowerCase().includes('error')) {
          expectedResult = 'Appropriate validation errors should be displayed';
        } else if (testName.toLowerCase().includes('submit') || testName.toLowerCase().includes('create')) {
          expectedResult = 'Action should complete successfully with correct data handling';
        } else if (testName.toLowerCase().includes('filter') || testName.toLowerCase().includes('search')) {
          expectedResult = 'Data should be filtered/searched according to criteria';
        } else if (testName.toLowerCase().includes('modal') || testName.toLowerCase().includes('dialog')) {
          expectedResult = 'Modal should open/close correctly with proper interactions';
        }
        
        testCases.push({
          title: fullTestName,
          description: `Unit test for ${componentName}: ${testName}`,
          preconditions: `Component ${componentName} is properly initialized and dependencies are mocked`,
          testSteps: JSON.stringify(testSteps),
          expectedResult: expectedResult,
          priority: getPriority(testName, featureArea),
          featureArea: featureArea,
          tags: generateTags(testName, featureArea, componentName),
          componentName: componentName,
          filePath: filePath
        });
      }
      
      // Reset when exiting describe block
      if (inDescribe && braceLevel === 0 && line.includes('}')) {
        inDescribe = false;
      }
    }
    
    return testCases;
  } catch (error) {
    console.error(`Error processing ${filePath}:`, error.message);
    return [];
  }
}

// Generate SQL INSERT statements
function generateSQL(testCases) {
  const sqlStatements = [];
  
  sqlStatements.push(`-- Unit Test Cases for BugTracker Application
-- Generated on ${new Date().toISOString()}
-- Total test cases: ${testCases.length}

-- First, let's get a project ID to associate test cases with
-- This assumes at least one project exists in the database`);

  testCases.forEach((testCase, index) => {
    const escapeSql = (str) => {
      return str ? str.replace(/'/g, "''") : '';
    };
    
    const tagsArray = `'{"${testCase.tags.join('","')}"}'`;
    
    sqlStatements.push(`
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
  '${escapeSql(testCase.title)}',
  '${escapeSql(testCase.description)}',
  '${escapeSql(testCase.preconditions)}',
  '${escapeSql(testCase.testSteps)}',
  '${escapeSql(testCase.expectedResult)}',
  '${testCase.priority}',
  'active',
  (SELECT id FROM projects LIMIT 1),
  '${escapeSql(testCase.featureArea)}',
  ${tagsArray},
  (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
);`);
  });
  
  sqlStatements.push(`
-- Summary of inserted test cases by feature area:
${Object.entries(
  testCases.reduce((acc, tc) => {
    acc[tc.featureArea] = (acc[tc.featureArea] || 0) + 1;
    return acc;
  }, {})
).map(([area, count]) => `-- ${area}: ${count} test cases`).join('\n')}

-- Summary by priority:
${Object.entries(
  testCases.reduce((acc, tc) => {
    acc[tc.priority] = (acc[tc.priority] || 0) + 1;
    return acc;
  }, {})
).map(([priority, count]) => `-- ${priority}: ${count} test cases`).join('\n')}

-- Total: ${testCases.length} test cases
`);
  
  return sqlStatements.join('\n');
}

// Main execution
console.log('Extracting test cases from unit test files...\n');

let allTestCases = [];

testFiles.forEach(filePath => {
  const fullPath = path.resolve(__dirname, filePath);
  console.log(`Processing: ${filePath}`);
  
  if (fs.existsSync(fullPath)) {
    const testCases = extractTestCases(fullPath);
    allTestCases = allTestCases.concat(testCases);
    console.log(`  Found ${testCases.length} test cases`);
  } else {
    console.log(`  File not found: ${fullPath}`);
  }
});

console.log(`\nTotal test cases extracted: ${allTestCases.length}`);

// Generate SQL
const sqlContent = generateSQL(allTestCases);

// Write to file
const outputPath = path.join(__dirname, 'insert-test-cases.sql');
fs.writeFileSync(outputPath, sqlContent);

console.log(`\nSQL file generated: ${outputPath}`);
console.log('\nFeature area breakdown:');
const featureBreakdown = allTestCases.reduce((acc, tc) => {
  acc[tc.featureArea] = (acc[tc.featureArea] || 0) + 1;
  return acc;
}, {});

Object.entries(featureBreakdown).forEach(([area, count]) => {
  console.log(`  ${area}: ${count} test cases`);
});

console.log('\nPriority breakdown:');
const priorityBreakdown = allTestCases.reduce((acc, tc) => {
  acc[tc.priority] = (acc[tc.priority] || 0) + 1;
  return acc;
}, {});

Object.entries(priorityBreakdown).forEach(([priority, count]) => {
  console.log(`  ${priority}: ${count} test cases`);
});