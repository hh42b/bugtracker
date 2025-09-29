-- Bug Tracker Database Schema for Supabase
-- Run this in your Supabase SQL Editor

CREATE TYPE user_role AS ENUM ('admin', 'tracker');
CREATE TYPE bug_status AS ENUM ('open', 'in_progress', 'resolved', 'closed', 'reopened');
CREATE TYPE bug_priority AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE bug_severity AS ENUM ('minor', 'major', 'critical', 'blocker');
CREATE TYPE test_status AS ENUM ('draft', 'active', 'deprecated');
CREATE TYPE test_execution_status AS ENUM ('not_run', 'passed', 'failed', 'blocked', 'skipped');
CREATE TYPE test_run_status AS ENUM ('planned', 'in_progress', 'completed', 'cancelled');

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'tracker',
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects table
CREATE TABLE public.projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  repo_url TEXT,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bugs table
CREATE TABLE public.bugs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status bug_status NOT NULL DEFAULT 'open',
  priority bug_priority NOT NULL DEFAULT 'medium',
  severity bug_severity NOT NULL DEFAULT 'minor',
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  reporter_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  assignee_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  steps_to_reproduce TEXT,
  expected_behavior TEXT,
  actual_behavior TEXT,
  environment_info TEXT,
  browser_info TEXT,
  file_path TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comments table
