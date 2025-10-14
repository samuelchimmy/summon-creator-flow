-- Add wallet_address column to profiles table for receiving payments
ALTER TABLE public.profiles ADD COLUMN wallet_address TEXT;

-- Add index for faster lookups
CREATE INDEX idx_profiles_wallet_address ON public.profiles(wallet_address);