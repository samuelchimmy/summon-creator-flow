import { useEffect, useState } from 'react';
import { useAppKitAccount } from '@reown/appkit/react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

/**
 * AuthListener bridges Reown wallet connections to Supabase profiles
 * Automatically creates or retrieves user profiles when wallet is connected
 */
export const AuthListener = () => {
  const { address, isConnected } = useAppKitAccount();
  const [lastAddress, setLastAddress] = useState<string | undefined>();

  useEffect(() => {
    const syncProfile = async () => {
      // Only sync when connected and address changes
      if (!isConnected || !address || address === lastAddress) {
        return;
      }

      try {
        console.log('Syncing profile for address:', address);
        
        // Fetch current auth session (if any) so we can link wallet to the authenticated profile
        const { data: { session } } = await supabase.auth.getSession();

        // Call the RPC function to get or create profile, linking to auth user when available
        const { data, error } = await supabase.rpc('get_or_create_profile', {
          p_wallet_address: address,
          p_auth_user_id: session?.user?.id ?? null
        });

        if (error) {
          console.error('Failed to sync profile:', error);
          toast.error('Failed to sync your profile. Please try again.');
          return;
        }

        console.log('Profile synced successfully:', data);
        setLastAddress(address);
        
      } catch (error) {
        console.error('Error syncing profile:', error);
        toast.error('An error occurred while syncing your profile.');
      }
    };

    syncProfile();
  }, [isConnected, address, lastAddress]);

  // This component doesn't render anything
  return null;
};
