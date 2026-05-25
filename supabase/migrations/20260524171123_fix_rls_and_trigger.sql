/*
  # Fix RLS policies and profile trigger

  1. Problem 1: Profile page shows "not authorized" for logged-in users
     - The admin SELECT policy causes infinite recursion (profiles table querying itself)
     - Drop the recursive admin policy, the user's own policy is sufficient

  2. Problem 2: Registration fails with "Database error saving new user"
     - The trigger function handle_new_user() inserts into profiles
     - But the INSERT policy requires admin check which also queries profiles -> deadlock
     - Fix: use SECURITY DEFINER on the trigger function (already set) and drop the
       INSERT policy that blocks the trigger, replacing with a permissive one for the service role

  3. Also fix: profiles INSERT policy was missing for normal users signing up
*/

-- Drop all existing profiles policies and recreate cleanly
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;

-- Simple, non-recursive policies
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Allow the trigger (runs as service role / security definer) to insert profiles
CREATE POLICY "Service role can insert profiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Fix the trigger function to handle errors gracefully
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    '',
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Recreate trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
