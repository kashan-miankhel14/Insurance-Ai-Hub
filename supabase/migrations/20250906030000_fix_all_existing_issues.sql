-- ===========================================
-- COMPREHENSIVE FIX FOR ALL EXISTING ISSUES
-- ===========================================
-- This migration fixes all existing database issues
-- Run this as part of the normal migration process

-- ===========================================
-- FIX 1: CREATE MISSING PROFILES FOR ALL EXISTING USERS
-- ===========================================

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
WHERE (au.raw_user_meta_data->>'role' = 'user' OR au.raw_user_meta_data->>'role' IS NULL)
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
-- FIX 3: FIX NULL STATUS COMPANIES
-- ===========================================

UPDATE company_profiles 
SET status = 'pending' 
WHERE status IS NULL OR status = '';

-- ===========================================
-- FIX 4: ENSURE ADMIN USER EXISTS
-- ===========================================
-- This creates an admin user if none exists
-- Replace 'admin@example.com' with your desired admin email

DO $$
DECLARE
    admin_email TEXT := 'admin@example.com'; -- Change this to your admin email
    admin_user_id UUID;
BEGIN
    -- Check if any admin exists
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE role = 'admin') THEN
        -- Check if the admin email exists in auth.users
        SELECT id INTO admin_user_id FROM auth.users WHERE email = admin_email;
        
        IF admin_user_id IS NOT NULL THEN
            -- Update existing user to admin
            UPDATE profiles SET role = 'admin' WHERE id = admin_user_id;
            RAISE NOTICE 'Updated existing user % to admin role', admin_email;
        ELSE
            RAISE NOTICE 'No admin user found. Please create a user with email % and run: UPDATE profiles SET role = ''admin'' WHERE email = ''%'';', admin_email, admin_email;
        END IF;
    ELSE
        RAISE NOTICE 'Admin user already exists';
    END IF;
END $$;

-- ===========================================
-- FIX 5: ENSURE ALL REQUIRED INSURANCE TYPES EXIST
-- ===========================================

INSERT INTO insurance_types (name, description) VALUES
('Auto Insurance', 'Protection for cars, trucks, motorcycles, and other road vehicles.'),
('Home Insurance', 'Covers damage to a house and its contents.'),
('Life Insurance', 'Provides a sum of money either on the death of the insured person or after a set period.'),
('Health Insurance', 'Covers medical expenses for illness, injury, and other health-related issues.'),
('Travel Insurance', 'Covers risks associated with traveling, such as medical expenses, trip cancellation, and lost luggage.'),
('Business Insurance', 'A broad category of coverages for businesses to protect against financial losses.'),
('Renters Insurance', 'Coverage for tenants to protect personal belongings and liability.'),
('Pet Insurance', 'Covers veterinary expenses for pets.'),
('Disability Insurance', 'Provides income if you become unable to work due to disability.'),
('Liability Insurance', 'Protects against claims resulting from injuries and damage to people and/or property.')
ON CONFLICT (name) DO NOTHING;

-- ===========================================
-- FIX 6: ENSURE STORAGE BUCKET EXISTS
-- ===========================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('blog-images', 'blog-images', true)
ON CONFLICT (id) DO NOTHING;

-- ===========================================
-- VERIFICATION AND LOGGING
-- ===========================================

DO $$
DECLARE
    profile_count INTEGER;
    company_count INTEGER;
    admin_count INTEGER;
    insurance_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO profile_count FROM profiles;
    SELECT COUNT(*) INTO company_count FROM company_profiles;
    SELECT COUNT(*) INTO admin_count FROM profiles WHERE role = 'admin';
    SELECT COUNT(*) INTO insurance_count FROM insurance_types;
    
    RAISE NOTICE '=== MIGRATION COMPLETED SUCCESSFULLY ===';
    RAISE NOTICE 'Total profiles: %', profile_count;
    RAISE NOTICE 'Total company profiles: %', company_count;
    RAISE NOTICE 'Admin users: %', admin_count;
    RAISE NOTICE 'Insurance types: %', insurance_count;
    RAISE NOTICE '=========================================';
    
    IF admin_count = 0 THEN
        RAISE NOTICE 'WARNING: No admin user found. Please create an admin user.';
    END IF;
END $$;
