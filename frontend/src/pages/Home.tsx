import { Header } from "@/components/layout/Header";
import { HeroSection } from "@/components/home/HeroSection";
import { StatsBar } from "@/components/home/StatsBar";
import { FilterBar } from "@/components/home/FilterBar";
import { AuctionCard } from "@/components/home/AuctionCard";
import { useAuctionCount, useAuction } from "@/hooks/useAuction";
import { formatEther } from "viem";
import { AuctionType, AuctionStatus } from "@/lib/contracts/abi";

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

function AuctionList() {
    const { count, isLoading: isLoadingCount } = useAuctionCount();

    if (isLoadingCount) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                        <div className="bg-gray-200 h-64 rounded-xl mb-4"></div>
                        <div className="bg-gray-200 h-4 rounded mb-2"></div>
                        <div className="bg-gray-200 h-4 rounded w-3/4"></div>
                    </div>
                ))}
            </div>
        );
    }

    if (count === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-text-secondary text-lg">No auctions available yet.</p>
                <p className="text-text-muted text-sm mt-2">Check back later or create your own auction!</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {Array.from({ length: count }, (_, i) => (
                <AuctionItem key={i} auctionId={BigInt(i)} />
            ))}
        </div>
    );
}

function AuctionItem({ auctionId }: { auctionId: bigint }) {
    const { auction, isLoading, error } = useAuction(auctionId);

    if (isLoading) {
        return (
            <div className="animate-pulse">
                <div className="bg-gray-200 h-64 rounded-xl mb-4"></div>
                <div className="bg-gray-200 h-4 rounded mb-2"></div>
                <div className="bg-gray-200 h-4 rounded w-3/4"></div>
            </div>
        );
    }

    if (error || !auction) {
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

export default function Home() {
    return (
        <div className="min-h-screen bg-background-primary font-body">
            <Header />
            <main>
                <HeroSection />
                <StatsBar />
                <FilterBar />

                <section className="py-12 container mx-auto px-6">
                    <h2 className="text-3xl font-display font-bold text-text-primary mb-8 border-l-4 border-auction-gold pl-4">
                        Featured Auctions
                    </h2>
                    <AuctionList />
                </section>
            </main>

            {/* Simple Footer */}
            <footer className="bg-background-secondary py-8 border-t border-auction-gold/20 mt-12">
                <div className="container mx-auto px-6 text-center text-text-muted">
                    <p>&copy; 2024 SolarisVolley. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
