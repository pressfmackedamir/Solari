import { Header } from "@/components/layout/Header";
import { AuctionCard } from "@/components/home/AuctionCard";
import { useAuctionCount, useAuction, useUserBid } from "@/hooks/useAuction";
import { useAccount } from "wagmi";
import { formatEther } from "viem";
import { AuctionType, AuctionStatus } from "@/lib/contracts/abi";
import { Wallet, Gavel, Clock, Trophy, Lock, AlertCircle } from "lucide-react";
import { useMemo } from "react";

// NFT placeholder images
const NFT_IMAGES = [
    "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1974&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?q=80&w=2032&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=1974&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1634986666676-ec8fd927c23d?q=80&w=2070&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2064&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1635322966219-b75ed372eb01?q=80&w=2064&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1643101809204-6fb869816dbe?q=80&w=2070&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1642104704074-907c0698cbd9?q=80&w=2070&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?q=80&w=2064&auto=format&fit=crop",
];

// NFT names mapping
const NFT_NAMES = [
    "CryptoArt Genesis #1",
    "Pixel Legends #42",
    "Abstract Dreams #7",
    "Cyber Punk Avatar #88",
    "Nature Collection #15",
    "3D Sculpture #23",
    "Music Waves #9",
    "Game Assets #56",
    "Virtual Land #101",
    "AI Generated Art #77",
];

