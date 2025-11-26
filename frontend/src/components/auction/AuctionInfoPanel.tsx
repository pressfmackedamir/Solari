import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CountdownTimer } from "@/components/common/CountdownTimer";
import { Clock, Shield, Gavel } from "lucide-react";
import { useState } from "react";
import { BidModal } from "./BidModal";

// Mock Avatar component for now if not exists, or I should create it.
// I'll create a simple inline one or a proper one. Let's create a proper one later or inline it.
// I'll use a placeholder for Avatar for now to save steps, or create it quickly.
const AvatarPlaceholder = ({ children, className }: any) => <div className={`rounded-full overflow-hidden bg-gray-200 ${className}`}>{children}</div>;

interface AuctionInfoPanelProps {
    auction: any;
}

export const AuctionInfoPanel = ({ auction }: AuctionInfoPanelProps) => {
    const [isBidModalOpen, setIsBidModalOpen] = useState(false);

    return (
        <Card className="border-auction-gold/20 bg-background-card">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <CardTitle className="text-3xl font-display text-text-primary">
                        {auction.nftName}
                    </CardTitle>
                    <div className="flex gap-2">
                        <Badge className="bg-success text-white">Active</Badge>
                        <Badge variant="outline" className="border-auction-gold text-auction-gold">
                            {auction.type}
                        </Badge>
                    </div>
                </div>
            </CardHeader>

            <CardContent>
                {/* Price Cards */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                    <Card className="bg-auction-champagne/20 border-auction-gold/30 shadow-none">
                        <CardContent className="p-4">
                            <p className="text-sm text-text-secondary mb-1">Reserve Price</p>
                            <p className="text-2xl font-bold text-auction-gold">
                                {auction.reservePrice} ETH
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="bg-background-secondary/30 border-auction-gold/30 shadow-none">
                        <CardContent className="p-4">
                            <p className="text-sm text-text-secondary mb-1">Current Bids</p>
                            <p className="text-2xl font-bold text-text-primary">
                                {auction.bidCount}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Countdown */}
                <Card className="mb-6 bg-gradient-to-br from-auction-gold/10 to-auction-bronze/10 border-auction-gold/50 shadow-none">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3 mb-3">
                            <Clock className="w-5 h-5 text-auction-gold" />
                            <p className="text-sm font-semibold text-text-primary">Auction Ends In</p>
                        </div>
                        <CountdownTimer
                            endTime={auction.endTime}
                            className="text-4xl font-display font-bold text-auction-gold"
                            showSeconds
                        />
                        {/* Progress bar could go here */}
                        <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 mt-4">
                            <div className="bg-auction-gold h-2.5 rounded-full" style={{ width: '45%' }}></div>
                        </div>
                    </CardContent>
                </Card>

                {/* Privacy Alert */}
                <div className="mb-6 p-4 border border-auction-gold/30 bg-auction-champagne/20 rounded-lg flex items-start gap-3">
                    <Shield className="h-5 w-5 text-auction-gold mt-0.5" />
                    <div>
                        <h4 className="font-semibold text-text-primary text-sm">Privacy Protected</h4>
                        <p className="text-xs text-text-secondary mt-1">
                            All bid amounts are encrypted using Fully Homomorphic Encryption (FHE). Your strategy remains confidential.
                        </p>
                    </div>
                </div>

                {/* Bid Button */}
                <Button
                    size="lg"
                    className="w-full bg-auction-gold hover:bg-auction-bronze text-white text-lg font-semibold h-14"
                    onClick={() => setIsBidModalOpen(true)}
                >
                    <Gavel className="mr-2 w-5 h-5" />
                    Place Sealed Bid
                </Button>

                {/* Seller Info */}
                <div className="mt-6 pt-6 border-t border-auction-gold/20">
                    <p className="text-sm text-text-secondary mb-2">Seller</p>
                    <div className="flex items-center gap-3">
                        <AvatarPlaceholder className="w-10 h-10 bg-gray-300 flex items-center justify-center text-gray-600 font-bold">
                            S
                        </AvatarPlaceholder>
                        <div>
                            <p className="font-semibold text-text-primary">SellerName.eth</p>
                            <p className="text-xs text-text-muted">0x1234...5678</p>
                        </div>
                    </div>
                </div>
            </CardContent>

            <BidModal
                isOpen={isBidModalOpen}
                onClose={() => setIsBidModalOpen(false)}
                auction={auction}
            />
        </Card>
    );
};
