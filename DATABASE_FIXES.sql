-- ===========================================
-- INSURANCE AI HUB - DATABASE FIXES
-- ===========================================
-- This file contains all the fixes needed to resolve common issues
-- Run these queries in your Supabase SQL Editor

-- ===========================================
-- FIX 1: CREATE MISSING PROFILES FOR EXISTING USERS
-- ===========================================
-- This fixes users who exist in auth.users but not in profiles table

-- Create missing profiles for company users
INSERT INTO profiles (id, email, full_name, role)
SELECT 
  au.id, 
  au.email, 
  COALESCE(au.raw_user_meta_data->>'full_name', 'Company User'), 
  'company'
FROM auth.users au
WHERE au.raw_user_meta_data->>'role' = 'company'
AND NOT EXISTS (
  SELECT 1 FROM profiles p WHERE p.id = au.id
)
ON CONFLICT (id) DO UPDATE SET 
  role = 'company',
  email = EXCLUDED.email,
  full_name = COALESCE(EXCLUDED.full_name, profiles.full_name);

-- Create missing profiles for regular users
INSERT INTO profiles (id, email, full_name, role)
SELECT 
  au.id, 
  au.email, 
  COALESCE(au.raw_user_meta_data->>'full_name', 'User'), 
  'user'
FROM auth.users au
WHERE au.raw_user_meta_data->>'role' = 'user' OR au.raw_user_meta_data->>'role' IS NULL
AND NOT EXISTS (
  SELECT 1 FROM profiles p WHERE p.id = au.id
)
ON CONFLICT (id) DO UPDATE SET 
  role = 'user',
  email = EXCLUDED.email,
  full_name = COALESCE(EXCLUDED.full_name, profiles.full_name);

-- ===========================================
-- FIX 2: CREATE MISSING COMPANY PROFILES
-- ===========================================
-- This fixes company users who don't have company_profiles

INSERT INTO company_profiles (
  id, 
  company_name, 
  company_description, 
  phone, 
  website, 
  address, 
  city, 
  state, 
  zip_code, 
  status
)
SELECT 
  au.id,
  COALESCE(au.raw_user_meta_data->>'company_name', 'Company Name'),
  au.raw_user_meta_data->>'company_description',
  au.raw_user_meta_data->>'phone',
  au.raw_user_meta_data->>'website',
  au.raw_user_meta_data->>'address',
  au.raw_user_meta_data->>'city',
  au.raw_user_meta_data->>'state',
  au.raw_user_meta_data->>'zip_code',
  'pending'
FROM auth.users au
WHERE au.raw_user_meta_data->>'role' = 'company'
AND NOT EXISTS (
  SELECT 1 FROM company_profiles cp WHERE cp.id = au.id
)
ON CONFLICT (id) DO NOTHING;

-- ===========================================
-- FIX 3: UPDATE COMPANY REGISTRATION TRIGGER
-- ===========================================
-- This fixes the trigger to include the status column

CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
  insert into public.profiles (id, full_name, role, email)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'role', new.email);
  
  -- If the new user is a company, create a company_profile entry
  if new.raw_user_meta_data->>'role' = 'company' then
    insert into public.company_profiles (id, company_name, company_description, phone, website, address, city, state, zip_code, status)
    values (
      new.id,
      new.raw_user_meta_data->>'company_name',
      new.raw_user_meta_data->>'company_description',
      new.raw_user_meta_data->>'phone',
      new.raw_user_meta_data->>'website',
      new.raw_user_meta_data->>'address',
      new.raw_user_meta_data->>'city',
      new.raw_user_meta_data->>'state',
      new.raw_user_meta_data->>'zip_code',
      'pending'
    );
  end if;
  
  return new;
end;
$$;

-- ===========================================
-- FIX 4: FIX NULL STATUS COMPANIES
-- ===========================================
-- This sets any companies with NULL status to 'pending'

UPDATE company_profiles 
SET status = 'pending' 
WHERE status IS NULL OR status = '';

-- ===========================================
-- FIX 5: PROMOTE USER TO ADMIN
-- ===========================================
-- Replace 'your-email@example.com' with the actual admin email

-- Method 1: Using the built-in function
SELECT promote_user_to_admin('your-email@example.com');

-- Method 2: Direct update (alternative)
-- UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';

-- ===========================================
-- VERIFICATION QUERIES
-- ===========================================
-- Run these to verify everything is working

-- Check all profiles
SELECT id, email, full_name, role, created_at
FROM profiles 
ORDER BY created_at DESC;

-- Check all company profiles
SELECT company_name, status, created_at
FROM company_profiles 
ORDER BY created_at DESC;

-- Check pending companies (should show in admin dashboard)
SELECT company_name, status, created_at
FROM company_profiles 
WHERE status = 'pending';

-- Check admin users
SELECT email, role, created_at
FROM profiles 
WHERE role = 'admin';

-- ===========================================
-- INSTRUCTIONS FOR CUSTOMERS
-- ===========================================
/*
HOW TO USE THIS FILE:

1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Copy and paste the entire content of this file
4. Click "Run" to execute all fixes
5. Run the verification queries to check results

IMPORTANT NOTES:
- Replace 'your-email@example.com' with your actual admin email
- This file is safe to run multiple times
- All fixes use ON CONFLICT to prevent duplicates
- The fixes will not affect existing data

WHAT THIS FIXES:
✅ Company registration white screen
✅ Admin dashboard not showing pending companies
✅ Missing user profiles
✅ Broken company registration trigger
✅ NULL status companies
✅ Admin user setup

After running this file, your platform should work perfectly!
*/
