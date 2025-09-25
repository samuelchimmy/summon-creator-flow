import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar as CalendarIcon, Clock, DollarSign, Plus } from "lucide-react";

const SchedulingForm = () => {
  const [meetingType, setMeetingType] = useState("");
  const [duration, setDuration] = useState("");
  const [price, setPrice] = useState("");

  const durations = [
    { value: "10", label: "10 minutes", price: "5" },
    { value: "15", label: "15 minutes", price: "10" },
    { value: "30", label: "30 minutes", price: "25" },
    { value: "60", label: "1 hour", price: "50" },
    { value: "120", label: "2 hours", price: "100" },
  ];

  return (
    <Card className="p-8 bg-gradient-card border-border/50 shadow-card max-w-2xl mx-auto">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-foreground">Create Meeting Slot</h2>
          <p className="text-muted-foreground">Set up your availability and pricing</p>
        </div>

        <div className="grid gap-6">
          {/* Meeting Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-foreground font-medium">Meeting Title</Label>
            <Input
              id="title"
              placeholder="Quick Chat, Portfolio Review, Strategy Session..."
              className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-foreground font-medium">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe what this meeting is about and what participants can expect..."
              className="bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground resize-none"
              rows={3}
            />
          </div>

          {/* Duration & Price */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="duration" className="text-foreground font-medium">Duration</Label>
              <Select value={duration} onValueChange={(value) => {
                setDuration(value);
                const selectedDuration = durations.find(d => d.value === value);
                if (selectedDuration) setPrice(selectedDuration.price);
              }}>
                <SelectTrigger className="bg-secondary/50 border-border/50 text-foreground">
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  {durations.map((dur) => (
                    <SelectItem key={dur.value} value={dur.value}>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        {dur.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price" className="text-foreground font-medium">Price (USDC)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="price"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="25"
                  className="pl-9 bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
                />
              </div>
            </div>
          </div>

          {/* Meeting Type */}
          <div className="space-y-2">
            <Label htmlFor="type" className="text-foreground font-medium">Meeting Type</Label>
            <Select value={meetingType} onValueChange={setMeetingType}>
              <SelectTrigger className="bg-secondary/50 border-border/50 text-foreground">
                <SelectValue placeholder="Select meeting type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="consultation">Consultation</SelectItem>
                <SelectItem value="portfolio-review">Portfolio Review</SelectItem>
                <SelectItem value="strategy-session">Strategy Session</SelectItem>
                <SelectItem value="collaboration">Collaboration</SelectItem>
                <SelectItem value="mentorship">Mentorship</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1">
              <CalendarIcon className="h-4 w-4" />
              Save as Draft
            </Button>
            <Button variant="hero" className="flex-1">
              <Plus className="h-4 w-4" />
              Create Meeting Slot
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default SchedulingForm;