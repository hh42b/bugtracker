// Simple test script for syncing bug statuses from Freely staging
// Run with: node test-sync-bug-status-simple.js

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

// Configuration
const BUGTRACKER_URL = process.env.REACT_APP_SUPABASE_URL;
const BUGTRACKER_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;
const FREELY_URL = 'https://baikdpzqvfkvuxirysop.supabase.co';
const FREELY_SERVICE_KEY = process.env.REACT_APP_FREELY_SERVICE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJhaWtkcHpxdmZrdnV4aXJ5c29wIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1OTc3Nzc1NSwiZXhwIjoyMDc1MzUzNzU1fQ.oWVJFHymlqwnWo-VnqAwr1IgKkV07a2811fXy-aQWD8';

// Create clients
const bugTrackerClient = createClient(BUGTRACKER_URL, BUGTRACKER_KEY);
const freelyClient = createClient(FREELY_URL, FREELY_SERVICE_KEY);

// Bug status mapping
const BUG_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
  REOPENED: 'reopened'
};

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
  };
  
  return statusMapping[freelyStatus?.toLowerCase()] || BUG_STATUS.OPEN;
};

async function runSync() {
  try {
    console.log('🚀 Starting bug status sync...\n');
    console.log('Configuration:');
    console.log('- BugTracker URL:', BUGTRACKER_URL);
    console.log('- Freely Staging URL:', FREELY_URL);
    console.log('- Using Freely service token:', FREELY_SERVICE_KEY.substring(0, 20) + '...\n');
    
    // Step 1: Fetch bug reports from Freely staging
    console.log('📊 Fetching data from Freely staging...\n');
    
    const { data: bugReports, error: reportsError } = await freelyClient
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
      .order('created_at', { ascending: false });
    
    if (reportsError) {
      console.error('❌ Error fetching bug reports:', reportsError);
      return;
    }
    
    console.log(`✅ Found ${bugReports?.length || 0} bug reports in Freely staging\n`);
    
    if (bugReports && bugReports.length > 0) {
      console.log('📋 Bug Reports Summary:');
      bugReports.slice(0, 10).forEach(report => {
        console.log(`  External Bug ID: ${report.external_bug_id || 'N/A'}, Status: ${report.status}, Title: ${report.title || 'N/A'}`);
        if (report.bug_actions && report.bug_actions.length > 0) {
          console.log(`    → ${report.bug_actions.length} actions found`);
          const latestAction = report.bug_actions[0];
          console.log(`    → Latest action: ${latestAction.action_type} (${latestAction.status})`);
        }
      });
      console.log('');
    }
    
    // Step 2: Process each bug report and update BugTracker
    console.log('🔄 Syncing bug statuses...\n');
    
    let updatedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    
    for (const report of bugReports || []) {
      try {
        // Use external_bug_id field (this is where BugTracker IDs are stored in Freely)
        const bugId = report.external_bug_id || report.bug_id;
        
        if (!bugId) {
          console.log(`⚠️ Skipping report ${report.id} - no external_bug_id found`);
          skippedCount++;
          continue;
        }
        
        // Determine the current status from Freely
        let freelyStatus = report.status || 'open';
        
        // Check if there are any bug actions that might override the status
        if (report.bug_actions && report.bug_actions.length > 0) {
          // Get the most recent action
          const latestAction = report.bug_actions
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
          
          if (latestAction.status) {
            freelyStatus = latestAction.status;
          } else if (latestAction.action_type === 'fix_applied' && latestAction.completed_at) {
            freelyStatus = 'resolved';
          } else if (latestAction.error_message) {
            freelyStatus = 'failed';
          }
        }
        
        // Map to BugTracker status
        const bugTrackerStatus = mapFreelyStatusToBugTracker(freelyStatus);
        
        // Fetch the current bug from BugTracker
        const { data: currentBug, error: fetchError } = await bugTrackerClient
          .from('bugs')
          .select('id, status, title')
          .eq('id', bugId)
          .single();
        
        if (fetchError) {
          console.log(`⚠️ Bug ${bugId} not found in BugTracker`);
          skippedCount++;
          continue;
        }
        
        // Only update if status has changed
        if (currentBug.status !== bugTrackerStatus) {
          console.log(`📝 Updating bug ${bugId}: ${currentBug.status} → ${bugTrackerStatus} (Freely: ${freelyStatus})`);
          
          const { error: updateError } = await bugTrackerClient
            .from('bugs')
            .update({ 
              status: bugTrackerStatus,
              updated_at: new Date().toISOString()
            })
            .eq('id', bugId);
          
          if (updateError) {
            console.error(`❌ Failed to update bug ${bugId}:`, updateError);
            errorCount++;
          } else {
            updatedCount++;
            
            // Log the change in bug history
            await bugTrackerClient
              .from('bug_history')
              .insert({
                bug_id: bugId,
                field_name: 'status',
                old_value: currentBug.status,
                new_value: bugTrackerStatus,
                change_reason: `Synced from Freely AI (${freelyStatus})`
              });
          }
        } else {
          console.log(`✓ Bug ${bugId} already up to date (${currentBug.status})`);
        }
      } catch (error) {
        console.error(`❌ Error processing bug report ${report.id}:`, error.message);
        errorCount++;
      }
    }
    
    // Summary
    console.log('\n✅ Sync completed!');
    console.log('📊 Summary:');
    console.log(`  - Total processed: ${bugReports?.length || 0}`);
    console.log(`  - Bugs updated: ${updatedCount}`);
    console.log(`  - Skipped: ${skippedCount}`);
    console.log(`  - Errors: ${errorCount}`);
    
  } catch (error) {
    console.error('❌ Sync failed:', error);
    console.error('Stack trace:', error.stack);
  }
}

// Run the sync
runSync();