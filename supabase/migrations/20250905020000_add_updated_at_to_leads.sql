-- Add updated_at column to the leads table
-- This fixes the error "record new has field updated_at" when updating lead status
-- The trigger update_leads_updated_at expects this column to exist

ALTER TABLE public.leads 
ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now());

-- Add a comment for clarity
COMMENT ON COLUMN public.leads.updated_at IS 'Timestamp when the lead was last updated.';