CREATE TABLE public.comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bug_id UUID REFERENCES public.bugs(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Attachments table
CREATE TABLE public.attachments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bug_id UUID REFERENCES public.bugs(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bug history table (for tracking changes)
CREATE TABLE public.bug_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bug_id UUID REFERENCES public.bugs(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  field_name TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Test Cases table
CREATE TABLE public.test_cases (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  preconditions TEXT,
  test_steps TEXT NOT NULL,
  expected_result TEXT NOT NULL,
  priority bug_priority NOT NULL DEFAULT 'medium',
  status test_status NOT NULL DEFAULT 'draft',
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  feature_area TEXT,
  tags TEXT[],
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Test Runs table (for organizing test execution sessions)
CREATE TABLE public.test_runs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  status test_run_status NOT NULL DEFAULT 'planned',
  assigned_to UUID REFERENCES public.users(id) ON DELETE SET NULL,
  planned_start_date TIMESTAMP WITH TIME ZONE,
  planned_end_date TIMESTAMP WITH TIME ZONE,
  actual_start_date TIMESTAMP WITH TIME ZONE,
  actual_end_date TIMESTAMP WITH TIME ZONE,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Test Executions table (individual test case executions within a test run)
CREATE TABLE public.test_executions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  test_run_id UUID REFERENCES public.test_runs(id) ON DELETE CASCADE,
  test_case_id UUID REFERENCES public.test_cases(id) ON DELETE CASCADE,
  status test_execution_status NOT NULL DEFAULT 'not_run',
  executed_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  execution_notes TEXT,
  actual_result TEXT,
  execution_time INTEGER, -- in minutes
  executed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(test_run_id, test_case_id)
);

-- Test Case - Bug relationship table (for traceability)
CREATE TABLE public.test_case_bugs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  test_case_id UUID REFERENCES public.test_cases(id) ON DELETE CASCADE,
  bug_id UUID REFERENCES public.bugs(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL DEFAULT 'found_by', -- 'found_by', 'verifies_fix', 'blocks'
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(test_case_id, bug_id, relationship_type)
);

-- Create indexes for better performance
CREATE INDEX idx_bugs_project_id ON public.bugs(project_id);
CREATE INDEX idx_bugs_reporter_id ON public.bugs(reporter_id);
CREATE INDEX idx_bugs_assignee_id ON public.bugs(assignee_id);
CREATE INDEX idx_bugs_status ON public.bugs(status);
CREATE INDEX idx_bugs_priority ON public.bugs(priority);
CREATE INDEX idx_comments_bug_id ON public.comments(bug_id);
CREATE INDEX idx_attachments_bug_id ON public.attachments(bug_id);
CREATE INDEX idx_bug_history_bug_id ON public.bug_history(bug_id);
CREATE INDEX idx_test_cases_project_id ON public.test_cases(project_id);
CREATE INDEX idx_test_cases_status ON public.test_cases(status);
CREATE INDEX idx_test_cases_feature_area ON public.test_cases(feature_area);
CREATE INDEX idx_test_runs_project_id ON public.test_runs(project_id);
CREATE INDEX idx_test_runs_status ON public.test_runs(status);
CREATE INDEX idx_test_runs_assigned_to ON public.test_runs(assigned_to);
CREATE INDEX idx_test_executions_test_run_id ON public.test_executions(test_run_id);
CREATE INDEX idx_test_executions_test_case_id ON public.test_executions(test_case_id);
CREATE INDEX idx_test_executions_status ON public.test_executions(status);
CREATE INDEX idx_test_case_bugs_test_case_id ON public.test_case_bugs(test_case_id);
CREATE INDEX idx_test_case_bugs_bug_id ON public.test_case_bugs(bug_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bugs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bug_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_case_bugs ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users policies
CREATE POLICY "Users can view all users" ON public.users
  FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can manage all users" ON public.users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Allow inserts by trigger (for handle_new_user)
CREATE POLICY "Allow inserts by trigger" ON public.users
  FOR INSERT
  WITH CHECK (true);

-- Projects policies
CREATE POLICY "All authenticated users can view projects" ON public.projects
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage projects" ON public.projects
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Bugs policies
CREATE POLICY "All authenticated users can view bugs" ON public.bugs
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "All authenticated users can create bugs" ON public.bugs
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update bugs they reported or are assigned to" ON public.bugs
  FOR UPDATE USING (
    auth.uid() = reporter_id OR 
    auth.uid() = assignee_id OR
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete bugs" ON public.bugs
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Comments policies
CREATE POLICY "All authenticated users can view comments" ON public.comments
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "All authenticated users can create comments" ON public.comments
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update their own comments" ON public.comments
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments or admins can delete any" ON public.comments
  FOR DELETE USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Attachments policies
CREATE POLICY "All authenticated users can view attachments" ON public.attachments
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "All authenticated users can create attachments" ON public.attachments
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can delete their own attachments or admins can delete any" ON public.attachments
  FOR DELETE USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Bug history policies
CREATE POLICY "All authenticated users can view bug history" ON public.bug_history
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "System can insert bug history" ON public.bug_history
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Test Cases policies
CREATE POLICY "All authenticated users can view test cases" ON public.test_cases
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "All authenticated users can create test cases" ON public.test_cases
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update test cases they created or admins can update any" ON public.test_cases
  FOR UPDATE USING (
    auth.uid() = created_by OR
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Users can delete test cases they created or admins can delete any" ON public.test_cases
  FOR DELETE USING (
    auth.uid() = created_by OR
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Test Runs policies
CREATE POLICY "All authenticated users can view test runs" ON public.test_runs
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "All authenticated users can create test runs" ON public.test_runs
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update test runs they created or are assigned to, or admins can update any" ON public.test_runs
  FOR UPDATE USING (
    auth.uid() = created_by OR
    auth.uid() = assigned_to OR
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Users can delete test runs they created or admins can delete any" ON public.test_runs
  FOR DELETE USING (
    auth.uid() = created_by OR
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Test Executions policies
CREATE POLICY "All authenticated users can view test executions" ON public.test_executions
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "All authenticated users can create test executions" ON public.test_executions
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "All authenticated users can update test executions" ON public.test_executions
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Users can delete test executions they executed or admins can delete any" ON public.test_executions
  FOR DELETE USING (
    auth.uid() = executed_by OR
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Test Case Bugs policies
CREATE POLICY "All authenticated users can view test case bug relationships" ON public.test_case_bugs
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "All authenticated users can create test case bug relationships" ON public.test_case_bugs
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can delete relationships they created or admins can delete any" ON public.test_case_bugs
  FOR DELETE USING (
    auth.uid() = created_by OR
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Functions and triggers

-- Function to automatically create user profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert a corresponding row into public.users using metadata from auth.users
  INSERT INTO public.users (id, email, full_name, role, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'role', '')::user_role, 'tracker'),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING; -- avoid duplicate inserts if re-seeded

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER handle_updated_at_users
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_updated_at_projects
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_updated_at_bugs
  BEFORE UPDATE ON public.bugs
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_updated_at_comments
  BEFORE UPDATE ON public.comments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_updated_at_test_cases
  BEFORE UPDATE ON public.test_cases
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_updated_at_test_runs
  BEFORE UPDATE ON public.test_runs
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_updated_at_test_executions
  BEFORE UPDATE ON public.test_executions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Function to log bug changes
CREATE OR REPLACE FUNCTION public.log_bug_changes()
RETURNS TRIGGER AS $$
BEGIN
  -- Log status changes
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.bug_history (bug_id, user_id, field_name, old_value, new_value)
    VALUES (NEW.id, auth.uid(), 'status', OLD.status::text, NEW.status::text);
  END IF;
  
  -- Log priority changes
  IF OLD.priority IS DISTINCT FROM NEW.priority THEN
    INSERT INTO public.bug_history (bug_id, user_id, field_name, old_value, new_value)
    VALUES (NEW.id, auth.uid(), 'priority', OLD.priority::text, NEW.priority::text);
  END IF;
  
  -- Log assignee changes
  IF OLD.assignee_id IS DISTINCT FROM NEW.assignee_id THEN
    INSERT INTO public.bug_history (bug_id, user_id, field_name, old_value, new_value)
    VALUES (NEW.id, auth.uid(), 'assignee_id', OLD.assignee_id::text, NEW.assignee_id::text);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to log bug changes
CREATE TRIGGER log_bug_changes_trigger
  AFTER UPDATE ON public.bugs
  FOR EACH ROW EXECUTE FUNCTION public.log_bug_changes();

-- Insert default project
INSERT INTO public.projects (name, description) 
VALUES ('Default Project', 'Default project for bug tracking');