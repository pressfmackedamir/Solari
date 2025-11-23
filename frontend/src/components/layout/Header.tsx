import { Gavel } from "lucide-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Link } from "react-router-dom";

export const Header = () => {
    return (
        <header className="sticky top-0 z-50 bg-background-card/80 backdrop-blur-lg border-b border-auction-gold/20">
            <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2 text-2xl font-display font-bold text-auction-gold hover:opacity-80 transition-opacity">
                    <Gavel className="w-8 h-8" />
                    <span>SolarisVolley</span>
                </Link>

                {/* Navigation */}
                <nav className="hidden md:flex items-center gap-8">
                    <Link to="/" className="text-text-primary hover:text-auction-gold transition-colors font-medium">
                        Auction Hall
                    </Link>
                    <Link to="/create" className="text-text-primary hover:text-auction-gold transition-colors font-medium">
                        Create Auction
                    </Link>
                    <Link to="/my-auctions" className="text-text-primary hover:text-auction-gold transition-colors font-medium">
                        My Auctions
                    </Link>
                </nav>

                {/* Wallet Connect - RainbowKit */}
                <ConnectButton />
            </div>
        </header>
    );
};
