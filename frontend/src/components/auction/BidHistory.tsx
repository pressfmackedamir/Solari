import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, Lock } from "lucide-react";

// Mock Bidders
const bidders = [
    { name: "0x12...34", timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString() },
    { name: "0x56...78", timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
    { name: "0x90...12", timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
];

export const BidHistory = () => {
    return (
        <Card className="border-auction-gold/20 bg-background-card">
            <CardHeader>
                <CardTitle className="text-xl font-display flex items-center gap-2 text-text-primary">
                    <History className="w-5 h-5 text-auction-gold" />
                    Bid History
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {bidders.map((bidder, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-auction-champagne/10 rounded-lg border border-auction-gold/5">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-auction-champagne/50 flex items-center justify-center text-xs font-mono">
                                    {bidder.name.slice(2, 4)}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-text-primary">{bidder.name}</p>
                                    <p className="text-xs text-text-muted">
                                        {new Date(bidder.timestamp).toLocaleTimeString()}
                                    </p>
                                </div>
                            </div>
                            <Badge variant="outline" className="border-auction-gold text-auction-gold flex items-center gap-1">
                                <Lock className="w-3 h-3" />
                                Encrypted
                            </Badge>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};
