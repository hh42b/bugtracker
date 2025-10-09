import { supabase, TABLES, BUG_STATUS } from '../config/supabase'
import { createClient } from '@supabase/supabase-js'

// Freely-Staging Supabase client with service role key for full access
const FREELY_SUPABASE_URL = 'https://baikdpzqvfkvuxirysop.supabase.co'
const FREELY_SERVICE_KEY = process.env.REACT_APP_FREELY_SERVICE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJhaWtkcHpxdmZrdnV4aXJ5c29wIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1OTc3Nzc1NSwiZXhwIjoyMDc1MzUzNzU1fQ.oWVJFHymlqwnWo-VnqAwr1IgKkV07a2811fXy-aQWD8'

// Create a Freely client with service role key for full access
const freelyServiceClient = createClient(FREELY_SUPABASE_URL, FREELY_SERVICE_KEY)

// Map Freely status to BugTracker status
const mapFreelyStatusToBugTracker = (freelyStatus) => {
  const statusMapping = {
    'open': BUG_STATUS.OPEN,
    'pending': BUG_STATUS.OPEN,
    'in_progress': BUG_STATUS.IN_PROGRESS,
    'analyzing': BUG_STATUS.IN_PROGRESS,
    'fixing': BUG_STATUS.IN_PROGRESS,
    'resolved': BUG_STATUS.RESOLVED,
    'fixed': BUG_STATUS.RESOLVED,
    'completed': BUG_STATUS.RESOLVED,
    'closed': BUG_STATUS.CLOSED,
    'rejected': BUG_STATUS.CLOSED,
    'duplicate': BUG_STATUS.CLOSED,
    'reopened': BUG_STATUS.REOPENED,
    'failed': BUG_STATUS.REOPENED
  }
  
  return statusMapping[freelyStatus?.toLowerCase()] || BUG_STATUS.OPEN
}

// Fetch bug updates from Freely staging
export async function fetchFreelyBugUpdates() {
  try {
    console.log('🔄 Fetching bug updates from Freely staging...')
    
    // Query bug_reports table for all bugs from this tracker
    const { data: bugReports, error: reportsError } = await freelyServiceClient
      .from('bug_reports')
      .select(`
        *,
        bug_actions (
          id,
          action_type,
          status,
          description,
          created_at,
          completed_at,
          error_message
        )
      `)
      .order('created_at', { ascending: false })
    
    if (reportsError) {
      console.error('❌ Error fetching bug reports:', reportsError)
      throw reportsError
    }
    
    console.log(`✅ Found ${bugReports?.length || 0} bug reports in Freely staging`)
    
    // Also fetch any standalone bug actions that might have status updates
    const { data: allActions, error: actionsError } = await freelyServiceClient
      .from('bug_actions')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (actionsError) {
      console.error('⚠️ Warning: Could not fetch bug actions:', actionsError)
    }
    
    return {
      bugReports: bugReports || [],
      bugActions: allActions || []
    }
  } catch (error) {
    console.error('❌ Error fetching Freely updates:', error)
    throw error
  }
}

