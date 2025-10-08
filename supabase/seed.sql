-- Seed data for the insurance_types table

-- Insert a comprehensive list of insurance types.
-- ON CONFLICT (name) DO NOTHING ensures that we don't create duplicates
-- or error out if the types already exist.
INSERT INTO public.insurance_types (name) VALUES
('Health Insurance'),
('Life Insurance'),
('Auto Insurance'),
('Homeowners Insurance'),
('Renters Insurance'),
('Disability Insurance'),
('Long-Term Care Insurance'),
('Critical Illness Insurance'),
('Dental Insurance'),
('Vision Insurance'),
('Travel Insurance'),
('Pet Insurance'),
('Business Insurance'),
('General Liability Insurance'),
('Professional Liability (E&O)'),
('Workers'' Compensation'),
('Commercial Auto Insurance'),
('Commercial Property Insurance'),
('Cyber Liability Insurance'),
('Umbrella Insurance'),
('Annuities'),
('Motorcycle Insurance'),
('Boat and Watercraft Insurance'),
('RV Insurance'),
('Flood Insurance'),
('Earthquake Insurance'),
('Identity Theft Insurance')
ON CONFLICT (name) DO NOTHING;
