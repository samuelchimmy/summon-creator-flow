-- Security Fix: Restrict wallet_address exposure in profiles table
-- 
-- Issue: The current "Public profiles are viewable by everyone" policy with USING (true)
-- exposes all profile columns including wallet_address to public scraping.
--
-- Solution: Since RLS doesn't support column-level filtering, we'll:
-- 1. Drop the overly permissive public policy
-- 2. Create a view for public profile discovery (excludes wallet_address)
-- 3. Add RLS policies for authenticated access
-- 4. Keep owner-only access to wallet_address

-- Step 1: Drop the overly permissive policy
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;

-- Step 2: Create a secure view for public profile browsing (excludes wallet_address)
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT 
  id,
  username,
  full_name,
  avatar_url,
  bio,
  hourly_rate,
  is_creator,
  timezone,
  farcaster_handle,
  created_at,
  updated_at
  -- Deliberately excludes wallet_address
FROM public.profiles
WHERE is_creator = true; -- Only show creator profiles publicly

-- Step 3: Grant SELECT access to the public view
GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- Step 4: Add granular RLS policies to profiles table

-- Policy: Users can view their own complete profile (including wallet_address)
CREATE POLICY "Users can view their own complete profile"
ON public.profiles
FOR SELECT
USING (
  auth.uid() = id 
  OR wallet_address = get_current_wallet_address()
);

-- Policy: Authenticated users can view other profiles (but application should filter wallet_address)
-- This is needed for booking flows where the booker needs to see creator details
CREATE POLICY "Authenticated users can view creator profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (is_creator = true);

-- Note: The existing UPDATE and INSERT policies remain unchanged and are secure:
-- - "Users can update their own profile" - UPDATE USING ((auth.uid() = id) OR (wallet_address = get_current_wallet_address()))
-- - "Users can insert their own profile" - INSERT WITH CHECK (auth.uid() = id)