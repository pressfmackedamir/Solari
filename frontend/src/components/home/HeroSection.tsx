import { Button } from "@/components/ui/button";
import { SparklesCore } from "@/components/aceternity/sparkles";
import { Gavel } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const HeroSection = () => {
    const navigate = useNavigate();

    const handleExploreClick = () => {
        window.scrollTo({ top: 800, behavior: 'smooth' });
    };

    return (
        <section className="relative h-[500px] bg-gradient-to-br from-auction-champagne via-background-primary to-background-secondary overflow-hidden flex items-center justify-center">
            {/* Animated Particles Background */}
            <div className="absolute inset-0 w-full h-full">
                <SparklesCore
                    id="hero-sparkles"
                    background="transparent"
                    minSize={0.6}
                    maxSize={1.4}
                    particleDensity={100}
                    className="w-full h-full"
                    particleColor="#B8860B"
                />
            </div>

            {/* Content */}
            <div className="relative z-10 container mx-auto px-6 text-center flex flex-col items-center">
                <h1 className="text-6xl font-display font-bold text-text-primary mb-6 drop-shadow-sm">
                    Privacy-Preserving NFT Auctions
                </h1>
                <p className="text-xl text-text-secondary max-w-2xl mb-8 leading-relaxed">
                    Experience the future of digital asset trading with fully homomorphic encryption.
                    Secure, sealed-bid auctions where your strategy remains yours alone.
                </p>

                {/* CTA Buttons */}
                <div className="flex gap-4">
                    <Button
                        size="lg"
                        onClick={handleExploreClick}
                        className="bg-auction-gold hover:bg-auction-bronze text-white text-lg px-8"
                    >
                        Explore Auctions
                    </Button>
                    <Button
                        size="lg"
                        variant="outline"
                        onClick={() => navigate('/create')}
                        className="border-auction-gold text-auction-gold hover:bg-auction-champagne text-lg px-8"
                    >
                        Create Auction
                    </Button>
                </div>
            </div>

            {/* Decorative Icon */}
            <div className="absolute bottom-10 right-10 opacity-5 rotate-12 pointer-events-none">
                <Gavel className="w-64 h-64 text-auction-gold" />
            </div>
        </section>
    );
};
