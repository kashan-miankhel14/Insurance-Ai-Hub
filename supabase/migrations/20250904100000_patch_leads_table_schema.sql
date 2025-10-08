-- This migration "patches" the existing 'leads' table to match the new required schema.
-- It adds the new customer columns and removes old, unused ones from a previous schema version.

-- Add the new columns required by the application code.
ALTER TABLE public.leads
ADD COLUMN IF NOT EXISTS customer_name TEXT,
ADD COLUMN IF NOT EXISTS customer_email TEXT;

-- Make the new columns NOT NULL after adding them, and ensure message is nullable.
ALTER TABLE public.leads
ALTER COLUMN customer_name SET NOT NULL,
ALTER COLUMN customer_email SET NOT NULL,
ALTER COLUMN message DROP NOT NULL;

-- Drop the old, now unused columns from the previous schema.
ALTER TABLE public.leads
DROP COLUMN IF EXISTS inquiry_type,
DROP COLUMN IF EXISTS contact_phone,
DROP COLUMN IF EXISTS preferred_contact_time,
DROP COLUMN IF EXISTS priority,
DROP COLUMN IF EXISTS admin_notes,
DROP COLUMN IF EXISTS updated_at;
