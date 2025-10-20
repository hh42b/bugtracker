/**
 * Test the REAL Freely webhook with actual data
 */

require('dotenv').config();

const WEBHOOK_URL = process.env.ZENCODER_WEBHOOK_URL || 'https://baikdpzqvfkvuxirysop.supabase.co/functions/v1/bug-tracker-webhook';
const API_KEY = process.env.ZENCODER_API_KEY || 'btk_live_xK9mN3pQ7rL2vF8jH6bT4yG5wC1aZ0dS';

async function testWebhook() {
  console.log('🧪 Testing REAL Freely Webhook\n');
  console.log('URL:', WEBHOOK_URL);
  console.log('API Key:', API_KEY.substring(0, 20) + '...\n');
  
  // Test 1: With bug_id (old format)
  console.log('═══════════════════════════════════════════════');
  console.log('Test 1: Sending with bug_id field');
  console.log('═══════════════════════════════════════════════');
  
  const payload1 = {
    bug_id: 'test-' + Date.now(),
    title: 'Test Bug with bug_id',
    description: 'Testing with bug_id field',
    severity: 'high',
    status: 'open',
    affected_files: ['src/test.js'],
    steps_to_reproduce: '1. Test',
    expected_behavior: 'Should work',
    actual_behavior: 'Error',
    stack_trace: 'Test error',
    reporter_name: 'Test User',
    reporter_email: 'test@example.com',
    reported_at: new Date().toISOString(),
    browser_info: 'Chrome'
  };
  
  try {
    const response1 = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },
      body: JSON.stringify(payload1)
    });
    
    const result1 = await response1.json();
    console.log('Status:', response1.status);
    console.log('Response:', JSON.stringify(result1, null, 2));
    
    if (response1.ok) {
      console.log('✅ Test 1 PASSED: bug_id field works!\n');
    } else {
      console.log('❌ Test 1 FAILED:', result1.error || result1.message, '\n');
    }
  } catch (error) {
    console.log('❌ Test 1 ERROR:', error.message, '\n');
  }
  
  // Test 2: With external_bug_id (current format)
  console.log('═══════════════════════════════════════════════');
  console.log('Test 2: Sending with external_bug_id field');
  console.log('═══════════════════════════════════════════════');
  
  const payload2 = {
    external_bug_id: 'test-' + Date.now(),
    title: 'Test Bug with external_bug_id',
    description: 'Testing with external_bug_id field',
    severity: 'high',
    status: 'open',
    affected_files: ['src/test.js'],
    steps_to_reproduce: '1. Test',
    expected_behavior: 'Should work',
    actual_behavior: 'Error',
    stack_trace: 'Test error',
    reporter_name: 'Test User',
    reporter_email: 'test@example.com',
    reported_at: new Date().toISOString(),
    browser_info: 'Chrome'
  };
  
  try {
    const response2 = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },
      body: JSON.stringify(payload2)
    });
    
    const result2 = await response2.json();
    console.log('Status:', response2.status);
    console.log('Response:', JSON.stringify(result2, null, 2));
    
    if (response2.ok) {
      console.log('✅ Test 2 PASSED: external_bug_id field works!\n');
    } else {
      console.log('❌ Test 2 FAILED:', result2.error || result2.message, '\n');
    }
  } catch (error) {
    console.log('❌ Test 2 ERROR:', error.message, '\n');
  }
  
  // Test 3: With BOTH fields
  console.log('═══════════════════════════════════════════════');
  console.log('Test 3: Sending with BOTH fields');
  console.log('═══════════════════════════════════════════════');
  
  const testId = 'test-' + Date.now();
  const payload3 = {
    bug_id: testId,
    external_bug_id: testId,
    title: 'Test Bug with both fields',
    description: 'Testing with both bug_id and external_bug_id',
    severity: 'high',
    status: 'open',
    affected_files: ['src/test.js'],
    steps_to_reproduce: '1. Test',
    expected_behavior: 'Should work',
    actual_behavior: 'Error',
    stack_trace: 'Test error',
    reporter_name: 'Test User',
    reporter_email: 'test@example.com',
    reported_at: new Date().toISOString(),
    browser_info: 'Chrome'
  };
  
  try {
    const response3 = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },
      body: JSON.stringify(payload3)
    });
    
    const result3 = await response3.json();
    console.log('Status:', response3.status);
    console.log('Response:', JSON.stringify(result3, null, 2));
    
    if (response3.ok) {
      console.log('✅ Test 3 PASSED: Both fields work!\n');
    } else {
      console.log('❌ Test 3 FAILED:', result3.error || result3.message, '\n');
    }
  } catch (error) {
    console.log('❌ Test 3 ERROR:', error.message, '\n');
  }
  
  console.log('═══════════════════════════════════════════════');
  console.log('📊 Test Complete');
  console.log('═══════════════════════════════════════════════');
}

testWebhook();