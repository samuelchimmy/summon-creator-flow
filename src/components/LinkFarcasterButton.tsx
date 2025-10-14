import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { farcaster } from '@/lib/farcaster';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface LinkFarcasterButtonProps {
  userId: string;
  currentHandle?: string | null;
  onLinked?: () => void;
}

export const LinkFarcasterButton = ({
  userId,
  currentHandle,
  onLinked,
}: LinkFarcasterButtonProps) => {
  const [isLinking, setIsLinking] = useState(false);

  const handleLinkFarcaster = async () => {
    setIsLinking(true);
    try {
      // Get Farcaster user identity
      const fcUser = await farcaster.getCurrentUser();

      if (!fcUser) {
        toast.error('Unable to access Farcaster identity. Make sure you are using Summon within the Farcaster app.');
        return;
      }

      // Update profile with Farcaster data
      const { error } = await supabase
        .from('profiles')
        .update({
          farcaster_handle: fcUser.username,
          avatar_url: fcUser.pfpUrl || undefined,
        })
        .eq('id', userId);

      if (error) throw error;

      toast.success(`Successfully linked to @${fcUser.username}!`);
      onLinked?.();
    } catch (error) {
      console.error('Failed to link Farcaster:', error);
      toast.error('Failed to link Farcaster account');
    } finally {
      setIsLinking(false);
    }
  };

  if (currentHandle) {
    return (
      <Button variant="outline" disabled>
        Linked as @{currentHandle}
      </Button>
    );
  }

  return (
    <Button
      onClick={handleLinkFarcaster}
      disabled={isLinking}
      variant="default"
    >
      {isLinking ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Linking...
        </>
      ) : (
        'Link Farcaster Account'
      )}
    </Button>
  );
};
