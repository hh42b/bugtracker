const WEBHOOK_URL = 'https://baikdpzqvfkvuxirysop.supabase.co/functions/v1/bug-tracker-webhook';
const API_KEY = 'btk_live_xK9mN3pQ7rL2vF8jH6bT4yG5wC1aZ0dS';

const mapSeverity = (severity) => {
  const mapping = {
    'critical': 'critical',
    'major': 'high',
    'minor': 'medium',
    'trivial': 'low'
  };
  return mapping[severity] || 'medium';
};

export async function sendBugToFreely(bug) {
  try {
    const affected_files = [];
    if (bug.file_path && bug.file_path.trim()) {
      const paths = bug.file_path.split(/[,\n]/).map(p => p.trim()).filter(Boolean);
      affected_files.push(...paths);
    }

    const payload = {
      external_bug_id: bug.id.toString(),  // Changed from bug_id to external_bug_id
      title: bug.title,
      description: bug.description,
      severity: mapSeverity(bug.severity),
      status: bug.status || 'open',
      affected_files: affected_files,
      steps_to_reproduce: bug.steps_to_reproduce || '',
      expected_behavior: bug.expected_behavior || '',
      actual_behavior: bug.actual_behavior || '',
      stack_trace: bug.environment_info || '',
      reporter_name: bug.reporter?.full_name || 'Unknown',
      reporter_email: bug.reporter?.email || '',
      reported_at: bug.created_at || new Date().toISOString(),
      browser_info: bug.browser_info || ''
    };

    console.log('📤 Sending bug to Freely AI:', payload);

    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (response.ok) {
      console.log('✅ Bug sent to Freely AI:', result);
      return { success: true, bug_report_id: result.bug_report_id, data: result };
    } else {
      console.error('❌ Freely webhook error:', result);
      return { success: false, error: result.message };
    }
  } catch (error) {
    console.error('❌ Error sending to Freely:', error);
    return { success: false, error: error.message };
  }
}