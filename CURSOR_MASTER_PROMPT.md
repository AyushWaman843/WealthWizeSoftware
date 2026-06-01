# CURSOR MASTER PROMPT — Financial Planning Platform

---

## PROJECT OVERVIEW

Build a full-stack web application called **FinPlan** — a collaborative financial planning platform for a financial advisor (admin) and their end clients (users). The core feature is an in-browser, editable financial plan template (based on a specific Excel sheet) with GitHub-style version control (commit snapshots with messages and timestamps).

---

## TECH STACK

| Layer | Technology |
|---|---|
| Frontend | React + Vite + TypeScript |
| Styling | Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth — Google OAuth only |
| JWT | Supabase JWT (already handled by Supabase, use `@supabase/supabase-js` on both client and server) |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

---

## AUTHENTICATION

- Google OAuth only via Supabase Auth (`supabase.auth.signInWithOAuth({ provider: 'google' })`)
- After login, Supabase returns a JWT. Pass this as `Authorization: Bearer <token>` header on every API request.
- Backend verifies JWT using `supabase.auth.getUser(token)` on every protected route.
- Two roles: **admin** and **user**. Role stored in a `profiles` table in Supabase (see DB schema below).
- On first login (new user), auto-create a row in `profiles` with `role = 'user'`.
- Admin role is set manually in the DB (no self-registration as admin).

---

## DATABASE SCHEMA (Supabase / PostgreSQL)

```sql
-- Profiles (one per auth user)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'user', -- 'admin' or 'user'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Financial plan templates (one per user, created by admin)
CREATE TABLE financial_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES profiles(id), -- admin who created it
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Version snapshots (commits)
CREATE TABLE plan_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES financial_plans(id) ON DELETE CASCADE,
  committed_by UUID NOT NULL REFERENCES profiles(id),
  commit_message TEXT NOT NULL,
  snapshot JSONB NOT NULL, -- full sheet data snapshot
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Current draft state (live working copy, auto-saved)
CREATE TABLE plan_drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES financial_plans(id) ON DELETE CASCADE,
  data JSONB NOT NULL, -- current in-progress sheet data
  last_saved_by UUID REFERENCES profiles(id),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

Enable Row Level Security (RLS) on all tables:
- `profiles`: users can read/update their own row; admin can read all.
- `financial_plans`: owner user + admin can read; only admin can insert.
- `plan_versions`: owner user + admin can read; both can insert.
- `plan_drafts`: owner user + admin can read/update.

---

## FOLDER STRUCTURE

```
/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── UserDashboard.tsx
│   │   │   └── PlanEditorPage.tsx
│   │   ├── components/
│   │   │   ├── SheetTabs.tsx
│   │   │   ├── SheetGrid.tsx        # The core spreadsheet UI
│   │   │   ├── CommitPanel.tsx
│   │   │   ├── VersionHistory.tsx
│   │   │   └── Navbar.tsx
│   │   ├── lib/
│   │   │   ├── supabase.ts
│   │   │   ├── formulas.ts          # All formula logic (see below)
│   │   │   └── templateSchema.ts    # The full template definition
│   │   └── hooks/
│   │       ├── usePlan.ts
│   │       └── useAuth.ts
│   └── ...
├── server/                  # Node.js + Express backend
│   ├── src/
│   │   ├── routes/
│   │   │   ├── plans.ts
│   │   │   ├── versions.ts
│   │   │   └── users.ts
│   │   ├── middleware/
│   │   │   └── auth.ts              # JWT verification via Supabase
│   │   └── index.ts
│   └── ...
└── README.md
```

---

## BACKEND API ROUTES

All routes require `Authorization: Bearer <supabase_jwt>` header. Middleware verifies via `supabase.auth.getUser(token)` and attaches `req.user`.

```
GET    /api/users                   # Admin only: list all users with plans
POST   /api/plans                   # Admin only: create plan for a userId
GET    /api/plans/:planId           # Get plan draft (admin or plan owner)
PUT    /api/plans/:planId/draft     # Save draft (admin or plan owner)
GET    /api/plans/:planId/versions  # List all commits
POST   /api/plans/:planId/versions  # Create a commit (snapshot + message)
GET    /api/plans/:planId/versions/:versionId  # Get specific snapshot
```

---

## FRONTEND PAGES & FLOWS

### 1. Login Page
- Single centered card with "Sign in with Google" button.
- After OAuth success, redirect: admin → `/admin`, user → `/dashboard`.

### 2. Admin Dashboard (`/admin`)
- Left sidebar listing all users who have a plan (show name + email).
- "Create Plan" button: input a user email → check if that email exists in `profiles` → if yes, create a `financial_plans` row for them → navigate to `/plan/:planId`.
- Each user card shows: name, email, last activity date, link to open their plan.

### 3. User Dashboard (`/dashboard`)
- If the user has no plan yet: show "Your advisor hasn't set up your plan yet."
- If they have a plan: show a card with a "Open My Plan" button → navigate to `/plan/:planId`.

### 4. Plan Editor Page (`/plan/:planId`) — THE CORE PAGE
- Full-width layout with:
  - Top bar: plan owner's name, last saved timestamp, "Commit" button, "History" button.
  - Tab bar: one tab per sheet (6 tabs total — see template below).
  - Main area: the spreadsheet grid for the active tab.
  - Right panel (toggleable): Version History panel.

---

## SPREADSHEET UI — SHEET GRID COMPONENT

This is the most critical component. Build it from scratch (do NOT use any external spreadsheet library like Handsontable or AG Grid). It must feel like a native in-browser spreadsheet.

### Visual design requirements:
- Row headers (numbers) and column headers (letters) in a muted grey, sticky while scrolling.
- Column widths are fixed per sheet (defined in template schema).
- Cells have a thin `1px #e0e0e0` border.
- Section header rows (bold, coloured background) must be visually distinct — use `#1a3c5e` (dark navy) background with white text.
- Input cells: white background, editable on click.
- Formula/calculated cells: light grey (`#f5f5f5`) background, not directly editable — value is computed and displayed.
- Merged cells must visually span their range.
- Numbers formatted as Indian Rupee: `₹1,23,45,678` (Indian number system, not Western).
- Percentage cells show `%` suffix.

