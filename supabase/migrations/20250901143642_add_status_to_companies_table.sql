-- Add a 'status' column to the company_profiles table to manage approvals.
-- Possible values: 'pending', 'approved', 'rejected'.

ALTER TABLE public.company_profiles
ADD COLUMN status TEXT DEFAULT 'pending' NOT NULL;
