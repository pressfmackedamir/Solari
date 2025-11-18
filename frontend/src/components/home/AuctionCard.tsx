import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardSpotlight } from "@/components/aceternity/card-spotlight";
import { Clock, Shield, BadgeCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { CountdownTimer } from "@/components/common/CountdownTimer";

interface AuctionProps {
    id: string;
    nftName: string;
    nftImage: string;
    nftContract: string;
    reservePrice: string;
    bidCount: number;
    endTime: number; // Unix timestamp
    type: 'First-Price' | 'Vickrey';
    status: 'Active' | 'Ended';
}

export const AuctionCard = ({ auction }: { auction: AuctionProps }) => {
    const navigate = useNavigate();

    return (
        <div className="group relative h-full">
            <CardSpotlight className="h-full bg-background-card border-auction-gold/20 hover:border-auction-gold transition-all duration-300 hover:shadow-xl hover:shadow-auction-gold/10 rounded-xl overflow-hidden flex flex-col">
                <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-auction-champagne to-background-secondary">
                    <img
                        src={auction.nftImage}
                        alt={auction.nftName}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />

                    {/* Status Badge */}
                    <Badge className="absolute top-3 right-3 bg-success text-white border-none shadow-sm">
                        {auction.status}
                    </Badge>

                    {/* Type Badge */}
                    <Badge variant="outline" className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm border-auction-gold text-auction-gold font-medium shadow-sm">
                        {auction.type === 'Vickrey' ? 'Vickrey' : 'First-Price'}
                    </Badge>
                </div>

                <div className="p-6 flex flex-col flex-grow relative z-20 bg-background-card">
                    {/* NFT Name */}
                    <h3 className="text-xl font-display font-semibold text-text-primary mb-2 line-clamp-1 group-hover:text-auction-gold transition-colors">
                        {auction.nftName}
                    </h3>

                    {/* Contract Info */}
                    <p className="text-xs text-text-muted mb-4 flex items-center gap-1.5">
                        <BadgeCheck className="w-3.5 h-3.5 text-auction-gold" />
                        <span className="font-mono">{auction.nftContract.slice(0, 6)}...{auction.nftContract.slice(-4)}</span>
                    </p>

                    {/* Price Info */}
                    <div className="flex items-center justify-between mb-4 bg-background-secondary/30 p-3 rounded-lg border border-auction-gold/10">
                        <div>
                            <p className="text-[10px] uppercase tracking-wider text-text-secondary font-medium">Reserve Price</p>
                            <p className="text-lg font-bold text-auction-gold">
                                {auction.reservePrice} ETH
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] uppercase tracking-wider text-text-secondary font-medium">Bids</p>
                            <p className="text-lg font-bold text-text-primary">
                                {auction.bidCount}
                            </p>
                        </div>
                    </div>

                    {/* Countdown */}
                    <div className="mb-4 flex items-center gap-2 text-sm text-text-secondary">
                        <Clock className="w-4 h-4 text-auction-bronze" />
                        <span>Ends in: </span>
                        <CountdownTimer endTime={auction.endTime} showSeconds={false} className="font-mono font-medium text-text-primary" />
                    </div>

                    {/* Privacy Badge */}
                    <div className="flex items-center gap-2 mb-6 px-3 py-1.5 bg-auction-champagne/30 rounded-full w-fit">
                        <Shield className="w-3 h-3 text-auction-gold" />
                        <span className="text-[10px] font-medium text-text-secondary">Sealed-Bid Encrypted</span>
                    </div>

                    {/* Action Button */}
                    <div className="mt-auto">
                        <Button
                            onClick={() => navigate(`/auction/${auction.id}`)}
                            className="w-full bg-auction-gold hover:bg-auction-bronze text-white font-medium shadow-md hover:shadow-lg transition-all"
                        >
                            View Details
                        </Button>
                    </div>
                </div>
            </CardSpotlight>
        </div>
    );
};
