const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const zencoderWebhookUrl = process.env.ZENCODER_WEBHOOK_URL
const zencoderApiKey = process.env.ZENCODER_API_KEY

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { bugId } = req.body

  if (!bugId) {
    return res.status(400).json({ error: 'bugId required' })
  }

  // Validate environment variables
  if (!supabaseUrl || !supabaseServiceKey || !zencoderWebhookUrl || !zencoderApiKey) {
    return res.status(500).json({ 
      error: 'Server configuration error: Missing required environment variables (SUPABASE_SERVICE_ROLE_KEY, ZENCODER_WEBHOOK_URL, or ZENCODER_API_KEY)' 
    })
  }

  if (supabaseServiceKey.includes('your_service_role_key_here') || zencoderWebhookUrl.includes('your-main-app.com')) {
    return res.status(500).json({ 
      error: 'Server configuration error: Environment variables not configured. Please set SUPABASE_SERVICE_ROLE_KEY, ZENCODER_WEBHOOK_URL, and ZENCODER_API_KEY' 
    })
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  try {
    // Fetch bug with project
    const { data: bug, error } = await supabase
      .from('bugs')
      .select(`
        *,
        projects (
          name,
          repo_url
        )
      `)
      .eq('id', bugId)
      .single()

    if (error) throw error

    if (!bug.projects?.repo_url) {
      return res.status(400).json({ error: 'Project has no repository URL configured' })
    }

    // Construct payload as per Freely webhook spec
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
    }

    // Send POST to Zencoder webhook with correct authentication
    const response = await fetch(zencoderWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': zencoderApiKey
      },
      body: JSON.stringify(payload)
    })

    if (!response.ok) {
      throw new Error(`Zencoder webhook failed: ${response.status}`)
    }

    res.status(200).json({ success: true })
  } catch (error) {
    console.error('Error triggering Zencoder:', error)
    const errorMessage = error.message || 'Internal server error'
    res.status(500).json({ error: errorMessage })
  }
}