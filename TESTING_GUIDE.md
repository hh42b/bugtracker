# Testing Guide

This guide explains how to test the webhook integration without running the full application.

## Available Test Scripts

### 1. Webhook Connection Test
**File**: `test-webhook-connection.js`

Tests the basic webhook connection and authentication methods.

**Usage**:
```bash
node test-webhook-connection.js
```

**What it tests**:
- ✅ Environment variables are loaded correctly
- ✅ Supabase connection works
- ✅ Webhook endpoint is reachable
- ✅ Correct authentication method (`x-api-key`)

**Expected Output**:
```
✓ SUPABASE_SERVICE_ROLE_KEY: SET
✓ ZENCODER_WEBHOOK_URL: SET
✓ ZENCODER_API_KEY: SET
✓ REACT_APP_SUPABASE_URL: SET

✓ Supabase Connection: PASS
✓ Webhook Connection: PASS
✓ Successful authentication method: X-API-Key (Documented Method)

✓ All tests passed! Your configuration is correct.
```

---

### 2. API Function Test
**File**: `test-api-function.js`

Tests the complete flow: fetch a bug from Supabase and send it to the webhook.

**Usage**:
```bash
# Test with a specific bug ID
node test-api-function.js 1

# Or use default bug ID (1)
node test-api-function.js
```

**What it tests**:
- ✅ Fetches real bug data from Supabase
- ✅ Constructs the payload exactly as the API function does
- ✅ Sends the payload to the webhook with correct authentication
- ✅ Validates the response

**Expected Output**:
```
✓ Bug found: [Bug Title]
  Status: open
  Severity: high

Payload:
{
  "bug_id": "1",
  "title": "...",
  "description": "...",
  ...
}

✓ Request completed
Status Code: 200

✓ Successfully sent to Freely webhook!
✓ Complete flow test PASSED!
```

---

## Test Scenarios

### Scenario 1: Fresh Setup
**Goal**: Verify environment configuration

1. Run the webhook connection test:
   ```bash
   node test-webhook-connection.js
   ```

2. If it fails, check:
   - `.env` file exists
   - `.env.local` file exists
   - All required variables are set

### Scenario 2: Before Deployment
**Goal**: Verify the complete integration works

1. Find a valid bug ID from your database
2. Run the API function test:
   ```bash
   node test-api-function.js <bugId>
   ```

3. If it succeeds, the integration is ready for deployment

### Scenario 3: Debugging Issues
**Goal**: Identify what's failing

1. Run webhook connection test first:
   ```bash
   node test-webhook-connection.js
   ```

2. If webhook test passes but API function test fails:
   - Check if the bug ID exists
   - Check if the bug has all required fields
   - Check the payload structure

3. If webhook test fails:
   - Check environment variables
   - Check network connectivity
   - Check if the webhook URL is correct

---

## Common Issues and Solutions

### Issue: "Missing required environment variables"
**Solution**: 
1. Check if `.env.local` exists
2. Run `vercel env pull` to download environment variables
3. Verify all variables are set in `.env` or `.env.local`

### Issue: "401 Unauthorized"
**Solution**:
1. Verify `ZENCODER_API_KEY` is correct
2. Check if the webhook expects `x-api-key` header
3. Run the webhook connection test to identify the correct auth method

### Issue: "400 Bad Request"
**Solution**:
1. Check the payload structure matches the webhook specification
2. Verify all required fields are present
3. Check field names (e.g., `bug_id` not `issue_id`)

### Issue: "Bug not found"
**Solution**:
1. Verify the bug ID exists in the database
2. Check Supabase connection
3. Verify `SUPABASE_SERVICE_ROLE_KEY` is correct

---

## Test Output Interpretation

### Green ✓ Messages
- Everything is working correctly
- No action needed

### Yellow ⚠ Messages
- Warning or informational message
- May indicate a non-critical issue
- Review the message for context

### Red ✗ Messages
- Error occurred
- Action required
- Check the error message and follow the suggested solution

---

## Running Tests in CI/CD

You can integrate these tests into your CI/CD pipeline:

```yaml
# Example GitHub Actions workflow
- name: Test Webhook Connection
  run: node test-webhook-connection.js
  env:
    REACT_APP_SUPABASE_URL: ${{ secrets.REACT_APP_SUPABASE_URL }}
    SUPABASE_SERVICE_ROLE_KEY: ${{ secrets.SUPABASE_SERVICE_ROLE_KEY }}
    ZENCODER_WEBHOOK_URL: ${{ secrets.ZENCODER_WEBHOOK_URL }}
    ZENCODER_API_KEY: ${{ secrets.ZENCODER_API_KEY }}
```

---

## Next Steps After Testing

1. ✅ All tests pass → Deploy to production
2. ⚠ Some tests fail → Fix issues and re-test
3. ✗ All tests fail → Check environment configuration

---

## Additional Resources

- **Webhook Specification**: See `FREELY_INTEGRATION_SUMMARY.md`
- **Development Guide**: See `DEVELOPMENT.md`
- **Fix Summary**: See `WEBHOOK_FIX_SUMMARY.md`
- **API Function**: See `api/trigger-zencoder.js`

---

## Support

If tests continue to fail after following this guide:

1. Check the error messages carefully
2. Review the webhook specification
3. Verify environment variables are correct
4. Check network connectivity
5. Review the API function code

For more detailed debugging, add `console.log` statements to the test scripts to see intermediate values.