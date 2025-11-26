const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Creating test auctions (using ethers.js)...\n");

  // Setup
  const RPC_URL = process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com";
  const PRIVATE_KEY = process.env.PRIVATE_KEY;
  const CONTRACT_ADDRESS = process.env.NEW_AUCTION_ADDRESS || process.env.AUCTION_CONTRACT_ADDRESS;

  if (!PRIVATE_KEY) {
    throw new Error("PRIVATE_KEY not set");
  }

  if (!CONTRACT_ADDRESS) {
    throw new Error("CONTRACT_ADDRESS not set");
  }

  // Connect to network
  console.log("Connecting to Sepolia...");
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

  console.log("Deployer:", wallet.address);
  const balance = await provider.getBalance(wallet.address);
  console.log("Balance:", ethers.formatEther(balance), "ETH\n");

  // Load contract ABI
  const artifactPath = path.join(__dirname, "../artifacts/contracts/SealedBidNFTAuction.sol/SealedBidNFTAuction.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  // Connect to deployed contract
  const contract = new ethers.Contract(CONTRACT_ADDRESS, artifact.abi, wallet);
  console.log("Contract Address:", CONTRACT_ADDRESS);

  // Use the deployed MockNFT contract address
  const NFT_ADDRESS = process.env.MOCK_NFT_ADDRESS || "0x1620C605b367Ee6b820b20852358cD17Fa973045";
  console.log("NFT Contract:", NFT_ADDRESS);
  console.log("\n🏛️ Creating 10 test auctions...\n");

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

      const tx = await contract.createAuction(
        NFT_ADDRESS,
        config.tokenId,
        ethers.parseEther(config.reservePrice),
        config.duration * 24 * 60 * 60,
        config.type
      );

      console.log(`  Tx hash: ${tx.hash}`);
      console.log(`  Waiting for confirmation...`);
      const receipt = await tx.wait();
      console.log(`  ✅ Created! (Block: ${receipt.blockNumber})\n`);
      successCount++;

    } catch (error) {
      console.error(`  ❌ Failed: ${error.message}\n`);
    }
  }

  console.log("\n" + "=".repeat(60));
  console.log(`✨ Created ${successCount}/${configs.length} auctions`);
  console.log("=".repeat(60));

  // Check final count
  const finalCount = await contract.nextAuctionId();
  console.log(`\n📊 Total auctions on contract: ${finalCount.toString()}`);
  console.log(`\n🎯 Visit http://localhost:5173/ to see your auctions!\n`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Error:", error);
    process.exit(1);
  });