// Sync bug statuses from Freely to BugTracker
export async function syncBugStatuses() {
  try {
    console.log('🔄 Starting bug status sync...')
    
    // Fetch updates from Freely
    const { bugReports, bugActions } = await fetchFreelyBugUpdates()
    
    const updates = []
    const errors = []
    
    // Process each bug report
    for (const report of bugReports) {
      try {
        // Extract bug_id from the report (stored in external_bug_id field in Freely)
        const bugId = report.external_bug_id || report.bug_id
        
        if (!bugId) {
          console.log(`⚠️ Skipping report ${report.id} - no bug_id found`)
          continue
        }
        
        // Determine the current status from Freely
        let freelyStatus = report.status || 'open'
        
        // Check if there are any bug actions that might override the status
        if (report.bug_actions && report.bug_actions.length > 0) {
          // Get the most recent action
          const latestAction = report.bug_actions
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]
          
          if (latestAction.status) {
            freelyStatus = latestAction.status
          } else if (latestAction.action_type === 'fix_applied' && latestAction.completed_at) {
            freelyStatus = 'resolved'
          } else if (latestAction.error_message) {
            freelyStatus = 'failed'
          }
        }
        
        // Map to BugTracker status
        const bugTrackerStatus = mapFreelyStatusToBugTracker(freelyStatus)
        
        // Fetch the current bug from BugTracker
        const { data: currentBug, error: fetchError } = await supabase
          .from(TABLES.BUGS)
          .select('id, status, title')
          .eq('id', bugId)
          .single()
        
        if (fetchError) {
          console.log(`⚠️ Bug ${bugId} not found in BugTracker`)
          continue
        }
        
        // Only update if status has changed
        if (currentBug.status !== bugTrackerStatus) {
          console.log(`📝 Updating bug ${bugId} status: ${currentBug.status} → ${bugTrackerStatus}`)
          
          const { error: updateError } = await supabase
            .from(TABLES.BUGS)
            .update({ 
              status: bugTrackerStatus,
              updated_at: new Date().toISOString()
            })
            .eq('id', bugId)
          
          if (updateError) {
            errors.push({ bugId, error: updateError.message })
            console.error(`❌ Failed to update bug ${bugId}:`, updateError)
          } else {
            updates.push({
              bugId,
              title: currentBug.title,
              oldStatus: currentBug.status,
              newStatus: bugTrackerStatus,
              freelyStatus: freelyStatus
            })
            
            // Log the change in bug history
            await supabase
              .from(TABLES.BUG_HISTORY)
              .insert({
                bug_id: bugId,
                field_name: 'status',
                old_value: currentBug.status,
                new_value: bugTrackerStatus,
                changed_by: null, // System update
                change_reason: `Synced from Freely AI (${freelyStatus})`
              })
          }
        }
      } catch (error) {
        console.error(`❌ Error processing bug report ${report.id}:`, error)
        errors.push({ reportId: report.id, error: error.message })
      }
    }
    
    // Also check standalone bug actions for any additional updates
    const processedBugIds = new Set(bugReports.map(r => r.external_bug_id || r.bug_id).filter(Boolean))
    
    for (const action of bugActions) {
      // Bug actions reference bug_report_id, not bug_id directly
      // We need to find the corresponding bug report first
      if (action.bug_report_id && !processedBugIds.has(action.bug_report_id)) {
        try {
          // Find the bug report for this action
          const bugReport = bugReports.find(r => r.id === action.bug_report_id)
          if (!bugReport || !bugReport.external_bug_id) {
            continue
          }
          
          const bugId = bugReport.external_bug_id
          let freelyStatus = action.status || 'in_progress'
          
          if (action.action_type === 'fix_applied' && action.completed_at) {
            freelyStatus = 'resolved'
          } else if (action.error_message) {
            freelyStatus = 'failed'
          }
          
          const bugTrackerStatus = mapFreelyStatusToBugTracker(freelyStatus)
          
          // Update the bug in BugTracker
          const { data: currentBug, error: fetchError } = await supabase
            .from(TABLES.BUGS)
            .select('id, status, title')
            .eq('id', bugId)
            .single()
          
          if (!fetchError && currentBug.status !== bugTrackerStatus) {
            console.log(`📝 Updating bug ${bugId} from action: ${currentBug.status} → ${bugTrackerStatus}`)
            
            const { error: updateError } = await supabase
              .from(TABLES.BUGS)
              .update({ 
                status: bugTrackerStatus,
                updated_at: new Date().toISOString()
              })
              .eq('id', bugId)
            
            if (!updateError) {
              updates.push({
                bugId,
                title: currentBug.title,
                oldStatus: currentBug.status,
                newStatus: bugTrackerStatus,
                freelyStatus: freelyStatus,
                source: 'action'
              })
            }
          }
        } catch (error) {
          console.error(`❌ Error processing action ${action.id}:`, error)
        }
      }
    }
    
    // Summary
    console.log('✅ Sync completed!')
    console.log(`📊 Updated ${updates.length} bugs`)
    if (errors.length > 0) {
      console.log(`⚠️ ${errors.length} errors occurred during sync`)
    }
    
    return {
      success: true,
      updates,
      errors,
      summary: {
        totalProcessed: bugReports.length + bugActions.length,
        totalUpdated: updates.length,
        totalErrors: errors.length
      }
    }
  } catch (error) {
    console.error('❌ Sync failed:', error)
    return {
      success: false,
      error: error.message,
      updates: [],
      errors: []
    }
  }
}

// Get detailed status for a specific bug
export async function getBugStatusFromFreely(bugId) {
  try {
    // Query bug reports for this specific bug (using external_bug_id)
    const { data: bugReport, error } = await freelyServiceClient
      .from('bug_reports')
      .select(`
        *,
        bug_actions (*)
      `)
      .eq('external_bug_id', bugId.toString())
      .single()
    
    if (error) {
      console.log(`No Freely report found for bug ${bugId}`)
      return null
    }
    
    // Determine current status
    let status = bugReport.status || 'open'
    let details = {
      reportId: bugReport.id,
      status: status,
      createdAt: bugReport.created_at,
      lastUpdated: bugReport.updated_at,
      actions: []
    }
    
    // Add action details
    if (bugReport.bug_actions && bugReport.bug_actions.length > 0) {
      details.actions = bugReport.bug_actions.map(action => ({
        type: action.action_type,
        status: action.status,
        description: action.description,
        createdAt: action.created_at,
        completedAt: action.completed_at,
        error: action.error_message
      }))
      
      // Get latest action status
      const latestAction = bugReport.bug_actions
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]
      
      if (latestAction.status) {
        details.status = latestAction.status
      }
    }
    
    return details
  } catch (error) {
    console.error(`Error fetching Freely status for bug ${bugId}:`, error)
    return null
  }
}