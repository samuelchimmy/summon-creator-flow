import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAppKit, useAppKitAccount } from '@reown/appkit/react';
import Header from "@/components/Header";
import MeetingCard from "@/components/MeetingCard";
import SchedulingForm from "@/components/SchedulingForm";
import Dashboard from "@/components/Dashboard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import heroImage from "@/assets/summon-hero.jpg";
import { 
  Calendar, 
  DollarSign, 
  Shield, 
  Zap, 
  Users, 
  Clock,
  Star,
  ArrowRight,
  CheckCircle 
} from "lucide-react";

const Index = () => {
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch profile when wallet is connected
  useEffect(() => {
    const fetchProfile = async () => {
      if (!address) {
        setProfile(null);
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('wallet_address', address)
        .maybeSingle();

      setProfile(data);
    };

    fetchProfile();
  }, [address]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show dashboard if user is connected via wallet or logged in
  if (isConnected || user) {
    // Create a user object from profile for Web3 users
    const dashboardUser = user || { id: profile?.id, email: address };
    return <Dashboard user={dashboardUser} onSignOut={() => setUser(null)} />;
  }

  const mockMeetings = [
    {
      meetingSlot: {
        id: "mock-1",
        title: "Portfolio Review & Feedback",
        duration_minutes: 30,
        price_usdc: 25,
        meeting_type: "consultation",
        creator_id: "mock-creator-1"
      },
      creator: {
        full_name: "Alex Chen",
        farcaster_handle: "alexdesign",
        avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
        wallet_address: null
      }
    },
    {
      meetingSlot: {
        id: "mock-2",
        title: "Strategy Session",
        duration_minutes: 60,
        price_usdc: 50,
        meeting_type: "consultation",
        creator_id: "mock-creator-2"
      },
      creator: {
        full_name: "Sarah Kim",
        farcaster_handle: "sarahstrat",
        avatar_url: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
        wallet_address: null
      }
    },
    {
      meetingSlot: {
        id: "mock-3",
        title: "Creative Collaboration",
        duration_minutes: 45,
        price_usdc: 35,
        meeting_type: "consultation",
        creator_id: "mock-creator-3"
      },
      creator: {
        full_name: "Mike Rodriguez",
        farcaster_handle: "mikecreates",
        avatar_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
        wallet_address: null
      }
    }
  ];

  const features = [
    {
      icon: <Zap className="h-6 w-6" />,
      title: "Lightning Fast",
      description: "Book meetings in seconds with smart scheduling and instant confirmations."
    },
    {
      icon: <DollarSign className="h-6 w-6" />,
      title: "Monetize Time",
      description: "Set your rates and get paid in USDC on Base blockchain automatically."
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Secure & Transparent",
      description: "Built on Base blockchain ensuring secure, transparent transactions."
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: "Farcaster Native",
      description: "Seamlessly integrated with your Farcaster network and profile."
    }
  ];

  // Landing page content for non-authenticated users
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-90" />
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        
        <div className="relative container py-20 md:py-24 text-center space-y-6">
          <Badge variant="secondary" className="mx-auto bg-secondary/80 text-foreground">
            <Star className="h-3 w-3 mr-1" />
            Now Available on Farcaster
          </Badge>
          
          <div className="space-y-3 max-w-3xl mx-auto">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">
              Summon Time.
              <br />
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                Spark Connections.
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto">
              Effortlessly book, manage, and monetize meetings within the Farcaster social network.
              Built on Base for creators who value their time.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center pt-3">
            <Button 
              variant="hero" 
              size="lg"
              onClick={() => open()}
            >
              <Calendar className="h-4 w-4" />
              Start Booking
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="lg">
              <Users className="h-4 w-4" />
              Browse Creators
            </Button>
          </div>

          <div className="flex flex-wrap gap-4 justify-center items-center pt-6 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <CheckCircle className="h-3 w-3 text-accent" />
              <span>10% Platform Fee</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-3 w-3 text-accent" />
              <span>Instant USDC Payments</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-3 w-3 text-accent" />
              <span>Base Blockchain Security</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-secondary/20">
        <div className="container space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Built for Creators
            </h2>
            <p className="text-base text-muted-foreground max-w-xl mx-auto">
              Everything you need to turn your expertise into income while building meaningful connections.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="p-5 bg-gradient-card border-border/50 shadow-card text-center space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  {feature.icon}
                </div>
                <h3 className="text-base font-semibold text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Meetings */}
      <section className="py-16">
        <div className="container space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Popular Meetings
            </h2>
            <p className="text-base text-muted-foreground max-w-xl mx-auto">
              Connect with top creators and experts in the Farcaster ecosystem.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockMeetings.map((meeting, index) => (
              <MeetingCard key={index} {...meeting} />
            ))}
          </div>

          <div className="text-center">
            <Button variant="outline" size="lg">
              <Users className="h-4 w-4" />
              Browse All Creators
            </Button>
          </div>
        </div>
      </section>

      {/* Create Meeting Form */}
      <section className="py-16 bg-secondary/20">
        <div className="container space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Start Earning Today
            </h2>
            <p className="text-base text-muted-foreground max-w-xl mx-auto">
              Create your first meeting slot and start monetizing your expertise.
            </p>
          </div>

          <SchedulingForm />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-12">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-primary">
                  <span className="text-base font-bold text-foreground">S</span>
                </div>
                <span className="text-lg font-bold text-foreground">Summon</span>
              </div>
              <p className="text-sm text-muted-foreground">
                The future of creator meetings on Farcaster.
              </p>
            </div>
            
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-foreground">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-smooth">Features</a></li>
                <li><a href="#" className="hover:text-foreground transition-smooth">Pricing</a></li>
                <li><a href="#" className="hover:text-foreground transition-smooth">Integration</a></li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-foreground">Developers</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-smooth">API</a></li>
                <li><a href="#" className="hover:text-foreground transition-smooth">Documentation</a></li>
                <li><a href="#" className="hover:text-foreground transition-smooth">SDK</a></li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-foreground">Community</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-smooth">Farcaster</a></li>
                <li><a href="#" className="hover:text-foreground transition-smooth">Discord</a></li>
                <li><a href="#" className="hover:text-foreground transition-smooth">Twitter</a></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-8 pt-6 border-t border-border flex flex-col md:flex-row justify-between items-center">
            <p className="text-muted-foreground text-xs">
              © 2024 Summon. Built on Base blockchain.
            </p>
            <div className="flex gap-4 mt-3 md:mt-0">
              <a href="#" className="text-muted-foreground hover:text-foreground text-xs transition-smooth">
                Privacy
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground text-xs transition-smooth">
                Terms
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;