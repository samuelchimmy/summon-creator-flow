import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { farcaster } from '@/lib/farcaster';
import { toast } from 'sonner';
import { Share2, Loader2 } from 'lucide-react';

interface ShareMeetingButtonProps {
  meetingSlot: {
    id: string;
    title: string;
    duration_minutes: number;
    price_usdc: number;
  };
  creatorUsername?: string;
}

export const ShareMeetingButton = ({
  meetingSlot,
  creatorUsername,
}: ShareMeetingButtonProps) => {
  const [isSharing, setIsSharing] = useState(false);

  const handleShare = async () => {
    setIsSharing(true);
    try {
      const appUrl = window.location.origin;
      const meetingUrl = `${appUrl}/meeting/${meetingSlot.id}`;

      const castText = `Ready to connect? I just opened up a new meeting slot on Summon!\n\n✨ ${meetingSlot.title}\n\n📅 ${meetingSlot.duration_minutes} minutes\n💰 ${meetingSlot.price_usdc} USDC\n\nBook a time with me here:`;

      const result = await farcaster.shareUrl(meetingUrl, castText);

      if (result.success) {
        toast.success('Opening Warpcast to share...');
      } else {
        throw new Error('Failed to open share dialog');
      }
    } catch (error) {
      console.error('Failed to share:', error);
      toast.error('Failed to share on Farcaster. Make sure you are using Summon within the Farcaster app.');
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Button
      onClick={handleShare}
      disabled={isSharing}
      variant="outline"
      size="sm"
    >
      {isSharing ? (
        <>
          <Loader2 className="mr-2 h-3 w-3 animate-spin" />
          Sharing...
        </>
      ) : (
        <>
          <Share2 className="mr-2 h-3 w-3" />
          Share on Farcaster
        </>
      )}
    </Button>
  );
};
