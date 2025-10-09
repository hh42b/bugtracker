/**
 * Test script to simulate the trigger-zencoder API function
 * This tests the complete flow without needing to run the full app
 * 
 * Usage: node test-api-function.js [bugId]
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  console.log('\n' + '='.repeat(60));
  log(title, 'bright');
  console.log('='.repeat(60));
}

// Load environment variables
function loadEnvFile(filePath) {
  try {
    const envContent = fs.readFileSync(filePath, 'utf8');
    const envVars = {};
    
    envContent.split('\n').forEach(line => {
      line = line.trim();
      if (!line || line.startsWith('#')) return;
      
      const [key, ...valueParts] = line.split('=');
      if (key && valueParts.length > 0) {
        envVars[key.trim()] = valueParts.join('=').trim();
      }
    });
    
    return envVars;
  } catch (error) {
    return null;
  }
}

function loadEnvironmentVariables() {
  const envFiles = ['.env', '.env.local'];
  const allEnvVars = {};
  
  for (const file of envFiles) {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      const vars = loadEnvFile(filePath);
      Object.assign(allEnvVars, vars);
    }
  }
  
  return allEnvVars;
}

// Make HTTP/HTTPS request
function makeRequest(url, options, data) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const protocol = urlObj.protocol === 'https:' ? https : http;
    
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: options.headers || {}
    };
    
    const req = protocol.request(requestOptions, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: responseData
        });
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    if (data) {
      req.write(data);
    }
    
    req.end();
  });
}

// Fetch bug from Supabase
async function fetchBug(supabaseUrl, serviceKey, bugId) {
  logSection('Fetching Bug from Supabase');
  
  log(`Bug ID: ${bugId}`, 'cyan');
  
  const url = `${supabaseUrl}/rest/v1/bugs?id=eq.${bugId}&select=*,projects(name,repo_url)`;
  
  try {
    const response = await makeRequest(url, {
      method: 'GET',
      headers: {
        'apikey': serviceKey,
        'Authorization': `Bearer ${serviceKey}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.statusCode !== 200) {
      log(`✗ Failed to fetch bug: ${response.statusCode}`, 'red');
      log(response.body, 'red');
      return null;
    }
    
    const bugs = JSON.parse(response.body);
    if (bugs.length === 0) {
      log(`✗ Bug not found with ID: ${bugId}`, 'red');
      return null;
    }
    
    const bug = bugs[0];
    log(`✓ Bug found: ${bug.title}`, 'green');
    log(`  Status: ${bug.status}`, 'cyan');
    log(`  Severity: ${bug.severity}`, 'cyan');
    
    return bug;
  } catch (error) {
    log(`✗ Error fetching bug: ${error.message}`, 'red');
    return null;
  }
}

// Send to webhook
async function sendToWebhook(webhookUrl, apiKey, bug) {
  logSection('Sending to Freely Webhook');
  
  // Construct payload exactly as the API function does
  const payload = {
    bug_id: bug.id.toString(),
    title: bug.title || '',
    description: bug.description || '',
    severity: bug.severity || 'medium',
    status: bug.status || 'open',
    affected_files: bug.file_path ? bug.file_path.split(',').map(f => f.trim()) : [],
    steps_to_reproduce: bug.steps_to_reproduce || '',
    expected_behavior: bug.expected_behavior || '',
    actual_behavior: bug.actual_behavior || '',
    stack_trace: bug.environment_info || '',
    reporter_name: bug.reporter_name || 'Unknown',
    reporter_email: bug.reporter_email || '',
    reported_at: bug.created_at || new Date().toISOString(),
    browser_info: bug.browser_info || ''
  };
  
  log('Payload:', 'cyan');
  console.log(JSON.stringify(payload, null, 2));
  
  log('\nSending request...', 'yellow');
  
  try {
    const response = await makeRequest(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey
      }
    }, JSON.stringify(payload));
    
    log(`\n✓ Request completed`, 'green');
    log(`Status Code: ${response.statusCode}`, response.statusCode === 200 ? 'green' : 'yellow');
    
    log(`\nResponse Body:`, 'cyan');
    try {
      const jsonBody = JSON.parse(response.body);
      console.log(JSON.stringify(jsonBody, null, 2));
    } catch {
      console.log(response.body);
    }
    
    if (response.statusCode >= 200 && response.statusCode < 300) {
      log('\n✓ Successfully sent to Freely webhook!', 'green');
      return true;
    } else {
      log('\n✗ Webhook returned an error', 'red');
      return false;
    }
  } catch (error) {
    log(`\n✗ Error sending to webhook: ${error.message}`, 'red');
    return false;
  }
}

// Main function
async function main() {
  console.clear();
  log('╔════════════════════════════════════════════════════════════╗', 'bright');
  log('║         API Function Test - Complete Flow Test           ║', 'bright');
  log('╚════════════════════════════════════════════════════════════╝', 'bright');
  
  // Get bug ID from command line or use default
  const bugId = process.argv[2] || '1';
  
  // Load environment variables
  logSection('Loading Environment Variables');
  const envVars = loadEnvironmentVariables();
  
  const requiredVars = {
    'REACT_APP_SUPABASE_URL': envVars.REACT_APP_SUPABASE_URL,
    'SUPABASE_SERVICE_ROLE_KEY': envVars.SUPABASE_SERVICE_ROLE_KEY,
    'ZENCODER_WEBHOOK_URL': envVars.ZENCODER_WEBHOOK_URL,
    'ZENCODER_API_KEY': envVars.ZENCODER_API_KEY
  };
  
  let allPresent = true;
  for (const [key, value] of Object.entries(requiredVars)) {
    if (value) {
      log(`✓ ${key}: SET`, 'green');
    } else {
      log(`✗ ${key}: MISSING`, 'red');
      allPresent = false;
    }
  }
  
  if (!allPresent) {
    log('\n✗ Some required environment variables are missing!', 'red');
    process.exit(1);
  }
  
  // Fetch bug
  const bug = await fetchBug(
    envVars.REACT_APP_SUPABASE_URL,
    envVars.SUPABASE_SERVICE_ROLE_KEY,
    bugId
  );
  
  if (!bug) {
    log('\n✗ Cannot proceed without bug data', 'red');
    log('\nTip: Provide a valid bug ID as argument:', 'yellow');
    log('  node test-api-function.js <bugId>', 'cyan');
    process.exit(1);
  }
  
  // Send to webhook
  const success = await sendToWebhook(
    envVars.ZENCODER_WEBHOOK_URL,
    envVars.ZENCODER_API_KEY,
    bug
  );
  
  // Summary
  logSection('Test Summary');
  
  if (success) {
    log('✓ Complete flow test PASSED!', 'green');
    log('\nThe API function should work correctly now.', 'cyan');
    process.exit(0);
  } else {
    log('✗ Complete flow test FAILED', 'red');
    log('\nPlease check the errors above.', 'yellow');
    process.exit(1);
  }
}

// Run the test
main().catch(error => {
  log('\n✗ Unexpected error:', 'red');
  console.error(error);
  process.exit(1);
});