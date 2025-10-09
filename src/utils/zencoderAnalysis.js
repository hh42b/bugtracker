import { freelyClient, FREELY_TABLES } from '../config/freelyClient'

/**
 * Fetch Zencoder analysis data for a specific bug
 * @param {string|number} externalBugId - The bug ID from BugTracker
 * @returns {Promise<Object|null>} Analysis data or null if not found/analyzed
 */
export async function getZencoderAnalysis(externalBugId) {
  try {
    const { data, error } = await freelyClient
      .from(FREELY_TABLES.BUG_REPORTS)
      .select('id, external_bug_id, metadata, status, created_at, updated_at')
      .eq('external_bug_id', String(externalBugId))
      .maybeSingle()

    if (error) {
      console.error('Error fetching Zencoder analysis:', error)
      return null
    }

    if (!data) {
      return null
    }

    // Extract Zencoder analysis from metadata
    const metadata = data.metadata || {}
    
    return {
      bugReportId: data.id,
      externalBugId: data.external_bug_id,
      status: data.status,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      analysis: metadata.zencoder_analyzed_at ? {
        analyzedAt: metadata.zencoder_analyzed_at,
        confidence: metadata.zencoder_confidence,
        category: metadata.zencoder_category,
        requiresReview: metadata.zencoder_requires_review,
        rootCauses: metadata.zencoder_root_causes || [],
        recommendations: metadata.zencoder_recommendations || {},
        testingStrategy: metadata.zencoder_testing_strategy || [],
        prompt: metadata.zencoder_prompt
      } : null
    }
  } catch (error) {
    console.error('Unexpected error fetching Zencoder analysis:', error)
    return null
  }
}

/**
 * Fetch action logs for a bug from Freely-Staging
 * @param {string} bugReportId - The bug_reports.id from Freely-Staging
 * @returns {Promise<Array>} Array of action logs
 */
export async function getZencoderActions(bugReportId) {
  try {
    const { data, error } = await freelyClient
      .from(FREELY_TABLES.BUG_ACTIONS)
      .select('*')
      .eq('bug_report_id', bugReportId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching Zencoder actions:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Unexpected error fetching Zencoder actions:', error)
    return []
  }
}

/**
 * Format confidence percentage
 * @param {number} confidence - Confidence value (0.0 - 1.0)
 * @returns {string} Formatted percentage
 */
export function formatConfidence(confidence) {
  if (typeof confidence !== 'number') return 'N/A'
  return `${(confidence * 100).toFixed(0)}%`
}

/**
 * Get confidence color class based on value
 * @param {number} confidence - Confidence value (0.0 - 1.0)
 * @returns {string} Color indicator
 */
export function getConfidenceColor(confidence) {
  if (confidence >= 0.8) return 'high'
  if (confidence >= 0.5) return 'medium'
  return 'low'
}