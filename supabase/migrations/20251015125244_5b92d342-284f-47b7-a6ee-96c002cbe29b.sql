-- Fix RLS policy to allow wallet-only users to update their profiles
-- Drop the old policy
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Create new policy that checks both auth.uid() AND wallet_address
CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (
  auth.uid() = id 
  OR 
  wallet_address IN (
    SELECT address 
    FROM unnest(ARRAY[current_setting('request.headers', true)::json->>'x-wallet-address']) AS address
  )
);

-- Better approach: Create a helper function to get current wallet from JWT
CREATE OR REPLACE FUNCTION public.get_current_wallet_address()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COALESCE(
    auth.jwt()->>'wallet_address',
    current_setting('request.jwt.claims', true)::json->>'wallet_address'
  );
$$;

-- Update the policy to use the helper function
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (
  auth.uid() = id
  OR wallet_address = public.get_current_wallet_address()
);