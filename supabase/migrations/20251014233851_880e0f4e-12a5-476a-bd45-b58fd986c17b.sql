-- Create a secure function to get or create a profile based on wallet address
CREATE OR REPLACE FUNCTION public.get_or_create_profile(
  p_wallet_address TEXT,
  p_auth_user_id UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile_id UUID;
BEGIN
  -- First, try to find existing profile by wallet address
  SELECT id INTO v_profile_id
  FROM public.profiles
  WHERE wallet_address = p_wallet_address;
  
  -- If profile exists, return its ID
  IF v_profile_id IS NOT NULL THEN
    RETURN v_profile_id;
  END IF;
  
  -- If we have an auth user ID, check if they already have a profile
  IF p_auth_user_id IS NOT NULL THEN
    SELECT id INTO v_profile_id
    FROM public.profiles
    WHERE id = p_auth_user_id;
    
    -- If profile exists, update it with the wallet address
    IF v_profile_id IS NOT NULL THEN
      UPDATE public.profiles
      SET wallet_address = p_wallet_address,
          updated_at = NOW()
      WHERE id = v_profile_id;
      
      RETURN v_profile_id;
    END IF;
  END IF;
  
  -- If no profile exists, create a new one
  -- Use auth user ID if provided, otherwise generate new UUID
  v_profile_id := COALESCE(p_auth_user_id, gen_random_uuid());
  
  INSERT INTO public.profiles (
    id,
    wallet_address,
    username,
    created_at,
    updated_at
  ) VALUES (
    v_profile_id,
    p_wallet_address,
    SUBSTRING(p_wallet_address, 1, 8), -- Use first 8 chars of address as default username
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE
  SET wallet_address = p_wallet_address,
      updated_at = NOW();
  
  RETURN v_profile_id;
END;
$$;