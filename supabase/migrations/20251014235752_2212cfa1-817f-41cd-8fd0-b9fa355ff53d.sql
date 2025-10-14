-- Remove the foreign key constraint from profiles to auth.users
-- This allows profiles to exist independently for wallet-only users
ALTER TABLE public.profiles 
DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- Add an index on wallet_address for better query performance
CREATE INDEX IF NOT EXISTS idx_profiles_wallet_address 
ON public.profiles(wallet_address);

-- Make sure wallet_address has a unique constraint
ALTER TABLE public.profiles 
DROP CONSTRAINT IF EXISTS profiles_wallet_address_key;

ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_wallet_address_key 
UNIQUE (wallet_address);