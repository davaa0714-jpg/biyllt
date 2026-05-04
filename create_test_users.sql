-- Create test users for the application
-- These users need to exist to match the hardcoded user IDs in the app

-- First, ensure the auth.users have the right IDs (this requires database access)
-- Note: Supabase auth.users IDs are determined by auth, so we just add to public.users

-- Insert test director (ID 1)
INSERT INTO public.users (id, email, name, role) 
VALUES (1, 'director@example.com', 'Директор Батаа', 'director')
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  updated_at = now();

-- Insert test manager (ID 2)
INSERT INTO public.users (id, email, name, role) 
VALUES (2, 'manager@example.com', 'Менежер Тугс', 'manager')
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  updated_at = now();

-- Insert additional test users
INSERT INTO public.users (id, email, name, role) 
VALUES (3, 'employee1@example.com', 'Ажилтан Ням', 'employee')
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  updated_at = now();

INSERT INTO public.users (id, email, name, role) 
VALUES (4, 'employee2@example.com', 'Ажилтан Болд', 'employee')
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  updated_at = now();

INSERT INTO public.users (id, email, name, role) 
VALUES (5, 'employee3@example.com', 'Ажилтан Сарай', 'employee')
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  updated_at = now();

-- Create a test team
INSERT INTO public.teams (team_code, name, lead_user_id, is_active)
VALUES ('TEAM001', 'Тестийн баг', 2, true)
ON CONFLICT (team_code) DO NOTHING;

-- Add test users to the team
INSERT INTO public.team_members (team_id, user_id, team_role)
SELECT t.id, u.id, 'member'
FROM public.teams t, public.users u
WHERE t.team_code = 'TEAM001' 
  AND u.id IN (3, 4, 5)
ON CONFLICT (team_id, user_id) DO NOTHING;
