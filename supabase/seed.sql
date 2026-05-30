-- ConnectHub Seed Database Script
-- Run this in your Supabase SQL editor after running schema.sql

-- Seed Service Categories
INSERT INTO public.service_categories (id, name, slug, icon, description) VALUES
('5ff6be0b-b184-406a-a226-5b430c6a8581', 'Plumbing', 'plumbing', 'Wrench', 'Leaking pipes, basin fix, drainage issues'),
('9ff6be0b-b184-406a-a226-5b430c6a8582', 'Electrical', 'electrical', 'Zap', 'Wiring, circuit breakers, lighting fixtures'),
('bff6be0b-b184-406a-a226-5b430c6a8583', 'Cleaning Services', 'cleaning', 'Sparkles', 'Home deep cleaning, sofa sanitization'),
('dff6be0b-b184-406a-a226-5b430c6a8584', 'Tutoring', 'tutoring', 'GraduationCap', 'K-12 math, sciences, and coding help'),
('eff6be0b-b184-406a-a226-5b430c6a8585', 'Pet Services', 'pet-services', 'Heart', 'Dog walking, pet grooming, and sitting'),
('fff6be0b-b184-406a-a226-5b430c6a8586', 'Technical Support', 'tech-support', 'Laptop', 'Wi-Fi setups, software issues, laptop repairs');

-- Note: User Profiles and Services cannot be fully seeded here
-- because they depend on auth.users UUIDs generated during Supabase SignUp.
-- Creating users through the UI or auth API will automatically run the trigger
-- and create the profile records which can then list services.
