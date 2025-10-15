import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAppKitAccount, useDisconnect } from '@reown/appkit/react';
import { LinkFarcasterButton } from "@/components/LinkFarcasterButton";
import { ShareMeetingButton } from "@/components/ShareMeetingButton";
import { EditProfileDialog } from "@/components/EditProfileDialog";
import { 
  Calendar, 
  Plus, 
  DollarSign, 
  Clock, 
  LogOut,
  User,
  Edit,
  Home
} from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database['public']['Tables']['profiles']['Row'];
type MeetingSlot = Database['public']['Tables']['meeting_slots']['Row'];
type BookingData = {
  id: string;
  creator_id: string;
  client_id: string;
  scheduled_at: string;
  status: string;
  payment_status: string;
  meeting_slots?: {
    title: string;
    duration_minutes: number;
    price_usdc: number;
  };
};

interface DashboardProps {
  user: any;
  onSignOut: () => void;
}

const Dashboard = ({ user, onSignOut }: DashboardProps) => {
  const { address } = useAppKitAccount();
  const { disconnect } = useDisconnect();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authUser, setAuthUser] = useState<any>(null);
  const [meetingSlots, setMeetingSlots] = useState<MeetingSlot[]>([]);
  const [bookings, setBookings] = useState<BookingData[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const getAuthUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setAuthUser(session?.user ?? null);
    };
    getAuthUser();
  }, []);

  useEffect(() => {
    fetchUserData();
  }, [address, authUser]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      console.log('Fetching user data. Address:', address, 'Auth User:', authUser?.id);
      
      let profileData = null;
      let userId = null;

      // Ensure a single canonical profile exists and link wallet to auth profile
      if (address) {
        console.log('Ensuring profile exists via RPC get_or_create_profile');
        const { data: profileId, error: rpcError } = await supabase.rpc('get_or_create_profile', {
          p_wallet_address: address,
          p_auth_user_id: authUser?.id ?? null,
        });
        
        if (rpcError) {
          console.error('RPC get_or_create_profile error:', rpcError);
          toast({
            title: "Error",
            description: "Failed to sync profile. Please reconnect your wallet.",
            variant: "destructive",
          });
        } else if (profileId) {
          console.log('RPC returned profile id:', profileId);
          // If authenticated, read from protected table; otherwise, use public view
          if (authUser?.id) {
            const { data, error } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', profileId)
              .maybeSingle();

            if (error) {
              console.error('Error fetching profile by id from RPC (auth):', error);
            } else if (data) {
              console.log('Profile fetched from RPC (auth):', data);
              profileData = data;
              userId = data.id;
            }
          } else {
            const { data, error } = await supabase
              .from('public_profiles')
              .select('*')
              .eq('id', profileId)
              .maybeSingle();

            if (error) {
              console.error('Error fetching profile from public view:', error);
            } else if (data) {
              const merged = { ...data, wallet_address: address } as Profile;
              console.log('Public profile fetched, merged with wallet:', merged);
              profileData = merged;
              userId = merged.id as unknown as string;
            }
          }
        }
      }

      // Fallback: if still no profile and we have an auth user, fetch by auth user id
      if (!profileData && authUser) {
        console.log('Fetching profile by auth user ID as fallback:', authUser.id);
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .maybeSingle();
        
        if (error) {
          console.error('Error fetching profile by auth user (fallback):', error);
        } else if (data) {
          console.log('Profile fetched by auth user:', data);
          profileData = data;
          userId = authUser.id;
        }
      }

      console.log('Final profile data:', profileData);
      
      if (!profileData) {
        toast({
          title: "Profile Error",
          description: "Could not load your profile. Please try reconnecting your wallet.",
          variant: "destructive",
        });
      }
      
      setProfile(profileData);

      if (!userId) {
        setLoading(false);
        return;
      }

      // Fetch meeting slots if user is a creator
      if (profileData?.is_creator) {
        const { data: slotsData, error: slotsError } = await supabase
          .from('meeting_slots')
          .select('*')
          .eq('creator_id', userId)
          .order('created_at', { ascending: false });

        if (slotsError) throw slotsError;
        setMeetingSlots(slotsData || []);
      }

      // Fetch bookings with proper joins
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select(`
          id,
          creator_id,
          client_id,
          scheduled_at,
          status,
          payment_status,
          meeting_slots!inner(title, duration_minutes, price_usdc)
        `)
        .or(`creator_id.eq.${userId},client_id.eq.${userId}`)
        .order('created_at', { ascending: false });

      if (bookingsError) throw bookingsError;
      setBookings(bookingsData || []);
      
    } catch (error) {
      console.error('Error in fetchUserData:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleCreatorMode = async () => {
    if (!profile?.id) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_creator: !profile.is_creator })
        .eq('id', profile.id);

      if (error) throw error;

      setProfile({ ...profile, is_creator: !profile.is_creator });
      
      toast({
        title: "Success",
        description: `${!profile.is_creator ? 'Enabled' : 'Disabled'} creator mode`,
      });
      
      // Refetch data to show/hide creator features
      fetchUserData();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update creator mode",
        variant: "destructive",
      });
    }
  };

  const handleSignOut = async () => {
    // Disconnect wallet if connected
    if (address) {
      disconnect();
    }
    
    // Sign out from Supabase auth
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Error",
        description: "Failed to sign out",
        variant: "destructive",
      });
    } else {
      onSignOut();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur">
        <div className="container flex h-14 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-smooth">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary">
              <span className="text-lg font-bold text-foreground">S</span>
            </div>
            <h1 className="text-lg font-bold text-foreground">Summon</h1>
          </Link>

          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" asChild>
              <Link to="/">
                <Home className="h-4 w-4" />
                Home
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={toggleCreatorMode}>
              <User className="h-4 w-4" />
              {profile?.is_creator ? 'Disable Creator' : 'Become Creator'}
            </Button>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Welcome Section */}
        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">
              Welcome back, {profile?.full_name || profile?.username}!
            </h2>
            <p className="text-muted-foreground">
              {profile?.is_creator 
                ? "Manage your meetings and grow your creator business" 
                : "Book meetings with top creators in the Farcaster ecosystem"
              }
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 bg-gradient-card border-border/50 shadow-card">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Bookings</p>
                  <p className="text-xl font-bold text-foreground">{bookings.length}</p>
                </div>
              </div>
            </Card>

            {profile?.is_creator && (
              <>
                <Card className="p-6 bg-gradient-card border-border/50 shadow-card">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-accent/10">
                      <Clock className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Meeting Slots</p>
                      <p className="text-xl font-bold text-foreground">{meetingSlots.length}</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6 bg-gradient-card border-border/50 shadow-card">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <DollarSign className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Hourly Rate</p>
                      <p className="text-xl font-bold text-foreground">${profile?.hourly_rate || 25}</p>
                    </div>
                  </div>
                </Card>
              </>
            )}
          </div>

          {/* Main Content */}
          <Tabs defaultValue="bookings" className="w-full">
            <TabsList className="bg-secondary/50">
              <TabsTrigger value="bookings" className="text-sm">My Bookings</TabsTrigger>
              {profile?.is_creator && (
                <TabsTrigger value="slots" className="text-sm">Meeting Slots</TabsTrigger>
              )}
              <TabsTrigger value="profile" className="text-sm">Profile</TabsTrigger>
            </TabsList>
            
            <TabsContent value="bookings" className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">Recent Bookings</h3>
              </div>

              {bookings.length === 0 ? (
                <Card className="p-8 bg-gradient-card border-border/50 shadow-card text-center">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-foreground mb-2">No bookings yet</h4>
                  <p className="text-muted-foreground mb-4">
                    {profile?.is_creator 
                      ? "Create meeting slots to start receiving bookings" 
                      : "Browse creators and book your first meeting"
                    }
                  </p>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {bookings.map((booking) => (
                    <Card key={booking.id} className="p-4 bg-gradient-card border-border/50 shadow-card">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <h4 className="font-medium text-foreground">
                            {booking.meeting_slots?.title || 'Meeting'}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {new Date(booking.scheduled_at).toLocaleDateString()} at{' '}
                            {new Date(booking.scheduled_at).toLocaleTimeString()}
                          </p>
                          <div className="flex items-center gap-2 text-xs">
                            <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                              {booking.status}
                            </Badge>
                            <Badge variant={booking.payment_status === 'paid' ? 'default' : 'secondary'}>
                              {booking.payment_status}
                            </Badge>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-foreground">
                            ${booking.meeting_slots?.price_usdc} USDC
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {booking.meeting_slots?.duration_minutes}min
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {profile?.is_creator && (
              <TabsContent value="slots" className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-foreground">Meeting Slots</h3>
                  <Button variant="hero" size="sm">
                    <Plus className="h-4 w-4" />
                    Create Slot
                  </Button>
                </div>

                {meetingSlots.length === 0 ? (
                  <Card className="p-8 bg-gradient-card border-border/50 shadow-card text-center">
                    <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-foreground mb-2">No meeting slots</h4>
                    <p className="text-muted-foreground mb-4">
                      Create your first meeting slot to start accepting bookings
                    </p>
                    <Button variant="hero">
                      <Plus className="h-4 w-4" />
                      Create Your First Slot
                    </Button>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                     {meetingSlots.map((slot) => (
                      <Card key={slot.id} className="p-4 bg-gradient-card border-border/50 shadow-card">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1 flex-1">
                            <h4 className="font-medium text-foreground">{slot.title}</h4>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {slot.description}
                            </p>
                            <div className="flex items-center gap-2 text-xs">
                              <Badge variant={slot.is_active ? 'default' : 'secondary'}>
                                {slot.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                              <span className="text-muted-foreground">{slot.meeting_type}</span>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <div className="text-right space-y-1">
                              <p className="font-semibold text-foreground">${slot.price_usdc} USDC</p>
                              <p className="text-xs text-muted-foreground">{slot.duration_minutes}min</p>
                            </div>
                            <div className="flex gap-2">
                              <ShareMeetingButton
                                meetingSlot={{
                                  id: slot.id,
                                  title: slot.title,
                                  duration_minutes: slot.duration_minutes,
                                  price_usdc: Number(slot.price_usdc),
                                }}
                                creatorUsername={profile?.username || undefined}
                              />
                              <Button variant="ghost" size="sm">
                                <Edit className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            )}

            <TabsContent value="profile" className="space-y-6">
              <Card className="p-6 bg-gradient-card border-border/50 shadow-card">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-foreground">Profile Information</h3>
                    {profile?.id ? (
                      <EditProfileDialog 
                        profile={{
                          id: profile.id,
                          full_name: profile.full_name || null,
                          username: profile.username || null,
                          wallet_address: profile.wallet_address || address || null,
                        }}
                        userEmail={authUser?.email}
                        onProfileUpdated={fetchUserData}
                      />
                    ) : (
                      <Button variant="outline" size="sm" disabled>
                        Loading...
                      </Button>
                    )}
                  </div>
                  
                  <div className="grid gap-4">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Full Name</label>
                      <p className="text-sm text-foreground">{profile?.full_name || 'Not set'}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Username</label>
                      <p className="text-sm text-foreground">@{profile?.username || 'Not set'}</p>
                    </div>
                    {(profile?.wallet_address || address) && (
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Wallet Address</label>
                        <p className="text-sm text-foreground font-mono">
                          {profile?.wallet_address || address}
                        </p>
                      </div>
                    )}
                    {user?.email && !user.email.startsWith('0x') && (
                      <div>
                        <label className="text-xs font-medium text-muted-foreground">Email</label>
                        <p className="text-sm text-foreground">{user.email}</p>
                      </div>
                    )}
                      {profile?.id && (
                        <div>
                          <label className="text-xs font-medium text-muted-foreground">Farcaster</label>
                          <div className="mt-2">
                            <LinkFarcasterButton
                              userId={profile.id}
                              currentHandle={profile?.farcaster_handle}
                              onLinked={fetchUserData}
                            />
                          </div>
                        </div>
                      )}
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Account Type</label>
                      <p className="text-sm text-foreground">
                        {profile?.is_creator ? 'Creator Account' : 'Standard Account'}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;