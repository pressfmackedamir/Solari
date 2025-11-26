const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying MockNFT and minting tokens...\n");

  // Setup
  const RPC_URL = process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com";
  const PRIVATE_KEY = process.env.PRIVATE_KEY;

  if (!PRIVATE_KEY) {
    throw new Error("PRIVATE_KEY not set");
  }

  // Connect to network
  console.log("Connecting to Sepolia...");
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

  console.log("Deployer:", wallet.address);
  const balance = await provider.getBalance(wallet.address);
  console.log("Balance:", ethers.formatEther(balance), "ETH\n");

  // Load MockNFT contract
  const artifactPath = path.join(__dirname, "../artifacts/contracts/MockNFT.sol/MockNFT.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  console.log("Creating MockNFT factory...");
  const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);

  // Deploy
  console.log("Deploying MockNFT contract...");
  const contract = await factory.deploy();
  console.log("Transaction sent!");
  console.log("Tx hash:", contract.deploymentTransaction().hash);
  console.log("Waiting for confirmation...\n");

  await contract.waitForDeployment();
  const address = await contract.getAddress();

  console.log("✅ MockNFT DEPLOYED!");
  console.log("Address:", address);
  console.log("\nEtherscan:", `https://sepolia.etherscan.io/address/${address}\n`);

  // Mint 10 NFTs
  console.log("🎨 Minting 10 test NFTs...\n");

  for (let i = 0; i < 10; i++) {
    console.log(`Minting NFT #${i}...`);
    const tx = await contract.mint(
      wallet.address,
      `https://example.com/nft/${i}.json`
    );
    console.log(`  Tx hash: ${tx.hash}`);
    await tx.wait();
    console.log(`  ✅ Minted!\n`);
  }

  console.log("✅ All NFTs minted successfully!");
  console.log(`\nMockNFT Address: ${address}`);
  console.log(`Owner: ${wallet.address}`);
  console.log(`\n💡 Use this address when creating auctions!\n`);

  return address;
}

main()
  .then((address) => {
    console.log("🎉 MockNFT deployment complete!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Error:", error);
    process.exit(1);
  });
