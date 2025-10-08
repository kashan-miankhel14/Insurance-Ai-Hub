-- ===========================================
-- ADMIN USER SETUP MIGRATION
-- ===========================================
-- This migration helps set up the first admin user
-- Instructions: Replace 'your-email@example.com' with your actual admin email

-- ===========================================
-- INSTRUCTIONS FOR CUSTOMER:
-- ===========================================
-- 1. Replace 'your-email@example.com' below with your actual admin email
-- 2. Run this migration
-- 3. The user with that email will become an admin

-- ===========================================
-- ADMIN SETUP (CUSTOMIZE THIS)
-- ===========================================

-- Replace 'your-email@example.com' with your actual admin email
DO $$
DECLARE
    admin_email TEXT := 'insuranceaihub@gmail.com'; -- CHANGE THIS EMAIL
    admin_user_id UUID;
BEGIN
    -- Check if the email exists in auth.users
    SELECT id INTO admin_user_id FROM auth.users WHERE email = admin_email;
    
    IF admin_user_id IS NOT NULL THEN
        -- Update the user to admin role
        UPDATE profiles SET role = 'admin' WHERE id = admin_user_id;
        RAISE NOTICE 'User % has been promoted to admin role', admin_email;
    ELSE
        RAISE NOTICE 'User with email % not found in auth.users. Please sign up first, then run this migration again.', admin_email;
    END IF;
END $$;