### Interaction:
- Click a cell to select it (highlight border in `#2563eb` blue).
- Double-click or just start typing to enter edit mode.
- Tab moves to next input cell. Enter moves down.
- Auto-save draft to backend 2 seconds after any change (debounced).
- Calculated cells recompute instantly on every change using the formula engine in `formulas.ts`.

---

## THE TEMPLATE SCHEMA (`templateSchema.ts`)

Define the entire template as a TypeScript object. It has 6 sheets. Each sheet is defined as an array of cell definitions: `{ id, row, col, label, type, defaultValue, formula, editable, format, sectionHeader, mergeAcross }`.

**Cell types:** `'text' | 'number' | 'currency' | 'percentage' | 'date' | 'select' | 'calculated'`

### Sheet 1: `Investor Information`
Rows define personal details for Self + up to 3 Family Members. All cells are editable text/date/select inputs. No formulas.

| Row Label | Fields |
|---|---|
| Plan Date | date input (B3) |
| Next Review date | date input (C3) |
| Self | section header |
| Name | text (B8) |
| Date of Birth | date (B9) |
| Occupation | select: Retired / Salaried / Self-Employed / Home Maker / Student / Other (B10) |
| Family Member 1 | section header |
| Name | text (B13) |
| Date of Birth | date (B14) |
| Occupation | select (B15) |
| Family Member 2 | section header |
| Name | text (B18) |
| Date of Birth | date (B19) |
| Occupation | select (B20) |
| Family Member 3 | section header |
| Name | text (B23) |
| Date of Birth | date (B24) |
| Occupation | select (B25) |

---

### Sheet 2: `Net Worth`

**Assets section** (rows 1–18):

