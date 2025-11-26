const hre = require("hardhat");

async function main() {
  console.log("🚀 Starting deployment...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer address:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Deployer balance:", hre.ethers.formatEther(balance), "ETH\n");

  console.log("Getting contract factory...");
  const Contract = await hre.ethers.getContractFactory("SealedBidNFTAuction");

  console.log("Deploying contract (this may take 1-2 minutes)...");
  const contract = await Contract.deploy();
  console.log("Contract deployed, waiting for confirmation...");
  console.log("Transaction hash:", contract.deploymentTransaction().hash);

  await contract.waitForDeployment();
  const address = await contract.getAddress();

  console.log("\n✅ SUCCESS!");
  console.log("Contract address:", address);
  console.log("\nView on Etherscan:");
  console.log(`https://sepolia.etherscan.io/address/${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ ERROR:", error);
    process.exit(1);
  });
