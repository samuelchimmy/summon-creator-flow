-- Step 1: Deduplicate profiles by wallet_address
-- For each wallet_address with multiple profiles, keep the oldest one and merge data

DO $$
DECLARE
  duplicate_wallet TEXT;
  canonical_id UUID;
  duplicate_ids UUID[];
BEGIN
  -- Loop through each wallet_address that has duplicates
  FOR duplicate_wallet IN 
    SELECT wallet_address 
    FROM public.profiles 
    WHERE wallet_address IS NOT NULL
    GROUP BY wallet_address 
    HAVING COUNT(*) > 1
  LOOP
    -- Get the canonical profile (oldest by created_at)
    SELECT id INTO canonical_id
    FROM public.profiles
    WHERE wallet_address = duplicate_wallet
    ORDER BY created_at ASC, id ASC
    LIMIT 1;

    -- Get all duplicate IDs (excluding canonical)
    SELECT ARRAY_AGG(id) INTO duplicate_ids
    FROM public.profiles
    WHERE wallet_address = duplicate_wallet
      AND id != canonical_id;

    -- Update meeting_slots to point to canonical profile
    UPDATE public.meeting_slots
    SET creator_id = canonical_id
    WHERE creator_id = ANY(duplicate_ids);

    -- Update bookings creator_id to point to canonical profile
    UPDATE public.bookings
    SET creator_id = canonical_id
    WHERE creator_id = ANY(duplicate_ids);

    -- Update bookings client_id to point to canonical profile
    UPDATE public.bookings
    SET client_id = canonical_id
    WHERE client_id = ANY(duplicate_ids);

    -- Delete duplicate profiles
    DELETE FROM public.profiles
    WHERE id = ANY(duplicate_ids);

    RAISE NOTICE 'Deduplicated wallet % - kept profile %, removed % duplicates', 
      duplicate_wallet, canonical_id, array_length(duplicate_ids, 1);
  END LOOP;
END $$;

-- Step 2: Create unique index on wallet_address (only for non-null values)
CREATE UNIQUE INDEX IF NOT EXISTS unique_profiles_wallet 
ON public.profiles (wallet_address) 
WHERE wallet_address IS NOT NULL;