import { Header } from "@/components/layout/Header";
import { NFTImageGallery } from "@/components/auction/NFTImageGallery";
import { AuctionInfoPanel } from "@/components/auction/AuctionInfoPanel";
import { BidHistory } from "@/components/auction/BidHistory";
import { useParams } from "react-router-dom";
import { useAuction } from "@/hooks/useAuction";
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

// Multiple images for gallery
const getImageGallery = (index: number) => {
    const baseImage = NFT_IMAGES[index] || NFT_IMAGES[0];
    // Generate 4 images by using the same image with different crop parameters
    return [
        baseImage,
        baseImage.replace('crop', 'crop&ixid=1'),
        baseImage.replace('crop', 'crop&ixid=2'),
        baseImage.replace('crop', 'crop&ixid=3'),
    ];
};

export default function AuctionDetail() {
    const { id } = useParams<{ id: string }>();
    const auctionId = id ? BigInt(id) : BigInt(0);
    const { auction: auctionData, isLoading, error } = useAuction(auctionId);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background-primary font-body pb-20">
                <Header />
                <main className="container mx-auto px-6 py-8">
                    <div className="animate-pulse">
                        <div className="bg-gray-200 h-96 rounded-xl mb-4"></div>
                        <div className="bg-gray-200 h-8 rounded mb-2"></div>
                        <div className="bg-gray-200 h-6 rounded w-3/4"></div>
                    </div>
                </main>
            </div>
        );
    }

    if (error || !auctionData) {
        return (
            <div className="min-h-screen bg-background-primary font-body pb-20">
                <Header />
                <main className="container mx-auto px-6 py-8">
                    <div className="text-center py-12">
                        <p className="text-red-500 text-lg">Error loading auction data</p>
                        <p className="text-text-muted text-sm mt-2">Auction ID: {id}</p>
                    </div>
                </main>
            </div>
        );
    }

    const auctionIndex = Number(auctionId);
    const auction = {
        id: auctionId.toString(),
        nftName: NFT_NAMES[auctionIndex] || `NFT #${auctionData.tokenId.toString()}`,
        nftContract: `${auctionData.nftContract.slice(0, 6)}...${auctionData.nftContract.slice(-4)}`,
        reservePrice: formatEther(auctionData.reservePrice),
        bidCount: Number(auctionData.bidCount),
        endTime: Number(auctionData.endTime),
        type: auctionData.auctionType === AuctionType.FirstPrice ? "First-Price" : "Vickrey",
        status: auctionData.status === AuctionStatus.Active ? "Active" : "Ended",
        images: getImageGallery(auctionIndex),
    };

    return (
        <div className="min-h-screen bg-background-primary font-body pb-20">
            <Header />

            <main className="container mx-auto px-6 py-8">
                {/* Breadcrumb could go here */}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Images */}
                    <div className="lg:col-span-7">
                        <NFTImageGallery images={auction.images} />

                        {/* Description or other details could go here */}
                        <div className="mt-8 p-6 bg-background-card rounded-xl border border-auction-gold/20">
                            <h3 className="text-xl font-display font-semibold mb-4">Description</h3>
                            <p className="text-text-secondary leading-relaxed">
                                This is a rare Cyber Punk NFT from the 2077 collection.
                                It features unique traits and is one of the few with a gold background.
                                Perfect for collectors who value rarity and aesthetic appeal.
                            </p>
                        </div>
                    </div>

                    {/* Right Column: Info & Bidding */}
                    <div className="lg:col-span-5 space-y-6">
                        <AuctionInfoPanel auction={auction} />
                        <BidHistory />
                    </div>
                </div>
            </main>
        </div>
    );
}
