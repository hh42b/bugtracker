# TASK: Display Zencoder Analysis in Bug Tracker UI

## 🎯 Objective
Add Zencoder AI analysis display to the bug list and bug detail views in the Bug Tracker app.

---

## 📊 What Data is Available

When bugs are created in Bug Tracker, they're automatically sent to **Freely-Staging** where Zencoder analyzes them. The analysis results are stored in Freely-Staging's database and need to be fetched and displayed back in Bug Tracker UI.

### Data Location: Freely-Staging Supabase
- **URL**: `https://baikdpzqvfkvuxirysop.supabase.co`
- **Table**: `bug_reports` (contains analysis in `metadata` field)
- **Table**: `bug_actions` (contains logged actions timeline)

---

## 🔑 Data Structure

### Bug Analysis (in `bug_reports.metadata`)
```json
{
  "zencoder_analyzed_at": "2025-10-08T22:02:59.290Z",
  "zencoder_confidence": 0.85,                    // 0.0-1.0 (85% confidence)
  "zencoder_category": "authentication",           // Bug category
  "zencoder_requires_review": false,              // Needs human review?
  "zencoder_root_causes": [                       // Array of root causes
    "User authentication token expired",
    "Session management logic issue"
  ],
  "zencoder_recommendations": {
    "immediate_actions": ["Check auth token logic"],
    "files_to_check": ["src/auth/AuthProvider.tsx"],
    "prevention_steps": ["Add comprehensive auth tests"]
  },
  "zencoder_testing_strategy": [                  // Testing recommendations
    "Test login with expired token",
    "Test session refresh"
  ],
  "zencoder_prompt": "Full prompt used by Zencoder..."
}
```

### Bug Actions (in `bug_actions` table)
```json
{
  "id": "uuid",
  "bug_report_id": "uuid",                        // Links to bug_reports.id
  "action_type": "analyzed",
  "description": "Zencoder analysis completed",
  "status": "completed",
  "metadata": { "confidence": 0.85, "category": "authentication" },
  "completed_at": "2025-10-08T22:02:59.681Z",
  "created_at": "2025-10-08T22:02:59.681Z"
}
```

---

## 🎨 UI Requirements

### 1. Bug List View
**Add to each bug item:**
- ✅ Analysis status badge ("Analyzed 85%" or "⏳ Pending Analysis")
- 📂 Category badge (authentication, UI, API, etc.)
- ⚠️ Review warning icon (if `requires_review: true`)

### 2. Bug Detail View
**Add new "Zencoder Analysis" section showing:**
- 📊 Confidence meter (visual progress bar)
- 📂 Bug category
- 🔍 Root causes (list)
- 💡 Recommendations:
  - Immediate actions
  - Files to check (with code formatting)
  - Prevention steps
- 🧪 Testing strategy (list)
- 📋 Actions timeline (from `bug_actions` table)
- 🔎 Expandable full Zencoder prompt (details/summary)
- 🕐 "Analyzed at" timestamp

---

## 🔌 API Integration Code

### Fetch Analysis Data
```javascript
import { createClient } from '@supabase/supabase-js';

// Initialize Freely-Staging client
const freelyClient = createClient(
  'https://baikdpzqvfkvuxirysop.supabase.co',
  'YOUR_FREELY_ANON_KEY'  // Request from Freely-Staging team
);

// Get analysis for a bug
async function getZencoderAnalysis(externalBugId) {
  const { data, error } = await freelyClient
    .from('bug_reports')
    .select('id, external_bug_id, metadata, status')
    .eq('external_bug_id', externalBugId)
    .single();
  
  if (error || !data) return null;
  
  return {
    bugId: data.id,
    analysis: data.metadata.zencoder_analyzed_at ? {
      analyzedAt: data.metadata.zencoder_analyzed_at,
      confidence: data.metadata.zencoder_confidence,
      category: data.metadata.zencoder_category,
      requiresReview: data.metadata.zencoder_requires_review,
      rootCauses: data.metadata.zencoder_root_causes || [],
      recommendations: data.metadata.zencoder_recommendations || {},
      testingStrategy: data.metadata.zencoder_testing_strategy || [],
      prompt: data.metadata.zencoder_prompt
    } : null
  };
}

// Get actions logged for a bug
async function getZencoderActions(bugReportId) {
  const { data } = await freelyClient
    .from('bug_actions')
    .select('*')
    .eq('bug_report_id', bugReportId)
    .order('created_at', { ascending: false });
  
  return data || [];
}
```

---

## 📱 React Component Example

