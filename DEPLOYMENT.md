# Deployment Guide

## Prerequisites

1. Supabase account and project
2. Vercel account
3. Node.js installed locally

## Step 1: Set Up Supabase

1. Create a new Supabase project at https://supabase.com
2. Go to SQL Editor in your Supabase dashboard
3. Run the migration file: `supabase/migrations/001_initial_schema.sql`
4. Go to Settings > API to get your project URL and anon key

## Step 2: Configure Environment Variables

1. Create a `.env.local` file in the root directory:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

2. For Vercel deployment:
   - Go to your Vercel project settings
   - Navigate to Environment Variables
   - Add the same variables:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`

## Step 3: Install Dependencies

```bash
npm install
```

## Step 4: Run Locally

```bash
npm run dev
```

## Step 5: Deploy to Vercel

### Option A: Using Vercel CLI

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

3. Follow the prompts to link your project

### Option B: Using GitHub Integration

1. Push your code to GitHub
2. Go to https://vercel.com
3. Click "New Project"
4. Import your GitHub repository
5. Vercel will automatically detect Vite and configure the build
6. Add environment variables in the Vercel dashboard
7. Deploy

## Step 6: Configure Supabase CORS

After deploying to Vercel, you need to add your Vercel domain to Supabase CORS settings:

1. Go to Supabase Dashboard > Settings > API
2. Add your Vercel domain (e.g., `https://your-app.vercel.app`) to the allowed origins

## Post-Deployment Checklist

- [ ] Database schema is created
- [ ] Environment variables are set in Vercel
- [ ] Supabase CORS is configured
- [ ] Test authentication (sign up/login)
- [ ] Test creating a game
- [ ] Test messaging functionality
- [ ] Test booking functionality

## Troubleshooting

### Authentication not working
- Check that environment variables are set correctly
- Verify Supabase CORS settings include your Vercel domain
- Check browser console for errors

### Database errors
- Verify the migration was run successfully
- Check Row Level Security policies are enabled
- Verify user is authenticated before database operations

### Build errors
- Ensure all dependencies are installed: `npm install`
- Check that TypeScript compiles: `npm run build`
- Verify environment variables are set

## Database Schema

The application uses the following main tables:
- `users` - User profiles
- `games` - Game listings
- `game_applicants` - Game applications
- `messages` - Chat messages
- `bookings` - Court bookings
- `booking_participants` - Booking participants
- `courts` - Court information
- `friends` - Friend relationships
- `user_badges` - User badge unlocks

All tables have Row Level Security (RLS) enabled for data protection.

