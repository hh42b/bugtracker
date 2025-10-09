// Test script for syncing bug statuses from Freely staging
// Run with: node test-sync-bug-status.js

import('dotenv/config');

// We'll use dynamic imports since this is a module
async function runSync() {
  try {
    console.log('🚀 Starting bug status sync test...\n');
    console.log('Configuration:');
    console.log('- BugTracker URL:', process.env.REACT_APP_SUPABASE_URL);
    console.log('- Freely Staging URL: https://baikdpzqvfkvuxirysop.supabase.co');
    console.log('- Using Freely service token: sbp_...7c9df8030d867\n');
    
    // Dynamic import to handle ES modules
    const { syncBugStatuses, fetchFreelyBugUpdates } = await import('./src/utils/syncBugStatus.js');
    
    console.log('📊 Fetching data from Freely staging...\n');
    
    // First, let's see what data is available
    const updates = await fetchFreelyBugUpdates();
    
    console.log('Found in Freely staging:');
    console.log(`- ${updates.bugReports.length} bug reports`);
    console.log(`- ${updates.bugActions.length} bug actions\n`);
    
    if (updates.bugReports.length > 0) {
      console.log('📋 Bug Reports Summary:');
      updates.bugReports.slice(0, 5).forEach(report => {
        console.log(`  Bug ID: ${report.bug_id || 'N/A'}, Status: ${report.status}, Title: ${report.title}`);
        if (report.bug_actions && report.bug_actions.length > 0) {
          console.log(`    → ${report.bug_actions.length} actions found`);
        }
      });
      console.log('');
    }
    
    // Now run the actual sync
    console.log('🔄 Running sync...\n');
    const syncResult = await syncBugStatuses();
    
    if (syncResult.success) {
      console.log('✅ Sync completed successfully!\n');
      
      if (syncResult.updates.length > 0) {
        console.log('📝 Updated bugs:');
        syncResult.updates.forEach(update => {
          console.log(`  Bug #${update.bugId}: ${update.title}`);
          console.log(`    Status: ${update.oldStatus} → ${update.newStatus}`);
          console.log(`    Freely status: ${update.freelyStatus}`);
          console.log('');
        });
      } else {
        console.log('ℹ️ No bugs needed status updates.');
      }
      
      if (syncResult.errors.length > 0) {
        console.log('\n⚠️ Errors encountered:');
        syncResult.errors.forEach(err => {
          console.log(`  - ${err.bugId || err.reportId}: ${err.error}`);
        });
      }
      
      console.log('\n📊 Summary:');
      console.log(`  - Total processed: ${syncResult.summary.totalProcessed}`);
      console.log(`  - Bugs updated: ${syncResult.summary.totalUpdated}`);
      console.log(`  - Errors: ${syncResult.summary.totalErrors}`);
    } else {
      console.error('❌ Sync failed:', syncResult.error);
    }
  } catch (error) {
    console.error('❌ Test failed:', error);
    console.error('\nStack trace:', error.stack);
  }
}

// Run the test
runSync();