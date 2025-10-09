# Development Guide

## Running the Application Locally

This application uses Vercel serverless functions for API endpoints. To run the application locally with proper environment variable support for API functions, you have two options:

### Option 1: Using Vercel Dev (Recommended)

This runs both the React app and the API functions with proper environment variable loading:

```bash
npm run dev
```

or

```bash
vercel dev
```

This will:
- Start the React development server
- Run the API functions locally
- Load environment variables from `.env.local`
- Make the API available at `http://localhost:3000/api/*`

### Option 2: Using React Scripts Only

If you only want to run the React app without API functions:

```bash
npm start
```

**Note:** This will NOT run the API functions, so features that depend on `/api/trigger-zencoder` and `/api/zencoder-callback` will not work.

## Environment Variables

Environment variables are stored in two files:

### `.env` (Committed to Git)
Contains React app environment variables (prefixed with `REACT_APP_`):
- `REACT_APP_SUPABASE_URL`
- `REACT_APP_SUPABASE_ANON_KEY`

### `.env.local` (Not Committed to Git)
Contains sensitive environment variables for both React and API functions:
- `SUPABASE_SERVICE_ROLE_KEY` - Used by API functions
- `ZENCODER_WEBHOOK_URL` - Used by API functions
- `ZENCODER_API_KEY` - Used by API functions
- All variables from `.env`

**Important:** The `.env.local` file is automatically created by running `vercel env pull` and should never be committed to Git.

## Troubleshooting

### Error: "Missing required environment variables"

This error occurs when the API functions cannot access the required environment variables. To fix:

1. Make sure `.env.local` exists and contains all required variables
2. Run the app using `npm run dev` or `vercel dev` instead of `npm start`
3. If `.env.local` is missing, run `vercel env pull` to download it from Vercel

### API Functions Not Working

If API functions at `/api/*` are not responding:

1. Make sure you're running `npm run dev` (not `npm start`)
2. Check that `.env.local` contains the required variables
3. Check the terminal output for any error messages from Vercel Dev

## Deployment

When deploying to Vercel, make sure to set the following environment variables in your Vercel project settings:

- `SUPABASE_SERVICE_ROLE_KEY`
- `ZENCODER_WEBHOOK_URL`
- `ZENCODER_API_KEY`
- `REACT_APP_SUPABASE_URL`
- `REACT_APP_SUPABASE_ANON_KEY`

You can set these via:
- Vercel Dashboard: Project Settings → Environment Variables
- Vercel CLI: `vercel env add <VARIABLE_NAME>`