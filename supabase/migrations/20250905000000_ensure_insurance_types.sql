-- This migration ensures the insurance_types table is properly populated
-- It uses ON CONFLICT DO NOTHING to be idempotent and avoid errors

-- First, make sure we have the insurance_types table with proper constraints
CREATE TABLE IF NOT EXISTS public.insurance_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Then insert the standard insurance types
INSERT INTO public.insurance_types (name, description) VALUES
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

-- For debugging, log the count
DO $$
DECLARE
    type_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO type_count FROM public.insurance_types;
    RAISE NOTICE 'Number of insurance types after migration: %', type_count;
END $$;
