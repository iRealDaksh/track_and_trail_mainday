import { ethers } from "ethers";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';
import TouristIDV2 from "../Blockchain/artifacts/contracts/TouristIDV2.sol/TouristIDV2.json" with { type: "json" };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testIssuer() {
    try {
        // Read contract address from deployment info
        const deploymentInfo = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "deployment-info.json"), "utf8"));
        const CONTRACT_ADDRESS = deploymentInfo.contractAddress;

        const BLOCKCHAIN_RPC = "http://localhost:8545";
        const PRIVATE_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

        const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_RPC);
        const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
        const contract = new ethers.Contract(CONTRACT_ADDRESS, TouristIDV2.abi, wallet);

        console.log("Testing issuer status...");
        console.log("Wallet address:", wallet.address);
        console.log("Contract address:", CONTRACT_ADDRESS);

        // Check if wallet is owner
        const owner = await contract.owner();
        console.log("Contract owner:", owner);
        console.log("Is wallet owner?", owner.toLowerCase() === wallet.address.toLowerCase());

        // Check if wallet is issuer
        const isIssuer = await contract.isIssuer(wallet.address);
        console.log("Is wallet issuer?", isIssuer);

        // Check total tourists
        const totalTourists = await contract.totalTourists();
        console.log("Total tourists:", totalTourists.toString());

        // Test a simple call
        const testAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"; // Second Hardhat account
        const touristId = await contract.getTouristIdByAddress(testAddress);
        console.log("Test address:", testAddress);
        console.log("Tourist ID for test address:", touristId);

    } catch (error) {
        console.error("Error:", error);
    }
}

testIssuer();