| Row | Label | Editable | Formula |
|---|---|---|---|
| 1 | Headers: Asset / Amount in INR / Investor Remarks / Asset Type | — | — |
| 2 | Cash: Bank Balance + Inhand | B2 editable | — |
| 3 | Deposits: Fixed and/or Recurring | B3 editable | — |
| 4 | Government Schemes | B4 editable | — |
| 5 | Public Provident Fund | B5 editable | — |
| 6 | Equity NPS | B6 editable | — |
| 7 | Debt NPS | B7 editable | — |
| 8 | Insurance Policies | B8 editable | — |
| 9 | Employee Provident Fund | B9 editable | — |
| 10 | Equity Mutual Funds | B10 editable | — |
| 11 | Debt Mutual Funds | B11 editable | — |
| 12 | India Direct Stocks + PMS | B12 editable | — |
| 13 | Global: Equity/ESOP/RSU | B13 editable | — |
| 14 | Commodities: Gold & Silver | B14 editable | — |
| 15 | Real Estate | B15 editable | — |
| 16 | Crypto Currency | B16 editable | — |
| 17 | Any Other Investments | B17 editable | — |
| 18 | **Total** | calculated | `=SUM(B2:B17)` |

**Asset Type Summary** (columns F–G, rows 12–20):

| F | G (Formula) |
|---|---|
| Cash | `=B2` |
| Crypto | `=B16` |
| Debt | `=SUM(B3,B4,B5,B7,B8,B9,B11)` |
| Equity | `=SUM(B6,B10,B12,B13)` |
| Commodities | `=B14` |
| Other | `=B17` |
| Real Estate | `=B15` |
| **Total** | `=SUM(G13:G19)` |

**Liabilities section** (rows 20–28):

| Row | Label | Editable | Formula |
|---|---|---|---|
| 21 | Current outstanding of Home loan | B21 editable | — |
| 22 | Education loan | B22 editable | — |
| 23 | Personal loan | B23 editable | — |
| 24 | Credit card loans | B24 editable | — |
| 25 | Car loans | B25 editable | — |
| 26 | Any other loans | B26 editable | — |
| 27 | **Total Liabilities** | calculated | `=SUM(B21:B26)` |
| 28 | **Current Net Worth** | calculated | `=B18-B27` |

---

### Sheet 3: `Annual Cash Flow`

Two-column layout: Income (cols A–B) and Expenses (cols C–D), plus Advisor Input (col E).

**Income (col B editable):**
- B3: Salary 1 (Net post tax)
- B4: Salary 2 (Net post tax)
- B5: Business/commissions income
- B6: Any other incomes
- B8: Freelance/consulting income
- B9: Rental income
- B10: Dividend/Interest income
- B11: Pension
- B12: Annuity
- B13: Any other incomes
- B14: Annual incentive/Bonus
- B15–B19: extra rows (labeled ".......")
- **B20: Total Income** → `=SUM(B3:B19)` (calculated)
- **B21: Net Surplus/Deficit** → `=B20-D20` (calculated)

**Expenses (col D editable):**
- D3: Rent/Prop maint./Prop Taxes
- D4: Home Loan EMIs
- D5: Car Loan EMI
- D6: Other EMIs
- D7: Education/school/college fees
- D8: Insurance premiums
- D9: House help/driver salaries
- D10: Parents support
- D11: Any other Fixed expenses
- D13: Groceries
- D14: Utilities, Fuel
- D15: Medical expenses
- D16: Entertainment, Travel and Shopping
- D17: Vehicle maintenance/Repairs and Insurance
- D18: Charity
- D19: Miscellaneous
- **D20: Total Expenses** → `=SUM(D3:D19)` (calculated)

**Advisor Input (col E — admin only editable):**
- E3–E11, E13–E19: text "To be filled post discussion with advisor" as placeholder
- E20: `=SUM(E3:E19)` (calculated)

---

### Sheet 4: `Goals`

This is the most complex sheet. Up to 8 goals (rows 5–12). Each row has these columns:

