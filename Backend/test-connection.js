import { ethers } from "ethers";
import fs from "fs";
import path from "path";

// Hardcode values for testing
const BLOCKCHAIN_RPC = "http://localhost:8545";
const PRIVATE_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
// Read contract address from deployment info
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const deploymentInfo = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "deployment-info.json"), "utf8"));
const CONTRACT_ADDRESS = deploymentInfo.contractAddress;

console.log("Testing with hardcoded values:");
console.log("BLOCKCHAIN_RPC:", BLOCKCHAIN_RPC);
console.log("PRIVATE_KEY:", PRIVATE_KEY ? "Present" : "Missing");
console.log("CONTRACT_ADDRESS:", CONTRACT_ADDRESS);

async function testConnection() {
  try {
    console.log("Testing blockchain connection...");
    console.log("RPC URL:", BLOCKCHAIN_RPC);
    console.log("Private Key:", PRIVATE_KEY ? "Present" : "Missing");
    console.log("Contract Address:", CONTRACT_ADDRESS);

    const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_RPC);
    const blockNumber = await provider.getBlockNumber();
    console.log("✅ Connected to blockchain. Current block:", blockNumber);

    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    console.log("✅ Wallet created. Address:", wallet.address);

    const balance = await provider.getBalance(wallet.address);
    console.log("✅ Wallet balance:", ethers.formatEther(balance), "ETH");

  } catch (error) {
    console.error("❌ Connection failed:", error.message);
  }
}

testConnection();
