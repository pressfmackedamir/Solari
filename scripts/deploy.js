const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying SealedBidNFTAuction contract...");

  const SealedBidNFTAuction = await hre.ethers.getContractFactory("SealedBidNFTAuction");
  const contract = await SealedBidNFTAuction.deploy();

  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();

  console.log(`✅ SealedBidNFTAuction deployed to: ${contractAddress}`);

  // Save deployment info
  const deploymentInfo = {
    contractAddress,
    network: hre.network.name,
    deployer: (await hre.ethers.getSigners())[0].address,
    deployedAt: new Date().toISOString(),
    fhevmVersion: "0.9.1"
  };

  const deploymentPath = path.join(__dirname, "../deployments.json");
  let deployments = {};
  if (fs.existsSync(deploymentPath)) {
    deployments = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
  }
  deployments[hre.network.name] = deploymentInfo;
  fs.writeFileSync(deploymentPath, JSON.stringify(deployments, null, 2));

  // Update frontend contract address if exists
  const frontendConstantsPath = path.join(__dirname, "../frontend/src/constants/contracts.ts");
  if (fs.existsSync(frontendConstantsPath)) {
    let content = fs.readFileSync(frontendConstantsPath, "utf8");
    content = content.replace(
      /export const SEALED_BID_AUCTION_ADDRESS = "0x[a-fA-F0-9]{40}"/,
      `export const SEALED_BID_AUCTION_ADDRESS = "${contractAddress}"`
    );
    fs.writeFileSync(frontendConstantsPath, content);
    console.log(`✅ Updated frontend contract address`);
  }

  console.log("\nDeployment Summary:");
  console.log("==================");
  console.log(`Contract Address: ${contractAddress}`);
  console.log(`Network: ${hre.network.name}`);
  console.log(`Deployer: ${deploymentInfo.deployer}`);
  console.log(`fhEVM Version: ${deploymentInfo.fhevmVersion}`);
  console.log("\nNext Steps:");
  console.log("1. Client integration: npm install @zama-fhe/relayer-sdk");
  console.log("2. Implement off-chain decryption in your dApp");
  console.log("3. Call settleBids() with decrypted values + proofs");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
