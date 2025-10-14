import { useState } from "react";
import { useAppKit, useAppKitAccount } from '@reown/appkit/react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, Clock, DollarSign, Users } from "lucide-react";
import { BookingConfirmationDialog } from "@/components/BookingConfirmationDialog";

interface MeetingCardProps {
  meetingSlot: {
    id: string;
    title: string;
    duration_minutes: number;
    price_usdc: number;
    meeting_type: string;
    creator_id: string;
  };
  creator: {
    full_name: string | null;
    avatar_url: string | null;
    farcaster_handle: string | null;
    wallet_address: string | null;
  };
}

const MeetingCard = ({ meetingSlot, creator }: MeetingCardProps) => {
  const { open } = useAppKit();
  const { isConnected } = useAppKitAccount();
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleBookClick = () => {
    if (!isConnected) {
      // Open wallet connection modal if not connected
      open();
    } else {
      // Open booking dialog if connected
      setDialogOpen(true);
    }
  };

  return (
    <>
      <Card className="p-6 bg-gradient-card border-border/50 shadow-card hover:shadow-glow/20 transition-all duration-300 group">
        <div className="space-y-4">
          {/* Creator Info */}
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 ring-2 ring-primary/20">
              <AvatarImage src={creator.avatar_url || undefined} alt={creator.full_name || 'Creator'} />
              <AvatarFallback className="bg-secondary text-foreground font-medium">
                {creator.full_name?.split(' ').map(n => n[0]).join('') || '?'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-foreground">{creator.full_name || 'Anonymous'}</p>
              {creator.farcaster_handle && (
                <p className="text-sm text-muted-foreground">@{creator.farcaster_handle}</p>
              )}
            </div>
          </div>

          {/* Meeting Title */}
          <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-smooth">
            {meetingSlot.title}
          </h3>

          {/* Meeting Details */}
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {meetingSlot.duration_minutes} min
            </div>
            <div className="flex items-center gap-1">
              <DollarSign className="h-4 w-4" />
              {meetingSlot.price_usdc} USDC
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              1-on-1
            </div>
          </div>

          {/* Type Badge */}
          <div className="flex flex-wrap gap-2">
            <Badge
              variant="secondary"
              className="text-xs bg-secondary/50 text-muted-foreground hover:bg-secondary"
            >
              {meetingSlot.meeting_type}
            </Badge>
          </div>

          {/* Book Button */}
          <Button 
            variant="default"
            className="w-full"
            onClick={handleBookClick}
          >
            <Calendar className="h-4 w-4" />
            {isConnected ? 'Book Meeting' : 'Connect to Book'}
          </Button>
        </div>
      </Card>

      <BookingConfirmationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        meetingSlot={meetingSlot}
        creator={creator}
      />
    </>
  );
};

export default MeetingCard;
