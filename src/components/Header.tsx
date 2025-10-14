import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Calendar, Menu } from "lucide-react";
import { ConnectWalletButton } from "@/components/ConnectWalletButton";

const Header = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-smooth">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary">
            <span className="text-lg font-bold text-foreground">S</span>
          </div>
          <h1 className="text-xl font-bold text-foreground">Summon</h1>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-smooth">
            Features
          </a>
          <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-smooth">
            Pricing
          </a>
          <a href="#about" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-smooth">
            About
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
          <div className="hidden md:flex">
            <ConnectWalletButton />
          </div>
          <Button variant="hero" size="sm">
            <Calendar className="h-4 w-4" />
            Book Meeting
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;