| Col | Field | Type |
|---|---|---|
| A | Goal description | text editable |
| B | Time Horizon | select: Short Term (<3 years) / Medium Term (3-5 years) / Long Term (>5 years) |
| C | Need/Desire | select: Need / Desire |
| D | Priority (unique number) | number editable |
| E | Target Amount | currency editable |
| F | Target Years | number editable |
| H | Tagged Asset (label) | text editable |
| I | Tagged Assets Current Value | currency editable |
| J | Tagged Asset (lookup key) | select (values from Net Worth asset list) |
| K | Lookup | calculated: VLOOKUP from Net Worth sheet: find J in Net Worth A2:B17 |
| L | Tagged Assets ROR | percentage editable |
| M | Target Tagged Asset Value | calculated: `FV(L, F, 0, -I, 1)` |
| N | Shortfall | calculated: `E - M` |
| O | Lumpsum Investment | currency editable |
| P | Expected ROR | percentage editable |
| Q | Lumpsum Investment FV | calculated: `FV(P, F, 0, -O, 1)` |
| R | Final Shortfall | calculated: `N - Q` |
| S | Step-up monthly investment (%) | percentage editable |
| T | Recommended Monthly SIP | calculated (see SIP formula below) |
| U | Actual SIP committed | currency editable |
| V | Goal Achievable? | calculated (see logic below) |
| W | Remarks | text editable |

**SIP Formula (T column) — implement as a JS function:**
```
T = IF(R > 0,
      IF(S > 0,
        R / SUM_SERIES( (1 + P/12)^(F*12 - i) * (1 + S)^(floor((i-1)/12))  for i = 1 to F*12 ),
        PMT_monthly(P, F*12, 0, -R)   // = R * (P/12) / ((1+P/12)^(F*12) - 1)
      ),
    0)
```

Implement the SUM_SERIES iteratively in JavaScript (loop from i=1 to n=F*12). This replaces the Excel array formula.

**Goal Achievable (V column) logic:**
```
V = IF(U >= T, "Fully Achievable", IF(U >= T*0.5, "Partly Achievable", "Not Achievable"))
```

**Reference lookup dropdown values** (cols AB–AF rows 2–4 — these are the dropdown option lists, render them as hidden reference data):
- Priority: 1–10
- Need/Desire: Need / Desire
- Outlook: Short Term / Medium Term / Long Term
- Include?: Yes / No
- Goal Achievable?: Fully Achievable / Partly Achievable / Not Achievable

---

### Sheet 5: `Planning for Goals`
This sheet is empty in the template. Render it as a blank editable grid (20 rows × 10 cols) where both admin and user can type free-form notes.

---

### Sheet 6: `Current MFs Portfolio Review`
A simple table with these columns (rows 2–33 are data rows, row 34 is footer):

| Col | Label | Type |
|---|---|---|
| A | Fund Name | text editable |
| B | Category | text editable |
| C | Current Value (₹) | currency editable |
| D | Units | number editable |
| E | NAV | currency editable |
| F | Cost of Acquisition | currency editable |
| G | Absolute Returns (₹) | calculated: `=C - F` |
| H | Absolute Returns (%) | calculated: `=(C - F) / F * 100` |
| I | Remarks | text editable |

Row 34: Total row → SUM of cols C, F, G.

---

## FORMULA ENGINE (`formulas.ts`)

Implement a pure TypeScript formula engine that takes the entire sheet data as input and returns computed values for all calculated cells. Key functions to implement:

```typescript
// Financial functions
function FV(rate: number, nper: number, pmt: number, pv: number, type: number): number
function PMT(rate: number, nper: number, pv: number, fv: number, type: number): number
function NOMINAL(effectiveRate: number, npery: number): number

// SIP calculation (replaces Excel array formula)
function calculateSIP(R: number, P: number, F: number, S: number): number

// VLOOKUP equivalent
function vlookup(key: string, netWorthData: Record<string, number>): number

// SUM of a range of cell keys
function sumRange(data: SheetData, cellIds: string[]): number
```

All formulas must recalculate reactively whenever any input cell changes. Use a dependency graph: when cell X changes, recompute all cells whose formula depends on X. Implement this using a topological sort of dependencies.

---

## VERSION CONTROL (COMMITS)

### Data model:
A commit = `{ id, planId, committedBy, commitMessage, snapshot, createdAt }`

The `snapshot` is the entire plan data as JSONB:
```json
{
  "investorInformation": { "B3": "2024-01-15", "B8": "Rajesh Kumar", ... },
  "netWorth": { "B2": 500000, "B3": 200000, ... },
  "annualCashFlow": { "B3": 1200000, ... },
  "goals": { "row5": { "A": "Retirement", "E": 5000000, ... }, ... },
  "planningForGoals": { ... },
  "currentMFsPortfolio": { ... }
}
```

