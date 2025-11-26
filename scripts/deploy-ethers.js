const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying with ethers.js...\n");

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

  // Load compiled contract
  const artifactPath = path.join(__dirname, "../artifacts/contracts/SealedBidNFTAuction.sol/SealedBidNFTAuction.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  console.log("Creating contract factory...");
  const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);

  // Estimate gas
  console.log("Estimating gas...");
  const deployTx = await factory.getDeployTransaction();
  const gasEstimate = await provider.estimateGas(deployTx);
  console.log("Estimated gas:", gasEstimate.toString());

  // Get gas price
  const feeData = await provider.getFeeData();
  console.log("Gas price:", ethers.formatUnits(feeData.gasPrice, "gwei"), "gwei");
  console.log("Estimated cost:", ethers.formatEther(gasEstimate * feeData.gasPrice), "ETH\n");

  // Deploy
  console.log("Deploying contract...");
  const contract = await factory.deploy();
  console.log("Transaction sent!");
  console.log("Tx hash:", contract.deploymentTransaction().hash);
  console.log("Waiting for confirmation...\n");

  await contract.waitForDeployment();
  const address = await contract.getAddress();

  console.log("✅ CONTRACT DEPLOYED!");
  console.log("Address:", address);
  console.log("\nEtherscan:", `https://sepolia.etherscan.io/address/${address}`);

  // Update frontend env
  const envPath = path.join(__dirname, "../frontend/.env.local");
  let envContent = "";
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, "utf8");
    envContent = envContent.replace(
      /VITE_AUCTION_CONTRACT_ADDRESS=.*/,
      `VITE_AUCTION_CONTRACT_ADDRESS=${address}`
    );
  } else {
    envContent = `VITE_AUCTION_CONTRACT_ADDRESS=${address}\n`;
  }
  fs.writeFileSync(envPath, envContent);
  console.log("\n✅ Updated frontend/.env.local");

  return address;
}

main()
  .then((address) => {
    console.log("\n🎉 Deployment complete!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Error:", error);
    process.exit(1);
  });
