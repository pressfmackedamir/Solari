const hre = require("hardhat");

async function main() {
  console.log("🌱 Seeding test auction data...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log(`Deployer address: ${deployer.address}\n`);

  // 1. Deploy MockNFT contract
  console.log("📦 Deploying MockNFT contract...");
  const MockNFT = await hre.ethers.getContractFactory("MockNFT");
  const nft = await MockNFT.deploy();
  await nft.waitForDeployment();
  const nftAddress = await nft.getAddress();
  console.log(`✅ MockNFT deployed to: ${nftAddress}\n`);

  // 2. Get deployed auction contract
  const AUCTION_ADDRESS = process.env.AUCTION_CONTRACT_ADDRESS || "0x9C1b4981b33b807CC7A8a38194917238FaE116d3";
  const Auction = await hre.ethers.getContractFactory("SealedBidNFTAuction");
  const auction = Auction.attach(AUCTION_ADDRESS);
  console.log(`📜 Using auction contract: ${AUCTION_ADDRESS}\n`);

  // 3. Define NFT metadata
  const nftMetadata = [
    {
      name: "CryptoArt Genesis #1",
      uri: "ipfs://QmExample1/metadata.json",
      description: "First edition digital artwork"
    },
    {
      name: "Pixel Legends #42",
      uri: "ipfs://QmExample2/metadata.json",
      description: "Rare pixel art collectible"
    },
    {
      name: "Abstract Dreams #7",
      uri: "ipfs://QmExample3/metadata.json",
      description: "Abstract digital painting"
    },
    {
      name: "Cyber Punk Avatar #88",
      uri: "ipfs://QmExample4/metadata.json",
      description: "Futuristic avatar NFT"
    },
    {
      name: "Nature Collection #15",
      uri: "ipfs://QmExample5/metadata.json",
      description: "Beautiful nature photography"
    },
    {
      name: "3D Sculpture #23",
      uri: "ipfs://QmExample6/metadata.json",
      description: "Digital 3D sculpture"
    },
    {
      name: "Music Waves #9",
      uri: "ipfs://QmExample7/metadata.json",
      description: "Audio-visual NFT"
    },
    {
      name: "Game Assets #56",
      uri: "ipfs://QmExample8/metadata.json",
      description: "In-game item NFT"
    },
    {
      name: "Virtual Land #101",
      uri: "ipfs://QmExample9/metadata.json",
      description: "Metaverse land parcel"
    },
    {
      name: "AI Generated Art #77",
      uri: "ipfs://QmExample10/metadata.json",
      description: "AI-created unique artwork"
    }
  ];

  // 4. Mint NFTs
  console.log("🎨 Minting test NFTs...");
  const tokenIds = [];
  for (let i = 0; i < nftMetadata.length; i++) {
    const tx = await nft.mint(deployer.address, nftMetadata[i].uri);
    await tx.wait();
    tokenIds.push(i);
    console.log(`  ✓ Minted: ${nftMetadata[i].name} (Token ID: ${i})`);
  }
  console.log(`\n✅ Minted ${tokenIds.length} NFTs\n`);

  // 5. Approve auction contract
  console.log("🔓 Approving auction contract...");
  const approvalTx = await nft.setApprovalForAll(AUCTION_ADDRESS, true);
  await approvalTx.wait();
  console.log("✅ Approval granted\n");

  // 6. Create auctions with varying durations (15-30 days)
  console.log("🏛️ Creating test auctions...\n");

  const auctionConfigs = [
    { tokenId: 0, reservePrice: "0.01", duration: 15, type: 0 }, // 15 days, First-Price
    { tokenId: 1, reservePrice: "0.05", duration: 17, type: 1 }, // 17 days, Vickrey
    { tokenId: 2, reservePrice: "0.02", duration: 20, type: 0 }, // 20 days, First-Price
    { tokenId: 3, reservePrice: "0.1", duration: 22, type: 1 },  // 22 days, Vickrey
    { tokenId: 4, reservePrice: "0.03", duration: 25, type: 0 }, // 25 days, First-Price
    { tokenId: 5, reservePrice: "0.08", duration: 27, type: 1 }, // 27 days, Vickrey
    { tokenId: 6, reservePrice: "0.015", duration: 18, type: 0 }, // 18 days, First-Price
    { tokenId: 7, reservePrice: "0.12", duration: 30, type: 1 }, // 30 days, Vickrey
    { tokenId: 8, reservePrice: "0.25", duration: 28, type: 0 }, // 28 days, First-Price
    { tokenId: 9, reservePrice: "0.06", duration: 21, type: 1 }, // 21 days, Vickrey
  ];

  const createdAuctions = [];

  for (const config of auctionConfigs) {
    try {
      const reservePriceWei = hre.ethers.parseEther(config.reservePrice);
      const durationSeconds = config.duration * 24 * 60 * 60; // days to seconds

      const tx = await auction.createAuction(
        nftAddress,
        config.tokenId,
        reservePriceWei,
        durationSeconds,
        config.type
      );

      const receipt = await tx.wait();

      // Extract auction ID from event
      const event = receipt.logs.find(log => {
        try {
          const parsed = auction.interface.parseLog(log);
          return parsed.name === "AuctionCreated";
        } catch {
          return false;
        }
      });

      const auctionId = event ? auction.interface.parseLog(event).args[0] : createdAuctions.length;

      createdAuctions.push({
        auctionId: auctionId.toString(),
        nftName: nftMetadata[config.tokenId].name,
        tokenId: config.tokenId,
        reservePrice: config.reservePrice,
        duration: config.duration,
        type: config.type === 0 ? "First-Price" : "Vickrey"
      });

      console.log(`  ✅ Created auction #${auctionId}`);
      console.log(`     NFT: ${nftMetadata[config.tokenId].name}`);
      console.log(`     Reserve: ${config.reservePrice} ETH`);
      console.log(`     Duration: ${config.duration} days`);
      console.log(`     Type: ${config.type === 0 ? "First-Price" : "Vickrey"}`);
      console.log();

    } catch (error) {
      console.error(`  ❌ Failed to create auction for token ${config.tokenId}:`, error.message);
    }
  }

  // 7. Save deployment info
  const fs = require("fs");
  const path = require("path");

  const seedData = {
    nftContract: nftAddress,
    auctionContract: AUCTION_ADDRESS,
    deployer: deployer.address,
    network: hre.network.name,
    timestamp: new Date().toISOString(),
    auctions: createdAuctions
  };

  const seedDataPath = path.join(__dirname, "../seed-data.json");
  fs.writeFileSync(seedDataPath, JSON.stringify(seedData, null, 2));

  // 8. Summary
  console.log("\n" + "=".repeat(60));
  console.log("📊 DEPLOYMENT SUMMARY");
  console.log("=".repeat(60));
  console.log(`MockNFT Contract:    ${nftAddress}`);
  console.log(`Auction Contract:    ${AUCTION_ADDRESS}`);
  console.log(`Total NFTs Minted:   ${tokenIds.length}`);
  console.log(`Total Auctions:      ${createdAuctions.length}`);
  console.log(`Network:             ${hre.network.name}`);
  console.log(`Deployer:            ${deployer.address}`);
  console.log("=".repeat(60));

  console.log("\n✨ Auction seed data successfully deployed!");
  console.log(`\n📝 Seed data saved to: seed-data.json`);
  console.log("\n🔗 View on Sepolia Etherscan:");
  console.log(`   NFT Contract: https://sepolia.etherscan.io/address/${nftAddress}`);
  console.log(`   Auction Contract: https://sepolia.etherscan.io/address/${AUCTION_ADDRESS}`);
  console.log("\n🎯 Auctions will be active for 15-30 days");
  console.log("   Users can start bidding now!\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
