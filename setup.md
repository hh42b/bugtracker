# Bug Tracker Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- A Supabase account and project

## Setup Steps

### 1. Supabase Configuration

1. Go to your Supabase project dashboard
2. Navigate to Settings > API
3. Copy your project URL and anon key
4. Create a `.env` file in the project root:

```env
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2. Database Setup

1. In your Supabase project, go to the SQL Editor
2. Copy and paste the entire content of `supabase-schema.sql`
3. Run the SQL script to create all tables, policies, and triggers

### 3. Start the Application

```bash
npm start
```

The application will open at `http://localhost:3000`

### 4. First Admin User

After running the schema, you can create your first admin user by:

1. Register a new account through the app
2. Go to your Supabase dashboard > Authentication > Users
3. Find your user and note the UUID
4. Go to Table Editor > users table
5. Update your user record to set `role = 'admin'`

Alternatively, you can run this SQL in Supabase SQL Editor:
```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

## Features

### For Trackers:
- Create and manage bug reports
- Add comments to bugs
- View dashboard with statistics
- Manage personal profile

### For Admins:
- All tracker features
- Manage users (view, edit roles, delete)
- Manage projects
- Full access to all bugs

## Project Structure

```
src/
├── components/
│   ├── Admin/           # Admin-only components
│   ├── Auth/            # Authentication components
│   ├── Bugs/            # Bug management components
│   ├── Common/          # Reusable components
│   ├── Dashboard/       # Dashboard component
│   ├── Layout/          # Navigation and layout
│   └── Profile/         # User profile management
├── contexts/            # React contexts
├── config/              # Configuration files
└── styles/              # CSS styles
```

## Troubleshooting

### Common Issues:

1. **Authentication not working**: Check your Supabase URL and keys in `.env`
2. **Database errors**: Ensure the SQL schema was run completely
3. **Permission errors**: Check RLS policies are enabled
4. **Build errors**: Run `npm install` to ensure all dependencies are installed

### Support

If you encounter issues:
1. Check the browser console for errors
2. Check the Supabase logs in your dashboard
3. Verify your environment variables
4. Ensure the database schema was applied correctly

## Next Steps

Once the basic system is running, you can extend it with:
- File upload functionality for attachments
- Email notifications
- Advanced reporting
- API integrations
- Mobile responsiveness improvements