```jsx
function ZencoderAnalysisCard({ externalBugId }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    getZencoderAnalysis(externalBugId).then(data => {
      setAnalysis(data?.analysis);
      setLoading(false);
    });
  }, [externalBugId]);
  
  if (loading) return <div>Loading analysis...</div>;
  
  if (!analysis) {
    return (
      <div className="alert alert-info">
        ⏳ Zencoder analysis pending (usually 2-5 minutes)
      </div>
    );
  }
  
  return (
    <div className="zencoder-card">
      <h3>🤖 Zencoder AI Analysis</h3>
      
      {/* Confidence */}
      <div className="confidence">
        <label>Confidence:</label>
        <div className="progress-bar" style={{ width: `${analysis.confidence * 100}%` }}>
          {(analysis.confidence * 100).toFixed(0)}%
        </div>
      </div>
      
      {/* Category */}
      <div className="category">
        <span className="badge">{analysis.category}</span>
      </div>
      
      {/* Root Causes */}
      <div className="section">
        <h4>🔍 Root Causes</h4>
        <ul>
          {analysis.rootCauses.map((cause, i) => (
            <li key={i}>{cause}</li>
          ))}
        </ul>
      </div>
      
      {/* Recommendations */}
      <div className="section">
        <h4>💡 Recommendations</h4>
        <h5>Immediate Actions:</h5>
        <ul>
          {analysis.recommendations.immediate_actions?.map((action, i) => (
            <li key={i}>{action}</li>
          ))}
        </ul>
        <h5>Files to Check:</h5>
        <ul>
          {analysis.recommendations.files_to_check?.map((file, i) => (
            <li key={i}><code>{file}</code></li>
          ))}
        </ul>
      </div>
      
      {/* Testing Strategy */}
      <div className="section">
        <h4>🧪 Testing Strategy</h4>
        <ul>
          {analysis.testingStrategy.map((test, i) => (
            <li key={i}>{test}</li>
          ))}
        </ul>
      </div>
      
      <small>Analyzed: {new Date(analysis.analyzedAt).toLocaleString()}</small>
    </div>
  );
}
```

---

## 🎨 CSS Suggestions

```css
.zencoder-card {
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  margin: 20px 0;
}

.zencoder-card .progress-bar {
  background: linear-gradient(90deg, #10b981, #3b82f6, #f59e0b);
  height: 24px;
  border-radius: 4px;
  line-height: 24px;
  text-align: center;
  color: white;
  font-weight: bold;
}

.zencoder-card .section {
  margin: 15px 0;
  padding: 15px;
  background: white;
  border-left: 4px solid #17a2b8;
  border-radius: 4px;
}

.zencoder-card code {
  background: #e9ecef;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: monospace;
}
```

---

## ✅ Implementation Steps

1. **Get Credentials**
   - Request Freely-Staging Supabase `anon_key` from team
   - Install `@supabase/supabase-js` if not already installed

2. **Create API Service**
   - Add `getZencoderAnalysis()` function
   - Add `getZencoderActions()` function
   - Test with existing bug: `LIVE-TEST-1759959126756`

3. **Build UI Components**
   - Create `ZencoderStatusBadge` for bug list
   - Create `ZencoderAnalysisCard` for bug detail
   - Add to existing bug views

4. **Style Components**
   - Match your app's theme
   - Add responsive design
   - Include loading/error states

5. **Test & Deploy**
   - Test with analyzed bugs
   - Verify all fields display correctly
   - Deploy to production

---

## 🧪 Test Data

**Test with these bugs** (already analyzed):
- `LIVE-TEST-1759959126756` (85% confidence, authentication)
- `E2E-TEST-1759954251016` (UI issue, high severity)
- `SUGGESTED-FIX-1759937402077` (type error)
- `CRITICAL-1759937400946` (critical severity)

---

## 📞 Need Help?

**Credentials Request**: Contact Freely-Staging team for:
- Supabase URL (already known)
- Anon Key (for read access)
- Any custom API endpoint requests

**Full Documentation**: See `BUG_TRACKER_ZENCODER_DISPLAY_GUIDE.md` for:
- Complete API examples
- Advanced UI components
- REST API alternatives
- Security guidelines

---

## 🎯 Expected Outcome

After implementation, Bug Tracker users should see:

✅ **Bug List**: Quick glance at analysis status  
✅ **Bug Detail**: Full Zencoder analysis with recommendations  
✅ **Real-time**: Analysis appears within 2-5 minutes of bug creation  
✅ **Professional**: Clean, intuitive UI matching your theme  

**Current System Status**: ✅ 100% operational, all bugs being analyzed automatically