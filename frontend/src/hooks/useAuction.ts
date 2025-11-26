import { useReadContract } from 'wagmi';
import { AUCTION_ABI, AuctionType, AuctionStatus } from '@/lib/contracts/abi';
import { AUCTION_CONTRACT_ADDRESS } from '@/lib/contracts/addresses';

export interface Auction {
  nftContract: string;
  tokenId: bigint;
  seller: string;
  reservePrice: bigint;
  endTime: bigint;
  auctionType: AuctionType;
  status: AuctionStatus;
  bidCount: bigint;
  highestBidder: string;
  highestBidAmount: bigint;
  secondHighestBidAmount: bigint;
}

/**
 * Hook to read auction data from contract
 */
export const useAuction = (auctionId: bigint) => {
  const { data, isLoading, error, refetch } = useReadContract({
    address: AUCTION_CONTRACT_ADDRESS,
    abi: AUCTION_ABI,
    functionName: 'getAuction',
    args: [auctionId],
  });

  const auction: Auction | null = data
    ? {
        nftContract: data[0] as string,
        tokenId: data[1] as bigint,
        seller: data[2] as string,
        reservePrice: data[3] as bigint,
        endTime: data[4] as bigint,
        auctionType: data[5] as AuctionType,
        status: data[6] as AuctionStatus,
        bidCount: data[7] as bigint,
        highestBidder: data[8] as string,
        highestBidAmount: data[9] as bigint,
        secondHighestBidAmount: data[10] as bigint,
      }
    : null;

  return {
    auction,
    isLoading,
    error,
    refetch,
  };
};

/**
 * Hook to get all auction IDs
 */
export const useAuctionCount = () => {
  const { data, isLoading, error } = useReadContract({
    address: AUCTION_CONTRACT_ADDRESS,
    abi: AUCTION_ABI,
    functionName: 'nextAuctionId',
  });

  return {
    count: data ? Number(data) : 0,
    isLoading,
    error,
  };
};

/**
 * Hook to get bidders for an auction
 */
export const useBidders = (auctionId: bigint) => {
  const { data, isLoading, error } = useReadContract({
    address: AUCTION_CONTRACT_ADDRESS,
    abi: AUCTION_ABI,
    functionName: 'getBidders',
    args: [auctionId],
  });

  return {
    bidders: (data as string[]) || [],
    isLoading,
    error,
  };
};

/**
 * Hook to get user's bid for a specific auction
 */
export const useUserBid = (auctionId: bigint, bidder: string | undefined) => {
  const { data, isLoading, error } = useReadContract({
    address: AUCTION_CONTRACT_ADDRESS,
    abi: AUCTION_ABI,
    functionName: 'getBid',
    args: bidder ? [auctionId, bidder as `0x${string}`] : undefined,
    query: {
      enabled: !!bidder,
    },
  });

  const bid = data
    ? {
        exists: data[0] as boolean,
        deposit: data[1] as bigint,
        revealed: data[2] as boolean,
        cleartextBid: data[3] as bigint,
      }
    : null;

  return {
    bid,
    isLoading,
    error,
  };
};
