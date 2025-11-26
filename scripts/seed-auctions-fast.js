const hre = require("hardhat");

async function main() {
  console.log("🚀 Fast seeding auction data...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log(`Deployer: ${deployer.address}\n`);

  // Use the already deployed MockNFT
  const NFT_ADDRESS = "0x7a8c21Bf5E0b76027d6c43496FE644f84f1a5083";
  const AUCTION_ADDRESS = process.env.AUCTION_CONTRACT_ADDRESS || "0x9C1b4981b33b807CC7A8a38194917238FaE116d3";

  const MockNFT = await hre.ethers.getContractFactory("MockNFT");
  const nft = MockNFT.attach(NFT_ADDRESS);

  const Auction = await hre.ethers.getContractFactory("SealedBidNFTAuction");
  const auction = Auction.attach(AUCTION_ADDRESS);

  console.log(`📦 Using MockNFT: ${NFT_ADDRESS}`);
  console.log(`📜 Using Auction: ${AUCTION_ADDRESS}\n`);

  // NFT metadata
  const tokenURIs = [
    "ipfs://QmExample1/metadata.json",
    "ipfs://QmExample2/metadata.json",
    "ipfs://QmExample3/metadata.json",
    "ipfs://QmExample4/metadata.json",
    "ipfs://QmExample5/metadata.json",
    "ipfs://QmExample6/metadata.json",
    "ipfs://QmExample7/metadata.json",
    "ipfs://QmExample8/metadata.json",
    "ipfs://QmExample9/metadata.json",
    "ipfs://QmExample10/metadata.json",
  ];

  // 🎨 Batch mint all NFTs in ONE transaction
  console.log("🎨 Batch minting 10 NFTs...");
  const mintTx = await nft.batchMint(deployer.address, tokenURIs);
  await mintTx.wait();
  console.log("✅ Minted 10 NFTs in one transaction!\n");

  // 🔓 Approve auction contract
  console.log("🔓 Approving auction contract...");
  const approvalTx = await nft.setApprovalForAll(AUCTION_ADDRESS, true);
  await approvalTx.wait();
  console.log("✅ Approval granted\n");

  // 🏛️ Create auctions
  console.log("🏛️ Creating auctions...\n");

  const auctionConfigs = [
    { tokenId: 0, reservePrice: "0.01", duration: 15, type: 0 },  // 15 days
    { tokenId: 1, reservePrice: "0.05", duration: 17, type: 1 },  // 17 days
    { tokenId: 2, reservePrice: "0.02", duration: 20, type: 0 },  // 20 days
    { tokenId: 3, reservePrice: "0.1", duration: 22, type: 1 },   // 22 days
    { tokenId: 4, reservePrice: "0.03", duration: 25, type: 0 },  // 25 days
    { tokenId: 5, reservePrice: "0.08", duration: 27, type: 1 },  // 27 days
    { tokenId: 6, reservePrice: "0.015", duration: 18, type: 0 }, // 18 days
    { tokenId: 7, reservePrice: "0.12", duration: 30, type: 1 },  // 30 days
    { tokenId: 8, reservePrice: "0.25", duration: 28, type: 0 },  // 28 days
    { tokenId: 9, reservePrice: "0.06", duration: 21, type: 1 },  // 21 days
  ];

  const names = [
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

  for (let i = 0; i < auctionConfigs.length; i++) {
    const config = auctionConfigs[i];
    try {
      const reservePriceWei = hre.ethers.parseEther(config.reservePrice);
      const durationSeconds = config.duration * 24 * 60 * 60;

      const tx = await auction.createAuction(
        NFT_ADDRESS,
        config.tokenId,
        reservePriceWei,
        durationSeconds,
        config.type
      );

      await tx.wait();

      console.log(`✅ Auction #${i}: ${names[i]}`);
      console.log(`   Reserve: ${config.reservePrice} ETH | Duration: ${config.duration} days | Type: ${config.type === 0 ? 'First-Price' : 'Vickrey'}`);
    } catch (error) {
      console.error(`❌ Failed to create auction ${i}:`, error.message);
    }
  }

  // Save data
  const fs = require("fs");
  const path = require("path");

  const seedData = {
    nftContract: NFT_ADDRESS,
    auctionContract: AUCTION_ADDRESS,
    deployer: deployer.address,
    network: hre.network.name,
    timestamp: new Date().toISOString(),
    auctionCount: auctionConfigs.length
  };

  const seedDataPath = path.join(__dirname, "../seed-data.json");
  fs.writeFileSync(seedDataPath, JSON.stringify(seedData, null, 2));

  console.log("\n" + "=".repeat(60));
  console.log("✨ DEPLOYMENT COMPLETE");
  console.log("=".repeat(60));
  console.log(`NFT Contract:     ${NFT_ADDRESS}`);
  console.log(`Auction Contract: ${AUCTION_ADDRESS}`);
  console.log(`Total Auctions:   ${auctionConfigs.length}`);
  console.log(`Network:          ${hre.network.name}`);
  console.log("=".repeat(60));
  console.log("\n🎯 Visit http://localhost:5173/ to see your auctions!\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
