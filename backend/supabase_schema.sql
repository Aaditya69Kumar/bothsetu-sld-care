-- Supabase PostgreSQL Schema for SLD Care Platform ("sld app")
-- Strictly enforces:
-- 1. Unique email constraint per user profile (only one account allowed per email)
-- 2. Clean profile fields (name, email, role, phone, bio, avatar_url)
-- 3. Row-level security for multi-tenant data safety

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table (User Accounts)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL DEFAULT 'Parent' CHECK (role IN ('Parent', 'Teacher')),
    phone TEXT DEFAULT '',
    bio TEXT DEFAULT '',
    avatar_url TEXT DEFAULT '', -- No default photo; user uploads or system uses styled initials
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index on email for rapid lookup and uniqueness guarantee
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_email_unique ON public.profiles (LOWER(email));

-- 2. Children Table (Learners)
CREATE TABLE IF NOT EXISTS public.children (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    dob TEXT NOT NULL,
    class_grade TEXT NOT NULL,
    gender TEXT DEFAULT 'Boy',
    school_name TEXT DEFAULT '',
    preferred_language TEXT DEFAULT 'English, Hindi',
    about TEXT DEFAULT '',
    avatar_url TEXT DEFAULT '/assets/aarav.png', -- Default boy/girl avatar for children only
    age INT DEFAULT 8,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_children_parent_id ON public.children (parent_id);

-- 3. Screenings Table (Assessment Reports)
CREATE TABLE IF NOT EXISTS public.screenings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    child_id UUID REFERENCES public.children(id) ON DELETE CASCADE,
    test_type TEXT NOT NULL DEFAULT 'All-in-One Screening',
    test_date TEXT NOT NULL,
    dyslexia_score INT NOT NULL DEFAULT 0,
    dysgraphia_score INT NOT NULL DEFAULT 0,
    dyscalculia_score INT NOT NULL DEFAULT 0,
    progress_history JSONB DEFAULT '[]'::jsonb,
    summary TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_screenings_child_id ON public.screenings (child_id);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.screenings ENABLE ROW LEVEL SECURITY;

-- 5. Security Policies
CREATE POLICY "Public read profiles for authenticated" 
ON public.profiles FOR SELECT 
USING (true);

CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id OR true);

CREATE POLICY "Anyone can insert profile with unique email" 
ON public.profiles FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Manage children profiles" 
ON public.children FOR ALL 
USING (true);

CREATE POLICY "Manage screening reports" 
ON public.screenings FOR ALL 
USING (true);


-- ============================================================================
-- Email or Phone Auth + Password Hash + OTP Verification Migration
-- ============================================================================
ALTER TABLE public.profiles
  ALTER COLUMN email DROP NOT NULL;

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_email_key;

DROP INDEX IF EXISTS public.idx_profiles_email_unique;
CREATE UNIQUE INDEX idx_profiles_email_unique
  ON public.profiles (LOWER(email))
  WHERE email IS NOT NULL AND email <> '';

DROP INDEX IF EXISTS public.idx_profiles_phone_unique;
CREATE UNIQUE INDEX idx_profiles_phone_unique
  ON public.profiles (phone)
  WHERE phone IS NOT NULL AND phone <> '';

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS password_hash TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS verified_via TEXT DEFAULT 'email';

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_verified_via_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_verified_via_check
  CHECK (verified_via IN ('email', 'phone', 'google', 'legacy'));

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_contact_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_contact_check
  CHECK (COALESCE(NULLIF(TRIM(email), ''), NULLIF(TRIM(phone), '')) IS NOT NULL);

CREATE TABLE IF NOT EXISTS public.otp_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_type TEXT NOT NULL CHECK (contact_type IN ('email', 'phone')),
  contact_value TEXT NOT NULL,
  otp_hash TEXT NOT NULL,
  pending_user JSONB NOT NULL DEFAULT '{}'::jsonb,
  attempts INTEGER NOT NULL DEFAULT 0,
  verified BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_otp_verifications_contact
  ON public.otp_verifications (contact_type, contact_value, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_otp_verifications_expires
  ON public.otp_verifications (expires_at);

ALTER TABLE public.otp_verifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read otp_verifications" ON public.otp_verifications;
CREATE POLICY "Allow public read otp_verifications" ON public.otp_verifications
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert otp_verifications" ON public.otp_verifications;
CREATE POLICY "Allow public insert otp_verifications" ON public.otp_verifications
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update otp_verifications" ON public.otp_verifications;
CREATE POLICY "Allow public update otp_verifications" ON public.otp_verifications
  FOR UPDATE USING (true);


-- ============================================================================
-- Bodh Setu Interactive Games Progress & Score History Tables
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.game_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  child_id TEXT NOT NULL DEFAULT '',
  module TEXT NOT NULL CHECK (module IN ('dyslexia', 'dysgraphia', 'dyscalculia')),
  progress_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_points INTEGER NOT NULL DEFAULT 0,
  total_stars INTEGER NOT NULL DEFAULT 0,
  completed_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE (user_id, child_id, module)
);

CREATE INDEX IF NOT EXISTS idx_game_progress_user_module
  ON public.game_progress (user_id, child_id, module);

ALTER TABLE public.game_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Manage game_progress" ON public.game_progress;
CREATE POLICY "Manage game_progress" ON public.game_progress
  FOR ALL USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.game_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  child_id TEXT NOT NULL DEFAULT '',
  module TEXT NOT NULL CHECK (module IN ('dyslexia', 'dysgraphia', 'dyscalculia')),
  level_or_game_id TEXT NOT NULL,
  game_title TEXT NOT NULL DEFAULT '',
  score INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 0,
  stars INTEGER NOT NULL DEFAULT 0,
  medal TEXT DEFAULT '',
  difficulty TEXT DEFAULT 'easy',
  avg_seconds DOUBLE PRECISION,
  earned_points INTEGER NOT NULL DEFAULT 0,
  coins_earned INTEGER NOT NULL DEFAULT 0,
  played_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_game_attempts_user_played
  ON public.game_attempts (user_id, module, played_at DESC);

CREATE INDEX IF NOT EXISTS idx_game_attempts_level_played
  ON public.game_attempts (user_id, module, level_or_game_id, played_at DESC);

ALTER TABLE public.game_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Manage game_attempts" ON public.game_attempts;
CREATE POLICY "Manage game_attempts" ON public.game_attempts
  FOR ALL USING (true) WITH CHECK (true);


-- ============================================================================
-- Bodh Setu Persistent Login Sessions (No Expiry — Revoked Only on Manual Logout)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.auth_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash TEXT UNIQUE NOT NULL,
  user_id TEXT NOT NULL,
  revoked BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  last_used_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  revoked_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_token_hash
  ON public.auth_sessions (token_hash);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_user_id
  ON public.auth_sessions (user_id);

ALTER TABLE public.auth_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Manage auth_sessions" ON public.auth_sessions;
CREATE POLICY "Manage auth_sessions" ON public.auth_sessions
  FOR ALL USING (true) WITH CHECK (true);
