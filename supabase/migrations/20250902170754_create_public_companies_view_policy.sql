-- Enable RLS for company_profiles table
ALTER TABLE public.company_profiles ENABLE ROW LEVEL SECURITY;

-- Allow public read access for approved companies
CREATE POLICY "Allow public read access for approved companies"
ON public.company_profiles
FOR SELECT
USING (status = 'approved');

-- Allow users to update their own company profile
CREATE POLICY "Allow users to update their own company profile"
ON public.company_profiles
FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);
