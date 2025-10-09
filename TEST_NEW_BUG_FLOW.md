# 🧪 Test Plan: New Bug Creation → Webhook Integration

## Overview
This document outlines how to test the complete flow of creating a new bug in the BugTracker app and verifying it sends data to the external Freely AI webhook.

## Current Implementation

The app has **TWO** webhook integration points:

### 1. **Frontend Direct Integration** (Primary)
- **Location**: `src/utils/freelyIntegration.js`
- **Triggered by**: Creating a new bug via the UI (`src/components/Bugs/CreateBug.js`)
- **Flow**: 
  1. User fills out bug form
  2. Bug is saved to Supabase
  3. `sendBugToFreely()` is called automatically
  4. Webhook is called directly from browser

### 2. **Backend API Integration** (Manual/Alternative)
- **Location**: `api/trigger-zencoder.js`
- **Triggered by**: Manual API call with bug ID
- **Flow**:
  1. Bug already exists in database
  2. API endpoint is called with bug ID
  3. API fetches bug data from Supabase
  4. API sends to webhook

---

## 🎯 Test Scenario 1: Create New Bug via UI (Primary Flow)

### Prerequisites
1. ✅ Environment variables configured in `.env.local`
2. ✅ Supabase database accessible
3. ✅ At least one project exists in the database
4. ✅ User is logged in

### Steps to Test

#### 1. Start the Application
```powershell
# Use Vercel Dev for full functionality (API + Frontend)
npm run dev
```

**Expected**: Application starts on `http://localhost:3000`

#### 2. Navigate to Create Bug Page
- Click "Report Bug" or navigate to `/bugs/new`

#### 3. Fill Out Bug Form
Use this test data:
```
Title: Test Webhook Integration Bug
Description: This is a test bug to verify webhook integration with Freely AI
Project: [Select any project]
Priority: High
Severity: Major
Steps to Reproduce: 
1. Open the application
2. Navigate to test page
3. Click submit button
4. Error appears

Expected Behavior: Form should submit successfully
Actual Behavior: Form shows error message
Environment Info: Windows 11, Chrome 120
Browser Info: Chrome 120.0.0.0
File Path: src/components/TestForm.js
```

#### 4. Submit the Form
Click "Create Bug" button

#### 5. Monitor Browser Console
Open Developer Tools (F12) → Console tab

**Expected Console Output**:
```
📤 Sending bug to Freely AI: {bug_id: "123", title: "Test Webhook...", ...}
✅ Bug sent to Freely AI: {bug_report_id: "...", ...}
```

**If Error Occurs**:
```
❌ Freely webhook error: {message: "..."}
```
or
```
❌ Error sending to Freely: Error: ...
```

#### 6. Verify in Network Tab
- Open Developer Tools → Network tab
- Look for request to `bug-tracker-webhook`
- Check:
  - ✅ Status: 200 OK (success) or 400/401 (error)
  - ✅ Request Headers: Contains `x-api-key`
  - ✅ Request Payload: Contains all bug fields
  - ✅ Response: Contains `bug_report_id` or error message

---

## 🎯 Test Scenario 2: Manual API Trigger (Alternative Flow)

### Prerequisites
1. ✅ Bug already exists in database (from Test Scenario 1)
2. ✅ Know the bug ID
3. ✅ Vercel Dev is running

### Steps to Test

#### 1. Get Bug ID
After creating a bug, note the ID from the URL:
```
http://localhost:3000/bugs/123
                            ^^^
                         Bug ID
```

#### 2. Call API Endpoint
```powershell
# Replace 123 with actual bug ID
$bugId = 123
$body = @{bugId = $bugId} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/api/trigger-zencoder" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body
```

**Expected Response**:
```json
{
  "success": true
}
```

**If Error**:
```json
{
  "error": "Server configuration error: Missing required environment variables..."
}
```

---

## 🔍 Verification Checklist

### ✅ Frontend Integration (Primary)
- [ ] Bug form submits successfully
- [ ] Bug appears in bug list
- [ ] Console shows "📤 Sending bug to Freely AI"
- [ ] Console shows "✅ Bug sent to Freely AI" (or error message)
- [ ] Network tab shows webhook request
- [ ] Request includes `x-api-key` header
- [ ] Payload structure matches specification

### ✅ API Integration (Alternative)
- [ ] API endpoint responds with 200 OK
- [ ] Response contains `{"success": true}`
- [ ] No environment variable errors

