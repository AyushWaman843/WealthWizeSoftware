# FinPlan - Supabase Database Schema

## Setup Instructions

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the following SQL commands in order:

## 1. Create Tables

```sql
-- Profiles (one per auth user)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Financial plan templates (one per user, created by admin)
CREATE TABLE financial_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Version snapshots (commits)
CREATE TABLE plan_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES financial_plans(id) ON DELETE CASCADE,
  committed_by UUID NOT NULL REFERENCES profiles(id),
  commit_message TEXT NOT NULL,
  snapshot JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Current draft state (live working copy, auto-saved)
CREATE TABLE plan_drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES financial_plans(id) ON DELETE CASCADE,
  data JSONB NOT NULL,
  last_saved_by UUID REFERENCES profiles(id),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(plan_id)
);
```

## 2. Enable Row Level Security (RLS)

```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE plan_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE plan_drafts ENABLE ROW LEVEL SECURITY;
```

## 3. RLS Policies for Profiles

```sql
-- Users can read their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Admins can read all profiles
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

## 4. RLS Policies for Financial Plans

```sql
-- Users can read their own plans
CREATE POLICY "Users can view own plans"
  ON financial_plans FOR SELECT
  USING (user_id = auth.uid());

-- Admins can read all plans
CREATE POLICY "Admins can view all plans"
  ON financial_plans FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Only admins can create plans
CREATE POLICY "Only admins can create plans"
  ON financial_plans FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

## 5. RLS Policies for Plan Versions

```sql
-- Users can read versions of their own plans
CREATE POLICY "Users can view own plan versions"
  ON plan_versions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM financial_plans
      WHERE id = plan_versions.plan_id
      AND user_id = auth.uid()
    )
  );

-- Admins can read all versions
CREATE POLICY "Admins can view all versions"
  ON plan_versions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Users and admins can create versions for their accessible plans
CREATE POLICY "Users can create versions for own plans"
  ON plan_versions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM financial_plans
      WHERE id = plan_versions.plan_id
      AND (user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
      ))
    )
  );
```

## 6. RLS Policies for Plan Drafts

```sql
-- Users can read their own plan drafts
CREATE POLICY "Users can view own plan drafts"
  ON plan_drafts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM financial_plans
      WHERE id = plan_drafts.plan_id
      AND user_id = auth.uid()
    )
  );

-- Admins can read all drafts
CREATE POLICY "Admins can view all drafts"
  ON plan_drafts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Users can update their own plan drafts
CREATE POLICY "Users can update own plan drafts"
  ON plan_drafts FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM financial_plans
      WHERE id = plan_drafts.plan_id
      AND user_id = auth.uid()
    )
  );

-- Admins can update all drafts
CREATE POLICY "Admins can update all drafts"
  ON plan_drafts FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Allow insert for drafts
CREATE POLICY "Users can create drafts for own plans"
  ON plan_drafts FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM financial_plans
      WHERE id = plan_drafts.plan_id
      AND (user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
      ))
    )
  );
```

## 7. Create Function to Auto-Create Profile on Signup

```sql
-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    'user'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call function on new user
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

## 8. Enable Google OAuth

1. In Supabase Dashboard, go to Authentication > Providers
2. Enable Google provider
3. Add your Google OAuth Client ID and Secret
4. Add authorized redirect URL: `https://your-project.supabase.co/auth/v1/callback`

## Notes

- To make a user an admin, manually update their role in the profiles table:
  ```sql
  UPDATE profiles SET role = 'admin' WHERE email = 'admin@example.com';
  ```
- The first user to sign up will be a regular user by default
- All financial data is stored in JSONB format for flexibility
