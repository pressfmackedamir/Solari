const hre = require("hardhat");

async function main() {
  console.log("🚀 Creating test auctions (no NFT transfer required)...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log(`Deployer: ${deployer.address}`);

  // Use any NFT contract address - doesn't need to actually own the NFTs
  // since we modified the contract to not transfer NFTs until claim
  const NFT_ADDRESS = "0x7a8c21Bf5E0b76027d6c43496FE644f84f1a5083";

  // Get new auction contract address from deployment
  const AUCTION_ADDRESS = process.env.NEW_AUCTION_ADDRESS || process.env.AUCTION_CONTRACT_ADDRESS;

  console.log(`NFT Contract: ${NFT_ADDRESS}`);
  console.log(`Auction Contract: ${AUCTION_ADDRESS}\n`);

  const Auction = await hre.ethers.getContractFactory("SealedBidNFTAuction");
  const auction = Auction.attach(AUCTION_ADDRESS);

  // Create 10 test auctions
  console.log("🏛️ Creating 10 test auctions...\n");

  const configs = [
    { tokenId: 0, reservePrice: "0.01", duration: 15, type: 0, name: "CryptoArt Genesis #1" },
    { tokenId: 1, reservePrice: "0.05", duration: 17, type: 1, name: "Pixel Legends #42" },
    { tokenId: 2, reservePrice: "0.02", duration: 20, type: 0, name: "Abstract Dreams #7" },
    { tokenId: 3, reservePrice: "0.1", duration: 22, type: 1, name: "Cyber Punk Avatar #88" },
    { tokenId: 4, reservePrice: "0.03", duration: 25, type: 0, name: "Nature Collection #15" },
    { tokenId: 5, reservePrice: "0.08", duration: 27, type: 1, name: "3D Sculpture #23" },
    { tokenId: 6, reservePrice: "0.015", duration: 18, type: 0, name: "Music Waves #9" },
    { tokenId: 7, reservePrice: "0.12", duration: 30, type: 1, name: "Game Assets #56" },
    { tokenId: 8, reservePrice: "0.25", duration: 28, type: 0, name: "Virtual Land #101" },
    { tokenId: 9, reservePrice: "0.06", duration: 21, type: 1, name: "AI Generated Art #77" },
  ];

  let successCount = 0;

  for (const config of configs) {
    try {
      console.log(`Creating auction: ${config.name}`);
      console.log(`  Token ID: ${config.tokenId}`);
      console.log(`  Reserve: ${config.reservePrice} ETH`);
      console.log(`  Duration: ${config.duration} days`);
      console.log(`  Type: ${config.type === 0 ? 'First-Price' : 'Vickrey'}`);

      const tx = await auction.createAuction(
        NFT_ADDRESS,
        config.tokenId,
        hre.ethers.parseEther(config.reservePrice),
        config.duration * 24 * 60 * 60,
        config.type
      );

      console.log(`  Waiting for confirmation...`);
      await tx.wait();
      console.log(`  ✅ Created!\n`);
      successCount++;

    } catch (error) {
      console.error(`  ❌ Failed: ${error.message}\n`);
    }
  }

  console.log("\n" + "=".repeat(60));
  console.log(`✨ Created ${successCount}/${configs.length} auctions`);
  console.log("=".repeat(60));
  console.log(`\n🎯 Visit http://localhost:5173/ to see your auctions!\n`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