// Component to check if user has bid and render card
function UserBidItem({ auctionId, userAddress }: {
    auctionId: bigint;
    userAddress: string;
}) {
    const { auction, isLoading: auctionLoading } = useAuction(auctionId);
    const { bid, isLoading: bidLoading } = useUserBid(auctionId, userAddress);

    if (auctionLoading || bidLoading) {
        return null;
    }

    if (!auction || !bid || !bid.exists) {
        return null;
    }

    const auctionIndex = Number(auctionId);
    const isWinner = auction.highestBidder?.toLowerCase() === userAddress.toLowerCase();
    const statusText = auction.status === AuctionStatus.Active ? "Active" :
                       auction.status === AuctionStatus.BidsRevealed ? "Revealing" :
                       auction.status === AuctionStatus.Settled ? (isWinner ? "Won!" : "Settled") : "Cancelled";

    return (
        <div className="bg-background-card border border-auction-gold/20 rounded-xl overflow-hidden hover:border-auction-gold/50 transition-all">
            {/* Image */}
            <div className="relative h-48">
                <img
                    src={NFT_IMAGES[auctionIndex] || NFT_IMAGES[0]}
                    alt={NFT_NAMES[auctionIndex]}
                    className="w-full h-full object-cover"
                />
                {/* Status Badge */}
                <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold ${
                    isWinner ? 'bg-green-500 text-white' :
                    auction.status === AuctionStatus.Active ? 'bg-auction-gold text-white' :
                    'bg-gray-500 text-white'
                }`}>
                    {statusText}
                </div>
                {/* Encrypted Badge */}
                <div className="absolute top-3 left-3 px-2 py-1 bg-black/60 rounded-full flex items-center gap-1">
                    <Lock className="h-3 w-3 text-auction-gold" />
                    <span className="text-xs text-white">Encrypted</span>
                </div>
            </div>

            {/* Info */}
            <div className="p-4">
                <h3 className="font-display font-semibold text-lg text-text-primary mb-2">
                    {NFT_NAMES[auctionIndex] || `NFT #${auction.tokenId.toString()}`}
                </h3>

                <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-text-secondary">Your Deposit</span>
                        <span className="font-medium text-auction-gold">{formatEther(bid.deposit)} ETH</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-text-secondary">Reserve Price</span>
                        <span className="font-medium">{formatEther(auction.reservePrice)} ETH</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-text-secondary">Total Bids</span>
                        <span className="font-medium">{Number(auction.bidCount)}</span>
                    </div>
                </div>

                {/* Bid Status Message */}
                <div className={`mt-4 p-3 rounded-lg flex items-center gap-2 ${
                    isWinner ? 'bg-green-50 border border-green-200' :
                    auction.status === AuctionStatus.Active ? 'bg-auction-champagne/30 border border-auction-gold/20' :
                    'bg-gray-50 border border-gray-200'
                }`}>
                    {auction.status === AuctionStatus.Active ? (
                        <>
                            <Lock className="h-4 w-4 text-auction-gold" />
                            <span className="text-xs text-text-secondary">Your bid is encrypted and hidden until auction ends</span>
                        </>
                    ) : isWinner ? (
                        <>
                            <Trophy className="h-4 w-4 text-green-600" />
                            <span className="text-xs text-green-700 font-medium">Congratulations! You won this auction</span>
                        </>
                    ) : (
                        <>
                            <AlertCircle className="h-4 w-4 text-gray-500" />
                            <span className="text-xs text-gray-600">Auction ended - claim your refund</span>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

// Component for seller's auctions
function SellerAuctionItem({ auctionId, userAddress }: {
    auctionId: bigint;
    userAddress: string;
}) {
    const { auction, isLoading } = useAuction(auctionId);

    if (isLoading) {
        return (
            <div className="animate-pulse">
                <div className="bg-gray-200 h-64 rounded-xl mb-4"></div>
                <div className="bg-gray-200 h-4 rounded mb-2"></div>
            </div>
        );
    }

    if (!auction || auction.seller?.toLowerCase() !== userAddress.toLowerCase()) {
        return null;
    }

    const auctionIndex = Number(auctionId);
    const status = auction.status === AuctionStatus.Active ? "Active" : "Ended";
    const auctionData = {
        id: auctionId.toString(),
        nftName: NFT_NAMES[auctionIndex] || `NFT #${auction.tokenId.toString()}`,
        nftImage: NFT_IMAGES[auctionIndex] || NFT_IMAGES[0],
        nftContract: `${auction.nftContract.slice(0, 6)}...${auction.nftContract.slice(-4)}`,
        reservePrice: formatEther(auction.reservePrice),
        bidCount: Number(auction.bidCount),
        endTime: Number(auction.endTime),
        type: (auction.auctionType === AuctionType.FirstPrice ? "First-Price" : "Vickrey") as "First-Price" | "Vickrey",
        status: status as "Active" | "Ended",
    };

    return <AuctionCard auction={auctionData} />;
}

// Hook to collect all bids data
function useAllBids(count: number, address: string | undefined) {
    const bids = [];
    for (let i = 0; i < count; i++) {
        const { auction } = useAuction(BigInt(i));
        const { bid } = useUserBid(BigInt(i), address);
        bids.push({ auction, bid, auctionId: BigInt(i) });
    }
    return bids;
}

// Hook to collect all seller auctions
function useAllSellerAuctions(count: number, _address: string | undefined) {
    const auctions = [];
    for (let i = 0; i < count; i++) {
        const { auction } = useAuction(BigInt(i));
        auctions.push({ auction, auctionId: BigInt(i) });
    }
    return auctions;
}

export default function MyAuctions() {
    const { address, isConnected } = useAccount();
    const { count, isLoading: countLoading } = useAuctionCount();

    // Collect all data
    const allBids = useAllBids(count || 0, address);
    const allSellerAuctions = useAllSellerAuctions(count || 0, address);

    // Calculate stats from collected data
    const stats = useMemo(() => {
        if (!address) return { myAuctions: 0, activeBids: 0, wonAuctions: 0 };

        const myAuctions = allSellerAuctions.filter(
            ({ auction }) => auction?.seller?.toLowerCase() === address.toLowerCase()
        ).length;

        const myBids = allBids.filter(({ bid }) => bid?.exists);

        const activeBids = myBids.filter(
            ({ auction }) => auction?.status === AuctionStatus.Active
        ).length;

        const wonAuctions = myBids.filter(
            ({ auction, bid }) =>
                bid?.exists &&
                auction?.highestBidder?.toLowerCase() === address.toLowerCase()
        ).length;

        return { myAuctions, activeBids, wonAuctions };
    }, [allBids, allSellerAuctions, address]);

    if (!isConnected || !address) {
        return (
            <div className="min-h-screen bg-background-primary font-body pb-20">
                <Header />
                <main className="container mx-auto px-6 py-8">
                    <div className="text-center py-20">
                        <Wallet className="h-16 w-16 mx-auto mb-6 text-auction-gold opacity-50" />
                        <h2 className="text-2xl font-display font-semibold mb-4">Connect Your Wallet</h2>
                        <p className="text-text-secondary max-w-md mx-auto">
                            Connect your wallet to view your auctions, bids, and manage your NFT activity.
                        </p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background-primary font-body pb-20">
            <Header />

            <main className="container mx-auto px-6 py-8">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-display font-bold text-text-primary mb-2">My Auctions</h1>
                    <p className="text-text-secondary">
                        Manage your auctions, track bids, and claim your rewards.
                    </p>
                </div>

                {/* Stats Overview */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
                    <div className="bg-background-card border border-auction-gold/20 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <Gavel className="h-5 w-5 text-auction-gold" />
                            <span className="text-sm text-text-secondary">My Auctions</span>
                        </div>
                        <p className="text-2xl font-bold text-text-primary">
                            {countLoading ? '--' : stats.myAuctions}
                        </p>
                    </div>
                    <div className="bg-background-card border border-auction-gold/20 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <Clock className="h-5 w-5 text-auction-gold" />
                            <span className="text-sm text-text-secondary">Active Bids</span>
                        </div>
                        <p className="text-2xl font-bold text-text-primary">
                            {countLoading ? '--' : stats.activeBids}
                        </p>
                    </div>
                    <div className="bg-background-card border border-auction-gold/20 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <Trophy className="h-5 w-5 text-auction-gold" />
                            <span className="text-sm text-text-secondary">Won Auctions</span>
                        </div>
                        <p className="text-2xl font-bold text-text-primary">
                            {countLoading ? '--' : stats.wonAuctions}
                        </p>
                    </div>
                </div>

                {/* My Bids Section */}
                <section className="mb-12">
                    <h2 className="text-xl font-display font-semibold mb-6 flex items-center gap-2">
                        <Clock className="h-5 w-5 text-auction-gold" />
                        My Bids
                    </h2>
                    {countLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="animate-pulse">
                                    <div className="bg-gray-200 h-64 rounded-xl mb-4"></div>
                                    <div className="bg-gray-200 h-4 rounded mb-2"></div>
                                </div>
                            ))}
                        </div>
                    ) : count === 0 ? (
                        <div className="bg-background-card border border-auction-gold/20 rounded-xl p-8 text-center">
                            <Lock className="h-12 w-12 mx-auto mb-4 text-auction-gold opacity-50" />
                            <p className="text-text-secondary">No auctions available yet.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {allBids
                                .filter(({ bid }) => bid?.exists)
                                .map(({ auctionId }) => (
                                    <UserBidItem
                                        key={auctionId.toString()}
                                        auctionId={auctionId}
                                        userAddress={address}
                                    />
                                ))}
                        </div>
                    )}
                </section>

                {/* Auctions I Created */}
                <section>
                    <h2 className="text-xl font-display font-semibold mb-6 flex items-center gap-2">
                        <Gavel className="h-5 w-5 text-auction-gold" />
                        Auctions I Created
                    </h2>
                    {countLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="animate-pulse">
                                    <div className="bg-gray-200 h-64 rounded-xl mb-4"></div>
                                    <div className="bg-gray-200 h-4 rounded mb-2"></div>
                                </div>
                            ))}
                        </div>
                    ) : count === 0 ? (
                        <div className="text-center py-8 text-text-secondary">
                            <Gavel className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p>You haven't created any auctions yet.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {allSellerAuctions
                                .filter(({ auction }) => auction?.seller?.toLowerCase() === address.toLowerCase())
                                .map(({ auctionId }) => (
                                    <SellerAuctionItem
                                        key={auctionId.toString()}
                                        auctionId={auctionId}
                                        userAddress={address}
                                    />
                                ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