### ✅ Webhook Payload Structure
Verify the payload contains:
```json
{
  "bug_id": "string",
  "title": "string",
  "description": "string",
  "severity": "critical|high|medium|low",
  "status": "open|in_progress|resolved|closed",
  "affected_files": ["array", "of", "paths"],
  "steps_to_reproduce": "string",
  "expected_behavior": "string",
  "actual_behavior": "string",
  "stack_trace": "string",
  "reporter_name": "string",
  "reporter_email": "string",
  "reported_at": "ISO8601 timestamp",
  "browser_info": "string"
}
```

---

## 🐛 Troubleshooting

### Issue: "Missing required environment variables"
**Solution**: 
1. Check `.env.local` exists and contains:
   ```
   ZENCODER_WEBHOOK_URL=https://baikdpzqvfkvuxirysop.supabase.co/functions/v1/bug-tracker-webhook
   ZENCODER_API_KEY=btk_live_xK9mN3pQ7rL2vF8jH6bT4yG5wC1aZ0dS
   ```
2. Restart `npm run dev`

### Issue: 401 Unauthorized
**Solution**: 
- Verify `x-api-key` header is being sent
- Check API key is correct in both:
  - `src/utils/freelyIntegration.js` (line 2)
  - `.env.local` (ZENCODER_API_KEY)

### Issue: 400 Bad Request
**Solution**: 
- Check payload structure in Network tab
- Verify all required fields are present
- Check field names match specification

### Issue: Network request fails (CORS error)
**Solution**: 
- This is expected if webhook endpoint has CORS restrictions
- Check webhook logs on Freely AI side
- Verify webhook URL is correct

### Issue: Frontend integration works but API doesn't
**Solution**: 
- Ensure using `npm run dev` (not `npm start`)
- Check `.env.local` (not just `.env`)
- Verify API function has access to environment variables

---

## 📊 Expected Results

### ✅ Success Indicators
1. **Bug Created**: Bug appears in database and UI
2. **Webhook Called**: Network request sent to webhook URL
3. **Authentication Passed**: Request includes `x-api-key` header
4. **Payload Valid**: All required fields present and correctly formatted
5. **Response Received**: 200 OK or meaningful error message

### ⚠️ Acceptable Warnings
- "⚠️ Failed to send to Freely AI" - Bug still created, webhook failed (non-blocking)
- 400 Bad Request with clear error message - Indicates payload issue, not auth issue

### ❌ Failure Indicators
- Bug not created in database
- No network request to webhook
- 401 Unauthorized (authentication failed)
- 500 Internal Server Error
- Missing environment variables error

---

## 🎬 Quick Test Commands

### Test Frontend Integration
```powershell
# Start app
npm run dev

# Open browser to http://localhost:3000
# Create a bug via UI
# Check console for webhook logs
```

### Test API Integration
```powershell
# Get bug ID from database or UI
$bugId = 1

# Test API endpoint
$body = @{bugId = $bugId} | ConvertTo-Json
Invoke-WebRequest -Uri "http://localhost:3000/api/trigger-zencoder" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body
```

### Test Webhook Connection (Standalone)
```powershell
# Test webhook is accessible
node test-webhook-connection.js
```

---

## 📝 Notes

1. **Primary Integration**: The frontend direct integration (`sendBugToFreely`) is the primary method and runs automatically when bugs are created.

2. **API Integration**: The API endpoint (`/api/trigger-zencoder`) is for manual triggering or alternative integration methods.

3. **Non-Blocking**: Webhook failures don't prevent bug creation. The bug is saved first, then webhook is called.

4. **Hardcoded Credentials**: Currently, webhook URL and API key are hardcoded in `freelyIntegration.js`. For production, consider moving to environment variables.

5. **Severity Mapping**: The app maps severity values:
   - `critical` → `critical`
   - `major` → `high`
   - `minor` → `medium`
   - `trivial` → `low`

---

## ✅ Test Completion Checklist

- [ ] Application starts successfully
- [ ] Can navigate to bug creation form
- [ ] Form accepts all test data
- [ ] Bug is created in database
- [ ] Console shows webhook attempt
- [ ] Network tab shows webhook request
- [ ] Request includes authentication header
- [ ] Payload structure is correct
- [ ] Response is received (success or error)
- [ ] Bug appears in bug list
- [ ] Can view bug details

**Test Status**: ⏳ Ready to Test

**Last Updated**: 2025-01-24