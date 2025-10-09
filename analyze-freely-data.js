// Analyze the structure of Freely staging data
// Run with: node analyze-freely-data.js

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const FREELY_URL = 'https://baikdpzqvfkvuxirysop.supabase.co';
const FREELY_SERVICE_KEY = process.env.REACT_APP_FREELY_SERVICE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJhaWtkcHpxdmZrdnV4aXJ5c29wIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1OTc3Nzc1NSwiZXhwIjoyMDc1MzUzNzU1fQ.oWVJFHymlqwnWo-VnqAwr1IgKkV07a2811fXy-aQWD8';
const BUGTRACKER_URL = process.env.REACT_APP_SUPABASE_URL;
const BUGTRACKER_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;

const freelyClient = createClient(FREELY_URL, FREELY_SERVICE_KEY);
const bugTrackerClient = createClient(BUGTRACKER_URL, BUGTRACKER_KEY);

async function analyze() {
  try {
    console.log('🔍 Analyzing Freely staging data structure...\n');
    
    // Fetch a sample bug report to see all fields
    const { data: sampleReport, error: sampleError } = await freelyClient
      .from('bug_reports')
      .select('*')
      .limit(1)
      .single();
    
    if (!sampleError && sampleReport) {
      console.log('📋 Sample Bug Report Structure:');
      console.log('Fields available:');
      Object.keys(sampleReport).forEach(key => {
        const value = sampleReport[key];
        const preview = value ? 
          (typeof value === 'string' && value.length > 50 ? 
            value.substring(0, 50) + '...' : 
            JSON.stringify(value).substring(0, 50)) : 
          'null';
        console.log(`  - ${key}: ${preview}`);
      });
      console.log('');
    }
    
    // Check bug_actions table structure
    const { data: sampleAction, error: actionError } = await freelyClient
      .from('bug_actions')
      .select('*')
      .limit(1)
      .single();
    
    if (!actionError && sampleAction) {
      console.log('⚡ Sample Bug Action Structure:');
      Object.keys(sampleAction).forEach(key => {
        const value = sampleAction[key];
        const preview = value ? 
          (typeof value === 'string' && value.length > 50 ? 
            value.substring(0, 50) + '...' : 
            JSON.stringify(value).substring(0, 50)) : 
          'null';
        console.log(`  - ${key}: ${preview}`);
      });
      console.log('');
    }
    
    // Now fetch all bug reports to analyze patterns
    const { data: allReports, error: reportsError } = await freelyClient
      .from('bug_reports')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!reportsError && allReports) {
      console.log(`📊 Analysis of ${allReports.length} bug reports:\n`);
      
      // Check which reports have bug_id
      const withBugId = allReports.filter(r => r.bug_id);
      const withoutBugId = allReports.filter(r => !r.bug_id);
      
      console.log(`Reports with bug_id: ${withBugId.length}`);
      console.log(`Reports without bug_id: ${withoutBugId.length}\n`);
      
      if (withBugId.length > 0) {
        console.log('📌 Reports WITH bug_id:');
        withBugId.forEach(r => {
          console.log(`  - Bug ID: ${r.bug_id}, Title: ${r.title || 'N/A'}, Status: ${r.status}`);
        });
        console.log('');
      }
      
      // Check if any reports might be from BugTracker by looking at metadata
      console.log('🔎 Looking for potential BugTracker origins...');
      const potentialMatches = allReports.filter(r => 
        r.metadata && (
          r.metadata.source === 'bugtracker' || 
          r.metadata.bug_id ||
          r.metadata.bugtracker_id
        )
      );
      
      if (potentialMatches.length > 0) {
        console.log(`Found ${potentialMatches.length} reports with potential BugTracker metadata:`);
        potentialMatches.forEach(r => {
          console.log(`  - Title: ${r.title}, Metadata: ${JSON.stringify(r.metadata)}`);
        });
      } else {
        console.log('No reports found with BugTracker metadata.');
      }
      console.log('');
      
      // Now check BugTracker for any bugs that might have been sent to Freely
      console.log('🔄 Checking BugTracker for bugs that might need syncing...\n');
      
      const { data: bugTrackerBugs, error: btError } = await bugTrackerClient
        .from('bugs')
        .select('id, title, status, created_at')
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (!btError && bugTrackerBugs) {
        console.log(`📋 Recent bugs in BugTracker (top 10):`);
        bugTrackerBugs.forEach(bug => {
          console.log(`  Bug #${bug.id}: ${bug.title} (Status: ${bug.status})`);
          
          // Check if this bug exists in Freely by title match
          const freelyMatch = allReports.find(r => 
            r.title && r.title.toLowerCase().includes(bug.title.toLowerCase())
          );
          
          if (freelyMatch) {
            console.log(`    → Potential match in Freely: "${freelyMatch.title}" (Status: ${freelyMatch.status})`);
          }
        });
      }
    }
    
  } catch (error) {
    console.error('❌ Analysis failed:', error);
    console.error('Stack:', error.stack);
  }
}

analyze();