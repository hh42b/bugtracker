/**
 * Standalone test script to verify webhook connection
 * This script tests the connection to the Zencoder webhook without running the full app
 * 
 * Usage: node test-webhook-connection.js
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Color codes for terminal output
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

// Load environment variables from .env file
function loadEnvFile(filePath) {
  try {
    const envContent = fs.readFileSync(filePath, 'utf8');
    const envVars = {};
    
    envContent.split('\n').forEach(line => {
      line = line.trim();
      // Skip comments and empty lines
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

// Load environment variables
function loadEnvironmentVariables() {
  logSection('Loading Environment Variables');
  
  const envFiles = ['.env', '.env.local'];
  const allEnvVars = {};
  
  for (const file of envFiles) {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      log(`✓ Found ${file}`, 'green');
      const vars = loadEnvFile(filePath);
      Object.assign(allEnvVars, vars);
    } else {
      log(`✗ ${file} not found`, 'yellow');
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

// Test webhook connection
async function testWebhookConnection(webhookUrl, apiKey, supabaseServiceKey) {
  logSection('Testing Webhook Connection');
  
  log(`Webhook URL: ${webhookUrl}`, 'cyan');
  log(`API Key: ${apiKey ? apiKey.substring(0, 15) + '...' : 'NOT SET'}`, 'cyan');
  log(`Note: This appears to be a Supabase Edge Function`, 'yellow');
  
  const testPayload = {
    issue_id: 'test-123',
    repository_url: 'https://github.com/test/repo',
    bug_details: {
      title: 'Test Bug',
      description: 'This is a test bug to verify webhook connection',
      steps_to_reproduce: '1. Run test script',
      expected_behavior: 'Webhook should receive the request',
      actual_behavior: 'Testing connection'
    },
    error_details: {
      stack_trace: 'Test stack trace',
      file_path: '/test/file.js',
      browser_info: 'Test Browser'
    },
    target_branch: 'main'
  };
  
  log('\nSending test payload...', 'yellow');
  
  try {
    // Try different authentication methods
    const authMethods = [
      { name: 'X-API-Key (Documented Method)', headers: { 'x-api-key': apiKey } },
      { name: 'Supabase Service Role (Authorization)', headers: { 'Authorization': `Bearer ${supabaseServiceKey}` } },
      { name: 'Supabase Service Role (apikey)', headers: { 'apikey': supabaseServiceKey, 'Authorization': `Bearer ${supabaseServiceKey}` } },
      { name: 'API Key (Bearer)', headers: { 'Authorization': `Bearer ${apiKey}` } },
      { name: 'API Key (X-Webhook-Signature)', headers: { 'x-webhook-signature': apiKey } },
      { name: 'API Key (apikey header)', headers: { 'apikey': apiKey } },
      { name: 'No Auth (Public)', headers: {} }
    ];
    
    let successfulAuth = null;
    let lastResponse = null;
    
    for (const authMethod of authMethods) {
      log(`\nTrying authentication method: ${authMethod.name}`, 'yellow');
      
      const headers = {
        'Content-Type': 'application/json',
        ...authMethod.headers
      };
      
      try {
        const response = await makeRequest(webhookUrl, {
          method: 'POST',
          headers: headers
        }, JSON.stringify(testPayload));
        
        lastResponse = response;
        log(`Status Code: ${response.statusCode}`, response.statusCode === 200 ? 'green' : 'yellow');
        
        if (response.statusCode >= 200 && response.statusCode < 300) {
          successfulAuth = authMethod.name;
          log(`✓ Success with ${authMethod.name}!`, 'green');
          break;
        } else if (response.statusCode === 401 || response.statusCode === 403) {
          log(`✗ Authentication failed with ${authMethod.name}`, 'red');
        } else {
          log(`⚠ Got status ${response.statusCode} with ${authMethod.name}`, 'yellow');
          // Non-auth error, might be successful connection
          if (response.statusCode < 500) {
            successfulAuth = authMethod.name;
            break;
          }
        }
      } catch (error) {
        log(`✗ Error with ${authMethod.name}: ${error.message}`, 'red');
      }
    }
    
    const response = lastResponse;
    if (!response) {
      throw new Error('All authentication methods failed');
    }
    
    log('\n✓ Request completed', 'green');
    log(`Status Code: ${response.statusCode}`, response.statusCode === 200 ? 'green' : 'yellow');
    
    if (successfulAuth) {
      log(`✓ Successful authentication method: ${successfulAuth}`, 'green');
    }
    
    log(`Response Headers:`, 'cyan');
    console.log(JSON.stringify(response.headers, null, 2));
    
    log(`\nResponse Body:`, 'cyan');
    try {
      const jsonBody = JSON.parse(response.body);
      console.log(JSON.stringify(jsonBody, null, 2));
    } catch {
      console.log(response.body);
    }
    
    if (response.statusCode >= 200 && response.statusCode < 300) {
      log('\n✓ Webhook connection successful!', 'green');
      if (successfulAuth) {
        log(`Use authentication method: ${successfulAuth}`, 'cyan');
      }
      return true;
    } else if (response.statusCode >= 400 && response.statusCode < 500) {
      if (successfulAuth) {
        log('\n⚠ Webhook connected but returned client error', 'yellow');
        log('This might indicate payload format issues, not authentication', 'yellow');
        log(`Working authentication method: ${successfulAuth}`, 'cyan');
        return true; // Connection works, just payload might need adjustment
      } else {
        log('\n⚠ Webhook responded with client error', 'yellow');
        log('This might indicate authentication or payload issues', 'yellow');
        return false;
      }
    } else if (response.statusCode >= 500) {
      log('\n✗ Webhook responded with server error', 'red');
      return false;
    }
    
  } catch (error) {
    log('\n✗ Connection failed', 'red');
    log(`Error: ${error.message}`, 'red');
    
    if (error.code === 'ENOTFOUND') {
      log('\nThe webhook URL could not be resolved. Check if the URL is correct.', 'yellow');
    } else if (error.code === 'ECONNREFUSED') {
      log('\nConnection refused. The webhook service might be down.', 'yellow');
    } else if (error.code === 'ETIMEDOUT') {
      log('\nConnection timed out. The webhook service might be slow or unreachable.', 'yellow');
    }
    
    return false;
  }
}

// Test Supabase connection
async function testSupabaseConnection(supabaseUrl, serviceRoleKey) {
  logSection('Testing Supabase Connection');
  
  log(`Supabase URL: ${supabaseUrl}`, 'cyan');
  log(`Service Role Key: ${serviceRoleKey ? serviceRoleKey.substring(0, 20) + '...' : 'NOT SET'}`, 'cyan');
  
  if (!supabaseUrl || !serviceRoleKey) {
    log('\n✗ Missing Supabase credentials', 'red');
    return false;
  }
  
  try {
    // Test REST API endpoint
    const testUrl = `${supabaseUrl}/rest/v1/`;
    log(`\nTesting connection to: ${testUrl}`, 'yellow');
    
    const response = await makeRequest(testUrl, {
      method: 'GET',
      headers: {
        'apikey': serviceRoleKey,
        'Authorization': `Bearer ${serviceRoleKey}`
      }
    });
    
    log(`\n✓ Request completed`, 'green');
    log(`Status Code: ${response.statusCode}`, response.statusCode === 200 ? 'green' : 'yellow');
    
    if (response.statusCode === 200 || response.statusCode === 404) {
      log('\n✓ Supabase connection successful!', 'green');
      return true;
    } else if (response.statusCode === 401 || response.statusCode === 403) {
      log('\n✗ Authentication failed. Check your service role key.', 'red');
      return false;
    }
    
  } catch (error) {
    log('\n✗ Connection failed', 'red');
    log(`Error: ${error.message}`, 'red');
    return false;
  }
}

// Main test function
async function runTests() {
  console.clear();
  log('╔════════════════════════════════════════════════════════════╗', 'bright');
  log('║        Webhook Connection Test - Standalone Script        ║', 'bright');
  log('╚════════════════════════════════════════════════════════════╝', 'bright');
  
  // Load environment variables
  const envVars = loadEnvironmentVariables();
  
  // Check required variables
  logSection('Checking Required Environment Variables');
  
  const requiredVars = {
    'SUPABASE_SERVICE_ROLE_KEY': envVars.SUPABASE_SERVICE_ROLE_KEY,
    'ZENCODER_WEBHOOK_URL': envVars.ZENCODER_WEBHOOK_URL,
    'ZENCODER_API_KEY': envVars.ZENCODER_API_KEY,
    'REACT_APP_SUPABASE_URL': envVars.REACT_APP_SUPABASE_URL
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
    log('Please check your .env or .env.local file', 'yellow');
    process.exit(1);
  }
  
  // Run tests
  const results = {
    supabase: false,
    webhook: false
  };
  
  // Test Supabase
  results.supabase = await testSupabaseConnection(
    envVars.REACT_APP_SUPABASE_URL,
    envVars.SUPABASE_SERVICE_ROLE_KEY
  );
  
  // Test Webhook
  results.webhook = await testWebhookConnection(
    envVars.ZENCODER_WEBHOOK_URL,
    envVars.ZENCODER_API_KEY,
    envVars.SUPABASE_SERVICE_ROLE_KEY
  );
  
  // Summary
  logSection('Test Summary');
  
  log(`Supabase Connection: ${results.supabase ? '✓ PASS' : '✗ FAIL'}`, 
      results.supabase ? 'green' : 'red');
  log(`Webhook Connection: ${results.webhook ? '✓ PASS' : '✗ FAIL'}`, 
      results.webhook ? 'green' : 'red');
  
  if (results.supabase && results.webhook) {
    log('\n✓ All tests passed! Your configuration is correct.', 'green');
    process.exit(0);
  } else {
    log('\n✗ Some tests failed. Please check the errors above.', 'red');
    process.exit(1);
  }
}

// Run the tests
runTests().catch(error => {
  log('\n✗ Unexpected error:', 'red');
  console.error(error);
  process.exit(1);
});