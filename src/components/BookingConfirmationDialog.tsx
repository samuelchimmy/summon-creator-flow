import { useState } from 'react';
import { useAccount, useSwitchChain, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits } from 'viem';
import { base } from 'wagmi/chains';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { USDC_ADDRESSES, ERC20_ABI } from '@/config/web3';
import { Loader2 } from 'lucide-react';

interface BookingConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  meetingSlot: {
    id: string;
    title: string;
    duration_minutes: number;
    price_usdc: number;
    creator_id: string;
  };
  creator: {
    full_name: string | null;
    avatar_url: string | null;
    wallet_address: string | null;
  };
}

export const BookingConfirmationDialog = ({
  open,
  onOpenChange,
  meetingSlot,
  creator,
}: BookingConfirmationDialogProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>();
  const { address, isConnected, chain } = useAccount();
  const { switchChain } = useSwitchChain();
  const { data: hash, writeContract, isPending: isWriting } = useWriteContract();
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash });

  const handlePayment = async () => {
    // Check wallet connection
    if (!isConnected || !address) {
      toast.error('Please connect your wallet first');
      return;
    }

    // Check if creator has wallet address
    if (!creator.wallet_address) {
      toast.error('Creator has not set up their wallet address');
      return;
    }

    // Check date selection
    if (!selectedDate) {
      toast.error('Please select a date for your meeting');
      return;
    }

    // Check network
    if (chain?.id !== base.id) {
      toast.info('Switching to Base network...');
      try {
        await switchChain({ chainId: base.id });
      } catch (error) {
        toast.error('Failed to switch network');
        return;
      }
    }

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('You must be logged in to book');
        return;
      }

      // Initiate USDC transfer
      const amountInUnits = parseUnits(meetingSlot.price_usdc.toString(), 6); // USDC has 6 decimals

      writeContract({
        address: USDC_ADDRESSES[base.id],
        abi: ERC20_ABI,
        functionName: 'transfer',
        args: [creator.wallet_address as `0x${string}`, amountInUnits],
        chain: base,
        account: address as `0x${string}`,
      });

      // Wait for transaction to complete
      toast.info('Processing payment...');
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment failed. Please try again.');
    }
  };

  // Handle successful transaction
  const handleTransactionSuccess = async () => {
    if (!hash) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Create booking record
      const { error } = await supabase.from('bookings').insert({
        meeting_slot_id: meetingSlot.id,
        creator_id: meetingSlot.creator_id,
        client_id: user.id,
        scheduled_at: selectedDate?.toISOString(),
        status: 'confirmed',
        payment_status: 'paid',
        transaction_hash: hash,
      });

      if (error) throw error;

      toast.success('Booking confirmed!');
      onOpenChange(false);
    } catch (error) {
      console.error('Booking creation error:', error);
      toast.error('Payment successful but booking failed. Please contact support.');
    }
  };

  // Trigger booking creation when transaction is confirmed
  if (hash && !isConfirming && !isWriting) {
    handleTransactionSuccess();
  }

  const isProcessing = isWriting || isConfirming;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Confirm Booking</DialogTitle>
          <DialogDescription>
            Review the details and complete payment to book your meeting
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Creator Info */}
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={creator.avatar_url || undefined} />
              <AvatarFallback>{creator.full_name?.[0] || '?'}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{creator.full_name}</p>
              <p className="text-sm text-muted-foreground">Creator</p>
            </div>
          </div>

          {/* Meeting Details */}
          <div className="space-y-2">
            <h4 className="font-medium">{meetingSlot.title}</h4>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Duration</span>
              <span>{meetingSlot.duration_minutes} minutes</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Price</span>
              <span className="font-semibold">{meetingSlot.price_usdc} USDC</span>
            </div>
          </div>

          {/* Date Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Select a date</label>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              disabled={(date) => date < new Date()}
              className="rounded-md border pointer-events-auto"
            />
          </div>

          {/* Payment Button */}
          <Button
            onClick={handlePayment}
            disabled={!selectedDate || isProcessing || !creator.wallet_address}
            className="w-full"
            size="lg"
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing Payment...
              </>
            ) : (
              `Pay ${meetingSlot.price_usdc} USDC and Confirm`
            )}
          </Button>

          {!creator.wallet_address && (
            <p className="text-xs text-destructive text-center">
              Creator needs to set up their wallet address before accepting bookings
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
