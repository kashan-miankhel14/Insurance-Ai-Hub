-- Create the leads table to store customer inquiries for insurance companies.
CREATE TABLE public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    message TEXT,
    company_id UUID NOT NULL REFERENCES public.company_profiles(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    insurance_type_id UUID REFERENCES public.insurance_types(id) ON DELETE SET NULL,
    status TEXT DEFAULT 'new' NOT NULL
);

-- Add comments for clarity on key columns.
COMMENT ON TABLE public.leads IS 'Stores customer leads for insurance companies.';
COMMENT ON COLUMN public.leads.company_id IS 'The company this lead is for.';
COMMENT ON COLUMN public.leads.user_id IS 'The user who submitted the lead (if logged in).';
COMMENT ON COLUMN public.leads.insurance_type_id IS 'The type of insurance the customer is interested in.';
COMMENT ON COLUMN public.leads.status IS 'The status of the lead (e.g., new, contacted).';

-- Create the updated_at trigger for the leads table
CREATE OR REPLACE TRIGGER "update_leads_updated_at" 
BEFORE UPDATE ON "public"."leads" 
FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();

-- Grant permissions for the leads table
GRANT ALL ON TABLE "public"."leads" TO "anon";
GRANT ALL ON TABLE "public"."leads" TO "authenticated";
GRANT ALL ON TABLE "public"."leads" TO "service_role";

-- 1. Enable Row Level Security on the new table.
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- 2. Create a policy that allows anyone (including logged-out visitors) to create a new lead.
-- This is essential for capturing leads from new visitors.
CREATE POLICY "Allow anyone to create a lead"
ON public.leads
FOR INSERT
WITH CHECK (true);

-- 3. Create a policy that allows insurance companies to view ONLY the leads that are assigned to them.
-- Since company_profiles.id = user.id, we can directly check if the lead's company_id matches the user's id
CREATE POLICY "Allow companies to view their own leads"
ON public.leads
FOR SELECT
USING (
    company_id = auth.uid()
);

-- 4. Create a policy that allows companies to update the status of their own leads (e.g., from 'new' to 'contacted').
CREATE POLICY "Allow companies to update their own leads"
ON public.leads
FOR UPDATE
USING (
    company_id = auth.uid()
)
WITH CHECK (
    company_id = auth.uid()
);

-- 5. Create a policy that gives admins full, unrestricted access to all leads for management and oversight.
CREATE POLICY "Allow admin full access to leads"
ON public.leads
FOR ALL
USING (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
)
WITH CHECK (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
);
