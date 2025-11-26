const hre = require("hardhat");

async function main() {
  const AUCTION_ADDRESS = "0x9C1b4981b33b807CC7A8a38194917238FaE116d3";

  console.log("🔍 Checking on-chain auction data...\n");

  const Auction = await hre.ethers.getContractFactory("SealedBidNFTAuction");
  const auction = Auction.attach(AUCTION_ADDRESS);

  try {
    const count = await auction.nextAuctionId();
    console.log(`📊 Total auctions on chain: ${count.toString()}\n`);

    if (count > 0) {
      console.log("📋 Auction details:\n");
      for (let i = 0; i < count; i++) {
        const auctionData = await auction.auctions(i);
        console.log(`Auction #${i}:`);
        console.log(`  NFT Contract: ${auctionData.nftContract}`);
        console.log(`  Token ID: ${auctionData.tokenId}`);
        console.log(`  Reserve Price: ${hre.ethers.formatEther(auctionData.reservePrice)} ETH`);
        console.log(`  Seller: ${auctionData.seller}`);
        console.log(`  End Time: ${new Date(Number(auctionData.endTime) * 1000).toISOString()}`);
        console.log(`  Bid Count: ${auctionData.bidCount}`);
        console.log(`  Type: ${auctionData.auctionType === 0 ? 'First-Price' : 'Vickrey'}`);
        console.log(`  Status: ${auctionData.status === 0 ? 'Active' : 'Ended'}`);
        console.log();
      }
    } else {
      console.log("⚠️  No auctions found on chain yet.");
      console.log("   The seed script is still running...");
    }
  } catch (error) {
    console.error("❌ Error querying contract:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
