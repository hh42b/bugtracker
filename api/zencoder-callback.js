const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(supabaseUrl, supabaseServiceKey)

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { issue_id, status, message, pr_url, commit_hash } = req.body

  if (!issue_id || !status) {
    return res.status(400).json({ error: 'issue_id and status required' })
  }

  try {
    // Update bug with Zencoder status
    const updateData = {
      zencoder_status: status,
      zencoder_last_update: new Date().toISOString()
    }

    if (pr_url) updateData.zencoder_pr_url = pr_url
    if (commit_hash) updateData.zencoder_commit_hash = commit_hash

    // Update bug status based on Zencoder status
    if (status === 'completed') {
      updateData.status = 'resolved'
    } else if (status === 'failed') {
      updateData.status = 'open' // Reopen for manual fix
    } else if (status === 'in_progress') {
      updateData.status = 'in_progress'
    }

    const { error: updateError } = await supabase
      .from('bugs')
      .update(updateData)
      .eq('id', issue_id)

    if (updateError) throw updateError

    // Add comment with Zencoder update
    if (message) {
      const { error: commentError } = await supabase
        .from('comments')
        .insert([{
          bug_id: issue_id,
          content: `🤖 Zencoder Agent: ${message}`,
          user_id: null // System message
        }])

      if (commentError) {
        console.error('Error adding comment:', commentError)
        // Don't fail the whole request for comment error
      }
    }

    res.status(200).json({ success: true })
  } catch (error) {
    console.error('Error handling Zencoder callback:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}