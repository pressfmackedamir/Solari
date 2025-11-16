// Sealed-Bid NFT Auction Contract ABI
// Core functions for the frontend
export const AUCTION_ABI = [
  // Read Functions
  {
    inputs: [{ name: "auctionId", type: "uint256" }],
    name: "getAuction",
    outputs: [
      { name: "nftContract", type: "address" },
      { name: "tokenId", type: "uint256" },
      { name: "seller", type: "address" },
      { name: "reservePrice", type: "uint256" },
      { name: "endTime", type: "uint256" },
      { name: "auctionType", type: "uint8" },
      { name: "status", type: "uint8" },
      { name: "bidCount", type: "uint256" },
      { name: "highestBidder", type: "address" },
      { name: "highestBidAmount", type: "uint256" },
      { name: "secondHighestBidAmount", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "auctionId", type: "uint256" }],
    name: "getBidders",
    outputs: [{ name: "", type: "address[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "auctionId", type: "uint256" },
      { name: "bidder", type: "address" },
    ],
    name: "getBid",
    outputs: [
      { name: "exists", type: "bool" },
      { name: "deposit", type: "uint256" },
      { name: "revealed", type: "bool" },
      { name: "cleartextBid", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "nextAuctionId",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "auctionId", type: "uint256" }],
    name: "areBidsPubliclyDecryptable",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },

  // Write Functions
  {
    inputs: [
      { name: "nftContract", type: "address" },
      { name: "tokenId", type: "uint256" },
      { name: "reservePrice", type: "uint256" },
      { name: "duration", type: "uint256" },
      { name: "auctionType", type: "uint8" },
    ],
    name: "createAuction",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "auctionId", type: "uint256" },
      { name: "encryptedBid", type: "bytes32" },
      { name: "proof", type: "bytes" },
    ],
    name: "submitBid",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [
      { name: "auctionId", type: "uint256" },
      { name: "newEncryptedBid", type: "bytes32" },
      { name: "proof", type: "bytes" },
    ],
    name: "updateBid",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [{ name: "auctionId", type: "uint256" }],
    name: "requestBidReveal",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "auctionId", type: "uint256" },
      { name: "bidderAddresses", type: "address[]" },
      { name: "cleartextBids", type: "uint256[]" },
      { name: "proofs", type: "bytes[]" },
    ],
    name: "settleBids",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "auctionId", type: "uint256" }],
    name: "claimNFT",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [{ name: "auctionId", type: "uint256" }],
    name: "claimRefund",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },

  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "auctionId", type: "uint256" },
      { indexed: true, name: "seller", type: "address" },
      { indexed: true, name: "nftContract", type: "address" },
      { indexed: false, name: "tokenId", type: "uint256" },
      { indexed: false, name: "reservePrice", type: "uint256" },
      { indexed: false, name: "endTime", type: "uint256" },
      { indexed: false, name: "auctionType", type: "uint8" },
    ],
    name: "AuctionCreated",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "auctionId", type: "uint256" },
      { indexed: true, name: "bidder", type: "address" },
    ],
    name: "BidSubmitted",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "auctionId", type: "uint256" },
      { indexed: true, name: "winner", type: "address" },
      { indexed: false, name: "winningBid", type: "uint256" },
      { indexed: false, name: "paidAmount", type: "uint256" },
    ],
    name: "AuctionSettled",
    type: "event",
  },
] as const;

// Auction Types
export enum AuctionType {
  FirstPrice = 0,
  Vickrey = 1,
}

// Auction Status
export enum AuctionStatus {
  Active = 0,
  BidsRevealed = 1,
  Settled = 2,
  Cancelled = 3,
}