### UI:
- **Commit button** (top bar): opens a modal with a text input for commit message → on confirm, POST to `/api/plans/:planId/versions`.
- **History panel** (right side, toggleable): lists all commits in reverse chronological order. Each entry shows: commit message, who committed (name), timestamp (formatted as "15 Jan 2025, 3:42 PM"). Clicking a commit shows a read-only view of that snapshot (open in a modal or replace the grid temporarily with a "Viewing historical version" banner and a "Back to current" button).

---

## ADMIN-ONLY FEATURES

- In the Plan Editor, cells in column E of Annual Cash Flow (Advisor Input) are **only editable by admin**, greyed out and non-editable for users.
- Admin sees an "Edit" mode toggle — when ON, all editable cells are editable. When OFF, the sheet is read-only for the admin (useful for reviewing).
- Admin dashboard shows all users' plans in a list with: user name, email, last commit message, last activity, quick "Open" button.

---

## UI DESIGN SYSTEM

Use Tailwind CSS. Design language: **clean financial/professional**.

- **Primary color:** `#1a3c5e` (dark navy)
- **Accent:** `#2563eb` (blue-600)
- **Background:** `#f8fafc`
- **Card background:** `#ffffff`
- **Text:** `#0f172a`
- **Muted text:** `#64748b`
- **Success:** `#16a34a`
- **Warning:** `#d97706`
- **Danger:** `#dc2626`

Fonts: Use `Inter` for body, `Cal Sans` or `DM Serif Display` for headings. Import from Google Fonts.

Sidebar nav width: 260px. Grid header sticky. Tabs styled like browser tabs with active underline.

---

## PERMISSIONS MATRIX

| Action | Admin | User |
|---|---|---|
| See all users' plans | ✅ | ❌ |
| Create plan for user | ✅ | ❌ |
| Edit any plan | ✅ | ❌ |
| Edit own plan | ✅ | ✅ |
| Edit Advisor Input (col E, Cash Flow) | ✅ | ❌ |
| Commit a version | ✅ | ✅ |
| View version history | ✅ | ✅ |
| Restore a version | ✅ | ❌ |

---

## ENVIRONMENT VARIABLES

```
# client/.env
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_API_URL=https://your-render-service.onrender.com

# server/.env
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
PORT=3001
```

---

## IMPLEMENTATION ORDER (follow this sequence)

1. **Supabase setup**: Create tables, RLS policies, enable Google OAuth.
2. **Backend**: Express server with auth middleware + all API routes.
3. **Template schema**: Define `templateSchema.ts` with all 6 sheets fully.
4. **Formula engine**: Implement `formulas.ts` with all financial functions + dependency graph.
5. **Auth flow**: Login page + Google OAuth + role-based redirect.
6. **SheetGrid component**: The core spreadsheet UI (cell rendering, editing, formula display).
7. **Plan Editor page**: Tabs + grid + auto-save draft + commit modal.
8. **Version history panel**: List commits + read-only snapshot viewer.
9. **Admin dashboard**: User list + create plan flow.
10. **User dashboard**: Plan card.
11. **Polish**: Indian number formatting, loading states, error toasts, responsive layout.

---

## CRITICAL IMPLEMENTATION NOTES

- **Do NOT use any third-party spreadsheet library** (no Handsontable, AG Grid, React Data Grid). Build the grid from scratch with divs/table.
- **Indian number formatting**: All currency values must display in Indian system: ₹1,23,45,678 — implement a custom `formatINR(n: number): string` utility.
- **The SIP formula (Goals sheet, col T)** uses an array formula in Excel. Implement it as an iterative JavaScript loop — do not try to replicate array formula syntax. The JS function must match the Excel output exactly.
- **Auto-save is a draft**, not a commit. The draft is the live working state. Commits are explicit user actions with a message.
- **Formula cells are never directly editable** by anyone. They always show the computed value.
- **Cross-sheet references**: The Goals sheet VLOOKUP (col K) reads from Net Worth sheet data. The formula engine must be able to pass data across sheets.
- All dates stored as ISO strings (`YYYY-MM-DD`). Display in `DD-MMM-YYYY` format (e.g. `15-Jan-2025`).
- Numbers stored as raw numbers in DB. Formatting is purely display-side.
