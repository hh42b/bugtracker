const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const zencoderWebhookUrl = process.env.ZENCODER_WEBHOOK_URL

const supabase = createClient(supabaseUrl, supabaseServiceKey)

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { bugId } = req.body

  if (!bugId) {
    return res.status(400).json({ error: 'bugId required' })
  }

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

    // Construct payload as per Zencoder spec
    const payload = {
      issue_id: bug.id,
      repository_url: bug.projects.repo_url,
      bug_details: {
        title: bug.title,
        description: bug.description,
        steps_to_reproduce: bug.steps_to_reproduce,
        expected_behavior: bug.expected_behavior,
        actual_behavior: bug.actual_behavior
      },
      error_details: {
        stack_trace: bug.environment_info || '',
        file_path: bug.file_path || '',
        browser_info: bug.browser_info || ''
      },
      target_branch: 'main' // Can be configured per project later
    }

    // Send POST to Zencoder
    const response = await fetch(zencoderWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    if (!response.ok) {
      throw new Error(`Zencoder webhook failed: ${response.status}`)
    }

    res.status(200).json({ success: true })
  } catch (error) {
    console.error('Error triggering Zencoder:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}