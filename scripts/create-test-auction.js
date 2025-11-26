const hre = require("hardhat");

async function main() {
  console.log("🚀 Creating test auctions (simplified)...\n");

  const [deployer] = await hre.ethers.getSigners();
  const NFT_ADDRESS = "0x7a8c21Bf5E0b76027d6c43496FE644f84f1a5083";
  const AUCTION_ADDRESS = "0x9C1b4981b33b807CC7A8a38194917238FaE116d3";

  const MockNFT = await hre.ethers.getContractFactory("MockNFT");
  const nft = MockNFT.attach(NFT_ADDRESS);

  const Auction = await hre.ethers.getContractFactory("SealedBidNFTAuction");
  const auction = Auction.attach(AUCTION_ADDRESS);

  console.log(`Using NFT: ${NFT_ADDRESS}`);
  console.log(`Using Auction: ${AUCTION_ADDRESS}\n`);

  // Mint just 3 NFTs for testing
  console.log("🎨 Minting 3 test NFTs...");

  for (let i = 0; i < 3; i++) {
    console.log(`  Minting NFT #${i}...`);
    const tx = await nft.mint(deployer.address, `ipfs://test${i}`);
    await tx.wait();
    console.log(`  ✅ Minted NFT #${i}`);
  }

  // Approve
  console.log("\n🔓 Approving auction contract...");
  const approveTx = await nft.setApprovalForAll(AUCTION_ADDRESS, true);
  await approveTx.wait();
  console.log("✅ Approved\n");

  // Create 3 auctions
  console.log("🏛️ Creating 3 auctions...\n");

  const configs = [
    { tokenId: 1, reservePrice: "0.01", duration: 15, type: 0 },
    { tokenId: 2, reservePrice: "0.05", duration: 20, type: 1 },
    { tokenId: 3, reservePrice: "0.02", duration: 25, type: 0 },
  ];

  for (const config of configs) {
    console.log(`Creating auction for token ${config.tokenId}...`);
    const tx = await auction.createAuction(
      NFT_ADDRESS,
      config.tokenId,
      hre.ethers.parseEther(config.reservePrice),
      config.duration * 24 * 60 * 60,
      config.type
    );
    await tx.wait();
    console.log(`✅ Created auction for token ${config.tokenId}\n`);
  }

  console.log("✨ Done! Visit http://localhost:5173/\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
