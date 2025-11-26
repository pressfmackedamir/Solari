// Contract Addresses Configuration

// Hardcoded for production - deployed on Sepolia
export const AUCTION_CONTRACT_ADDRESS = "0x1Ca6B4Ed28bCF3e4F4Fe22800B06E664Ed24dcdA" as `0x${string}`;

export const CHAIN_ID = 11155111; // Sepolia

export const RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";

// Check if contract address is configured
export const isContractConfigured = () => {
  return AUCTION_CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000";
};
