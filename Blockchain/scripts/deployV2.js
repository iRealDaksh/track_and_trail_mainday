const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying TouristIDV2 contract...");

  // Get the contract factory
  const TouristIDV2 = await ethers.getContractFactory("TouristIDV2");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  // Deploy the contract
  const touristID = await TouristIDV2.deploy();

  // Wait for deployment to complete
  await touristID.waitForDeployment();

  const contractAddress = await touristID.getAddress();
  const contractDeployer = await touristID.runner.getAddress();

  console.log("TouristIDV2 deployed to:", contractAddress);
  console.log("Owner:", await touristID.owner());

  // Verify deployment
  const totalTourists = await touristID.totalTourists();
  console.log("Initial total tourists:", totalTourists.toString());

  // Get deployment transaction details
  const deploymentTx = touristID.deploymentTransaction();
  console.log("Deployment transaction:", deploymentTx ? deploymentTx.hash : "No deployment transaction found");

  // Save deployment info to file
  const deploymentInfo = {
    contractAddress: contractAddress,
    deploymentTime: new Date().toISOString(),
    deployer: contractDeployer,
    blockNumber: deploymentTx ? deploymentTx.blockNumber : 0,
    transactionHash: deploymentTx ? deploymentTx.hash : "0x0000000000000000000000000000000000000000000000000000000000000000"
  };

  const deploymentInfoPath = path.join(__dirname, "..", "..", "deployment-info.json");
  fs.writeFileSync(deploymentInfoPath, JSON.stringify(deploymentInfo, null, 2));
  console.log("Deployment info saved to:", deploymentInfoPath);

  return contractAddress;
}

main()
  .then((address) => {
    console.log("Deployment completed successfully!");
    console.log("Contract address:", address);
    process.exit(0);
  })
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });
