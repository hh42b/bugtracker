# Repo Overview

- Name: BugTracker
- Stack: React (create-react-app), Supabase (Auth + Postgres + RLS)
- Key folders:
  - src/components: UI components (Admin, Auth, Bugs, Common, Dashboard, Layout, Profile, Tests)
  - src/contexts: React contexts (AuthContext)
  - src/config: Supabase client + enums
  - public: Static index.html
- Env: .env with REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY; Server env: SUPABASE_SERVICE_ROLE_KEY, ZENCODER_WEBHOOK_URL

## Supabase Schema
- Enums: user_role, bug_status, bug_priority, bug_severity, test_status, test_run_status, test_execution_status
- Tables: users, projects (added repo_url), bugs (added file_path), comments, attachments, bug_history, test_cases, test_runs, test_executions, test_case_bugs
- RLS enabled for all tables with policies for read/write per role
- Functions/Triggers:
  - handle_new_user: inserts into public.users on auth.users insert
  - handle_updated_at: maintains updated_at on updates
  - log_bug_changes: appends changes to bug_history

## Known Setup Steps
1. Configure .env with Supabase URL + anon key
2. Run supabase-schema.sql in Supabase SQL editor
3. Start app with npm start
4. Promote initial admin: update public.users.role = 'admin' for your email

## Common Issues
- Missing columns if schema not fully applied (e.g., users.role)
- Mismatch between auth metadata and public.users without trigger
- RLS causing permission errors if policies not in place

## Useful SQL
- Check columns: SELECT column_name, data_type FROM information_schema.columns WHERE table_schema='public' AND table_name='users';
- Promote admin: UPDATE public.users SET role='admin' WHERE email='your-email@example.com';

## Zencoder Integration
- Projects have repo_url for target codebase
- Bugs have file_path for error location
- API route /api/trigger-zencoder sends webhook on bug creation
- Configure ZENCODER_WEBHOOK_URL and SUPABASE_SERVICE_ROLE_KEY in server env

## Notes
- test-data-verification.sql should reference public.users, not profiles (fixed)
- handle_new_user now also sets avatar_url and ignores duplicates