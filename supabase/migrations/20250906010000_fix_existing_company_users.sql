-- Fix existing company users who may have failed registration due to the trigger issue
-- This creates missing profiles and company_profiles for users who exist in auth.users but not in profiles

-- First, create missing profiles for company users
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

-- Then, create missing company_profiles for company users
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
