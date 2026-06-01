# FinPlan - Quick Start Guide

## What You Have

A complete full-stack financial planning application with:

✅ **Backend API** (Node.js + Express + TypeScript)
✅ **Frontend UI** (React + Vite + TypeScript + Tailwind)
✅ **6 Financial Sheets** with formulas
✅ **Custom Spreadsheet Component** (built from scratch)
✅ **Version Control System** (commit snapshots)
✅ **Role-based Access** (Admin + User)
✅ **Auto-save Functionality**
✅ **Indian Rupee Formatting**
✅ **Google OAuth Integration**

## First Steps

### 1. Set Up Supabase (5 minutes)

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project (note the password)
3. Wait for the database to initialize (~2 minutes)
4. Copy your project URL and keys:
   - Go to Project Settings > API
   - Copy `URL`, `anon/public key`, and `service_role key`
5. Run the database schema:
   - Go to SQL Editor
   - Copy the entire contents of `DATABASE_SCHEMA.md`
   - Paste and click "Run"
6. Enable Google OAuth:
   - Go to Authentication > Providers
   - Enable Google
   - Add your Google OAuth credentials (or test with defaults)

### 2. Configure Environment Variables

#### Backend (`server/.env`):
```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
PORT=3001
```

#### Frontend (`client/.env`):
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_public_key_here
VITE_API_URL=http://localhost:3001
```

### 3. Start the Application

Open two terminals:

**Terminal 1 - Backend:**
```bash
cd server
npm install
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm install
npm run dev
```

Frontend will open at: `http://localhost:5173`

### 4. Create Your First Admin User

1. Open `http://localhost:5173` in your browser
2. Click "Sign in with Google"
3. After signing in, you'll see the user dashboard
4. Go to Supabase > Table Editor > profiles
5. Find your row and change `role` from `user` to `admin`
6. Refresh the page - you should now see the Admin Dashboard

### 5. Create Your First Plan

1. From Admin Dashboard, click "Create Plan"
2. Select a user (you can create a test user by logging in with another Google account)
3. Click "Create Plan"
4. You'll be taken to the Plan Editor with 6 sheet tabs

## How It Works

### Sheet Structure

1. **Investor Information** - Personal details for up to 4 family members
2. **Net Worth** - Assets, liabilities, and net worth calculation
3. **Annual Cash Flow** - Income and expenses breakdown
4. **Goals** - Financial goals with SIP calculations
5. **Planning for Goals** - Free-form planning sheet
6. **Current MFs Portfolio** - Mutual fund portfolio review

### Cell Types

- **White cells** = Editable input cells
- **Grey cells** = Calculated formula cells (auto-computed)
- **Blue section headers** = Category headers
- **Yellow cells** = Admin-only input cells (Column E in Cash Flow)

### Features to Try

1. **Edit Cells** - Click to select, double-click to edit
2. **See Formulas Work** - Change Net Worth assets → see totals update
3. **Auto-save** - Changes save automatically after 2 seconds
4. **Create Commit** - Click "Commit" to save a snapshot with a message
5. **View History** - Click "History" to see all commits
6. **View Old Versions** - Click any commit to view that snapshot

## Testing the Goals Sheet

The Goals sheet has the most complex formulas:

1. Enter a goal description (e.g., "Retirement")
2. Select time horizon: "Long Term (>5 years)"
3. Select need/desire: "Need"
4. Enter target amount: 50,00,000 (50 lakhs)
5. Enter target years: 15
6. Enter ROR %: 12
7. Watch the SIP calculator automatically compute:
   - Future value
   - Shortfall
   - Recommended monthly SIP
8. Enter your actual SIP commitment
9. See if the goal is "Fully Achievable", "Partly Achievable", or "Not Achievable"

## Common Issues & Solutions

### Issue: "Missing Supabase environment variables"
**Solution:** Make sure `.env` files exist in both `client` and `server` folders with correct values

### Issue: Backend won't start
**Solution:** Check that port 3001 is not already in use

### Issue: "Failed to fetch plan"
**Solution:** Verify backend is running and VITE_API_URL is correct

### Issue: Google sign-in fails
**Solution:** 
1. Check Google OAuth is enabled in Supabase
2. Verify redirect URL is set correctly
3. Try in incognito mode

### Issue: Formulas not calculating
**Solution:** This is normal for the Goals sheet until you fill in all required fields

## File Structure

```
WW software/
├── client/                    # Frontend
│   ├── src/
│   │   ├── components/       # UI components
│   │   │   ├── SheetGrid.tsx          # Core spreadsheet
│   │   │   ├── SheetTabs.tsx          # Tab navigation
│   │   │   ├── CommitPanel.tsx        # Commit modal
│   │   │   └── VersionHistory.tsx     # History panel
│   │   ├── hooks/
│   │   │   ├── useAuth.ts             # Auth logic
│   │   │   └── usePlan.ts             # Plan data logic
│   │   ├── lib/
│   │   │   ├── formulas.ts            # Formula engine
│   │   │   ├── templateSchema.ts      # Sheet definitions
│   │   │   └── supabase.ts            # Supabase client
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── UserDashboard.tsx
│   │   │   └── PlanEditorPage.tsx     # Main editor
│   │   ├── App.tsx                    # Routes
│   │   └── main.tsx                   # Entry point
│   ├── .env                           # Your config
│   └── package.json
├── server/                    # Backend
│   ├── src/
│   │   ├── middleware/
│   │   │   └── auth.ts                # JWT verification
│   │   ├── routes/
│   │   │   ├── plans.ts               # Plan CRUD
│   │   │   ├── users.ts               # User list
│   │   │   └── versions.ts            # Version history
│   │   ├── types/
│   │   │   └── index.ts               # TypeScript types
│   │   └── index.ts                   # Express server
│   ├── .env                           # Your config
│   └── package.json
├── DATABASE_SCHEMA.md         # Run this in Supabase
├── README.md                  # Full documentation
└── QUICKSTART.md             # This file
```

## Next Steps

1. **Test the app** with sample data
2. **Customize** the template schema if needed (`client/src/lib/templateSchema.ts`)
3. **Add formulas** or modify existing ones (`client/src/lib/formulas.ts`)
4. **Deploy** to production (see README.md for deployment guide)

## Support

If something doesn't work:

1. Check the browser console for errors (F12)
2. Check the server terminal for errors
3. Verify all environment variables are set
4. Make sure Supabase database schema was run successfully

## Key Features to Demonstrate

Show clients:
- Real-time formula calculations
- Auto-save (edit a cell, wait 2 seconds, refresh page - data persists)
- Version history (make changes, commit, view history)
- Admin-only cells (yellow cells in Cash Flow sheet)
- Indian rupee formatting (₹1,23,45,678)
- Role-based access (admin vs user views)

That's it! You now have a fully functional financial planning platform. 🎉
