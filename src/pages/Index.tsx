import Header from "@/components/Header";
import MeetingCard from "@/components/MeetingCard";
import SchedulingForm from "@/components/SchedulingForm";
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
  const mockMeetings = [
    {
      title: "Portfolio Review & Feedback",
      creator: {
        name: "Alex Chen",
        handle: "alexdesign",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"
      },
      duration: "30 min",
      price: "25",
      currency: "USDC",
      available: true,
      tags: ["Design", "Feedback", "Portfolio"]
    },
    {
      title: "Strategy Session",
      creator: {
        name: "Sarah Kim",
        handle: "sarahstrat",
        avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face"
      },
      duration: "1 hour",
      price: "50",
      currency: "USDC",
      available: true,
      tags: ["Strategy", "Business", "Growth"]
    },
    {
      title: "Creative Collaboration",
      creator: {
        name: "Mike Rodriguez",
        handle: "mikecreates",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
      },
      duration: "45 min",
      price: "35",
      currency: "USDC",
      available: false,
      tags: ["Creative", "Collaboration", "Art"]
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
        
        <div className="relative container py-24 md:py-32 text-center space-y-8">
          <Badge variant="secondary" className="mx-auto bg-secondary/80 text-foreground">
            <Star className="h-3 w-3 mr-1" />
            Now Available on Farcaster
          </Badge>
          
          <div className="space-y-4 max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground leading-tight">
              Summon Time.
              <br />
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                Spark Connections.
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Effortlessly book, manage, and monetize meetings within the Farcaster social network.
              Built on Base for creators who value their time.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Button variant="hero" size="xl">
              <Calendar className="h-5 w-5" />
              Start Booking
              <ArrowRight className="h-5 w-5" />
            </Button>
            <Button variant="outline" size="xl">
              <Users className="h-5 w-5" />
              Browse Creators
            </Button>
          </div>

          <div className="flex flex-wrap gap-6 justify-center items-center pt-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-accent" />
              <span>10% Platform Fee</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-accent" />
              <span>Instant USDC Payments</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-accent" />
              <span>Base Blockchain Security</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-secondary/20">
        <div className="container space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Built for Creators
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to turn your expertise into income while building meaningful connections.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="p-6 bg-gradient-card border-border/50 shadow-card text-center space-y-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Meetings */}
      <section className="py-24">
        <div className="container space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Popular Meetings
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Connect with top creators and experts in the Farcaster ecosystem.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {mockMeetings.map((meeting, index) => (
              <MeetingCard key={index} {...meeting} />
            ))}
          </div>

          <div className="text-center">
            <Button variant="outline" size="lg">
              <Users className="h-5 w-5" />
              Browse All Creators
            </Button>
          </div>
        </div>
      </section>

      {/* Create Meeting Form */}
      <section className="py-24 bg-secondary/20">
        <div className="container space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Start Earning Today
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Create your first meeting slot and start monetizing your expertise.
            </p>
          </div>

          <SchedulingForm />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-16">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary">
                  <span className="text-lg font-bold text-foreground">S</span>
                </div>
                <span className="text-xl font-bold text-foreground">Summon</span>
              </div>
              <p className="text-muted-foreground">
                The future of creator meetings on Farcaster.
              </p>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold text-foreground">Product</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-smooth">Features</a></li>
                <li><a href="#" className="hover:text-foreground transition-smooth">Pricing</a></li>
                <li><a href="#" className="hover:text-foreground transition-smooth">Integration</a></li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold text-foreground">Developers</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-smooth">API</a></li>
                <li><a href="#" className="hover:text-foreground transition-smooth">Documentation</a></li>
                <li><a href="#" className="hover:text-foreground transition-smooth">SDK</a></li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold text-foreground">Community</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-smooth">Farcaster</a></li>
                <li><a href="#" className="hover:text-foreground transition-smooth">Discord</a></li>
                <li><a href="#" className="hover:text-foreground transition-smooth">Twitter</a></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center">
            <p className="text-muted-foreground text-sm">
              © 2024 Summon. Built on Base blockchain.
            </p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <a href="#" className="text-muted-foreground hover:text-foreground text-sm transition-smooth">
                Privacy
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground text-sm transition-smooth">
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