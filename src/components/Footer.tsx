import { Link } from "react-router-dom";

const Footer = () => {
  return (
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
              <li><a href="#features" className="hover:text-foreground transition-smooth">Features</a></li>
              <li><a href="#meetings" className="hover:text-foreground transition-smooth">Browse Meetings</a></li>
              <li><Link to="/" className="hover:text-foreground transition-smooth">Home</Link></li>
            </ul>
          </div>
          
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground">Resources</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-smooth">Documentation</a></li>
              <li><a href="#" className="hover:text-foreground transition-smooth">Support</a></li>
              <li><a href="#" className="hover:text-foreground transition-smooth">FAQ</a></li>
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
  );
};

export default Footer;
