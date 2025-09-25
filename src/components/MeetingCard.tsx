import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, Clock, DollarSign, Users } from "lucide-react";

interface MeetingCardProps {
  title: string;
  creator: {
    name: string;
    avatar?: string;
    handle: string;
  };
  duration: string;
  price: string;
  currency: string;
  available: boolean;
  tags?: string[];
}

const MeetingCard = ({ title, creator, duration, price, currency, available, tags }: MeetingCardProps) => {
  return (
    <Card className="p-6 bg-gradient-card border-border/50 shadow-card hover:shadow-glow/20 transition-all duration-300 group">
      <div className="space-y-4">
        {/* Creator Info */}
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 ring-2 ring-primary/20">
            <AvatarImage src={creator.avatar} alt={creator.name} />
            <AvatarFallback className="bg-secondary text-foreground font-medium">
              {creator.name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-foreground">{creator.name}</p>
            <p className="text-sm text-muted-foreground">@{creator.handle}</p>
          </div>
        </div>

        {/* Meeting Title */}
        <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-smooth">
          {title}
        </h3>

        {/* Meeting Details */}
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {duration}
          </div>
          <div className="flex items-center gap-1">
            <DollarSign className="h-4 w-4" />
            {price} {currency}
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            1-on-1
          </div>
        </div>

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="text-xs bg-secondary/50 text-muted-foreground hover:bg-secondary"
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Book Button */}
        <Button 
          variant={available ? "default" : "secondary"} 
          className="w-full"
          disabled={!available}
        >
          <Calendar className="h-4 w-4" />
          {available ? "Book Meeting" : "Currently Unavailable"}
        </Button>
      </div>
    </Card>
  );
};

export default MeetingCard;