import hre from "hardhat";
import "@nomicfoundation/hardhat-ethers";  // make sure ethers plugin is loaded

async function main() {
  // Deploy the contract
  const TouristId = await hre.ethers.deployContract("TouristID");
  await TouristId.waitForDeployment();

  console.log("TouristID deployed to:", await TouristId.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
