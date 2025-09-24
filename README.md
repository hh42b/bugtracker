# Bug Tracker Management System

A comprehensive bug tracking and QA management system built with React.js frontend and Supabase backend.

## Features

- **User Authentication**: Secure login/register with role-based access
- **Role Management**: Admin and Tracker user roles
- **Bug Management**: Create, view, update, and track bugs
- **Advanced Features**: Comments, attachments, priority levels, assignments
- **Dashboard**: Overview of bug statistics and recent activity
- **Admin Panel**: User and project management for administrators

## Tech Stack

- **Frontend**: React.js, React Router, Lucide React (icons)
- **Backend**: Supabase (PostgreSQL database, authentication, storage)
- **Styling**: Custom CSS with responsive design

## Setup Instructions

### 1. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to your project's SQL Editor
3. Run the SQL schema from `supabase-schema.sql` file
4. Go to Authentication > Settings and configure:
   - Enable email confirmations (optional)
   - Set up email templates (optional)
5. Go to Settings > API to get your project URL and anon key

### 2. Environment Configuration

1. Copy `.env.example` to `.env`
2. Fill in your Supabase credentials:
   ```
   REACT_APP_SUPABASE_URL=your_supabase_project_url
   REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start Development Server

```bash
npm start
```

The application will open at `http://localhost:3000`

## User Roles

### Admin
- Can manage all users (view, edit, delete)
- Can manage projects
- Can view and manage all bugs
- Full system access

### Tracker
- Can create and manage their own bugs
- Can be assigned bugs by admins
- Can comment on bugs
- Can upload attachments

## Database Schema

The system uses the following main tables:

- **users**: User profiles with roles
- **projects**: Project organization
- **bugs**: Bug reports with status, priority, severity
- **comments**: Bug comments and discussions
- **attachments**: File attachments for bugs
- **bug_history**: Audit trail of bug changes

## Key Features

### Bug Management
- Create detailed bug reports with steps to reproduce
- Set priority (Low, Medium, High, Critical) and severity levels
- Assign bugs to users
- Track status (Open, In Progress, Resolved, Closed, Reopened)
- Add comments and attachments

### Dashboard
- Overview statistics
- Recent bug activity
- Quick action buttons
- Role-based content

### Security
- Row Level Security (RLS) policies
- Role-based access control
- Secure authentication with Supabase Auth

## Development

### Project Structure
```
src/
├── components/
│   ├── Auth/           # Login, Register components
│   ├── Bugs/           # Bug management components
│   ├── Common/         # Reusable components
│   ├── Dashboard/      # Dashboard component
│   ├── Layout/         # Navigation and layout
│   ├── Admin/          # Admin-only components
│   └── Profile/        # User profile management
├── contexts/           # React contexts (Auth)
├── config/            # Configuration files
└── App.js             # Main application component
```

### Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.