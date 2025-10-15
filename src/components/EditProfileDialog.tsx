import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Settings } from "lucide-react";

interface EditProfileDialogProps {
  profile: {
    id: string;
    full_name: string | null;
    username: string | null;
    wallet_address?: string | null;
  };
  userEmail?: string;
  onProfileUpdated: () => void;
}

export function EditProfileDialog({ profile, userEmail, onProfileUpdated }: EditProfileDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fullName, setFullName] = useState(profile.full_name || "");
  const [username, setUsername] = useState(profile.username || "");
  const [email, setEmail] = useState(userEmail || "");

  // Reset form when dialog opens or profile changes
  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      setFullName(profile.full_name || "");
      setUsername(profile.username || "");
      setEmail(userEmail || "");
    }
  };

  const handleSave = async () => {
    if (!profile.id) {
      toast.error("Profile ID is missing. Please reconnect your wallet.");
      return;
    }

    try {
      setLoading(true);
      console.log('Updating profile with ID:', profile.id);
      console.log('New values:', { full_name: fullName, username });

      // Check if user has an active Supabase auth session
      const { data: { session } } = await supabase.auth.getSession();
      
      // Determine update strategy based on auth state
      let updateQuery = supabase
        .from('profiles')
        .update({
          full_name: fullName || null,
          username: username || null,
        });

      // If authenticated and session user matches profile, update by ID (most reliable)
      if (session?.user?.id && session.user.id === profile.id) {
        console.log('Updating by profile ID (authenticated user)');
        updateQuery = updateQuery.eq('id', profile.id);
      } 
      // Otherwise, use wallet_address (safe now with unique constraint)
      else if (profile.wallet_address) {
        console.log('Updating by wallet address (wallet-only auth)');
        updateQuery = updateQuery.eq('wallet_address', profile.wallet_address);
      } 
      // Fallback to ID if no wallet address
      else {
        console.log('Updating by profile ID (fallback)');
        updateQuery = updateQuery.eq('id', profile.id);
      }

      const { data, error: profileError } = await updateQuery
        .select()
        .maybeSingle();

      if (profileError) {
        console.error('Profile update error:', profileError);
        throw profileError;
      }

      if (!data) {
        console.error('No profile found to update.');
        throw new Error('No changes saved. Please reconnect and try again.');
      }

      console.log('Profile updated successfully:', data);

      // Update email if changed and user has auth account
      if (email && email !== userEmail) {
        const { error: emailError } = await supabase.auth.updateUser({
          email: email
        });
        if (emailError) {
          console.error('Email update error:', emailError);
          throw emailError;
        }
      }

      toast.success("Profile updated successfully");
      
      // Refresh profile data immediately
      onProfileUpdated();
      setOpen(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error("Failed to update profile: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings className="h-4 w-4" />
          Edit Profile
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
            />
          </div>
          {profile.wallet_address && (
            <div className="space-y-2">
              <Label htmlFor="wallet">Wallet Address</Label>
              <Input
                id="wallet"
                value={profile.wallet_address}
                disabled
                className="font-mono text-sm"
              />
            </div>
          )}
          {userEmail && (
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
              />
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
