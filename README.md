# FinPlan - Financial Planning Platform

A full-stack collaborative financial planning platform for financial advisors and their clients, featuring an in-browser editable financial plan template with GitHub-style version control.

## Features

- **Google OAuth Authentication** via Supabase
- **Role-based Access Control** (Admin and User roles)
- **6 Financial Planning Sheets**:
  - Investor Information
  - Net Worth (Assets & Liabilities)
  - Annual Cash Flow (Income & Expenses)
  - Goals (with SIP calculations)
  - Planning for Goals (freeform)
  - Current MFs Portfolio Review
- **Custom Spreadsheet UI** built from scratch (no external libraries)
- **Real-time Formula Calculations** (FV, PMT, SIP, VLOOKUP, SUM)
- **Indian Rupee Formatting** (₹1,23,45,678)
- **Auto-save** drafts (2-second debounce)
- **Version Control** with commit messages and timestamps
- **Historical Snapshots** - view any previous version

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router
- Supabase JS Client

### Backend
- Node.js + Express + TypeScript
- Supabase (PostgreSQL)
- JWT Authentication

## Prerequisites

- Node.js 18+ and npm
- Supabase account ([supabase.com](https://supabase.com))
- Google OAuth credentials

## Setup Instructions

### 1. Database Setup

1. Create a new Supabase project
2. Go to SQL Editor and run the schema from `DATABASE_SCHEMA.md`
3. Enable Google OAuth in Authentication > Providers
4. Note your Supabase URL and keys

### 2. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
PORT=3001
```

Start the server:
```bash
npm run dev
```

Server will run on `http://localhost:3001`

### 3. Frontend Setup

```bash
cd client
npm install
cp .env.example .env
```

Edit `client/.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_API_URL=http://localhost:3001
```

Start the dev server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

### 4. Create Admin User

After first login with Google:
```sql
-- In Supabase SQL Editor
UPDATE profiles 
SET role = 'admin' 
WHERE email = 'your-email@example.com';
```

## Usage

### For Admins

1. **Sign in** with Google
2. **Create Plans** for users from the Admin Dashboard
3. **Edit Plans** - all cells except read-only formulas
4. **Fill Advisor Input** column (E) in Annual Cash Flow (admin-only)
5. **Commit Changes** to save snapshots
6. **View History** to see all commits

### For Users

1. **Sign in** with Google
2. **Open Your Plan** (if created by advisor)
3. **Edit Input Cells** (white background)
4. **View Calculated Cells** (grey background, auto-computed)
5. **Commit Changes** to save your progress
6. **View History** to see previous versions

## Project Structure

```
/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Route pages
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom hooks
│   │   ├── lib/           # Core logic
│   │   │   ├── supabase.ts
│   │   │   ├── formulas.ts        # Formula engine
│   │   │   └── templateSchema.ts  # Sheet definitions
│   │   └── types/         # TypeScript types
│   └── ...
├── server/                 # Express backend
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Auth middleware
│   │   └── types/         # TypeScript types
│   └── ...
├── DATABASE_SCHEMA.md      # Supabase schema
└── README.md
```

## API Routes

All routes require `Authorization: Bearer <token>` header:

- `GET /api/users` - List all users (admin only)
- `POST /api/plans` - Create plan for user (admin only)
- `GET /api/plans/:planId` - Get plan draft
- `PUT /api/plans/:planId/draft` - Save draft
- `GET /api/plans/:planId/versions` - List commits
- `POST /api/plans/:planId/versions` - Create commit
- `GET /api/plans/:planId/versions/:versionId` - Get specific snapshot

## Formula Engine

Custom implementation of financial functions:

- **FV** - Future Value calculation
- **PMT** - Payment calculation
- **SIP Calculation** - with step-up support
- **VLOOKUP** - cross-sheet lookups
- **SUM** - range summation
- **Dependency Graph** - reactive recalculation

## Deployment

### Backend (Render)

1. Connect your GitHub repo
2. Set environment variables in Render dashboard
3. Build command: `cd server && npm install && npm run build`
4. Start command: `cd server && npm start`

### Frontend (Vercel)

1. Connect your GitHub repo
2. Set root directory to `client`
3. Set environment variables in Vercel dashboard
4. Vercel auto-detects Vite

## Security

- JWT verification on every API request
- Row Level Security (RLS) policies in Supabase
- Admin-only endpoints protected by middleware
- Admin-only cells in UI (column E in Cash Flow sheet)

## License

MIT

## Support

For issues or questions, please create an issue in the GitHub repository.
