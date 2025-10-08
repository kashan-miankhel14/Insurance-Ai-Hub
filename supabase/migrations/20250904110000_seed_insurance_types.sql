-- This migration seeds the insurance_types table with essential data.
-- It uses ON CONFLICT DO NOTHING to be idempotent, meaning it can be run multiple times
-- without creating duplicate entries or causing errors. This is crucial for a stable seeding process.

INSERT INTO public.insurance_types (name, description) VALUES
('Auto Insurance', 'Protection for cars, trucks, motorcycles, and other road vehicles.'),
('Home Insurance', 'Covers damage to a house and its contents.'),
('Life Insurance', 'Provides a sum of money either on the death of the insured person or after a set period.'),
('Health Insurance', 'Covers medical expenses for illness, injury, and other health-related issues.'),
('Travel Insurance', 'Covers risks associated with traveling, such as medical expenses, trip cancellation, and lost luggage.'),
('Business Insurance', 'A broad category of coverages for businesses to protect against financial losses.')
ON CONFLICT (name) DO NOTHING;
