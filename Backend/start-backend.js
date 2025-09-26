import { ethers } from "ethers";
import dotenv from "dotenv";

dotenv.config();

// Function to check if blockchain is running
async function checkBlockchainConnection() {
    try {
        const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC);
        await provider.getBlockNumber();
        console.log("✅ Blockchain connection successful");
        return true;
    } catch (error) {
        console.log("❌ Blockchain not running. Please start Hardhat node first.");
        console.log("Run: cd Blockchain && npx hardhat node");
        return false;
    }
}

// Function to start the server
async function startServer() {
    const isBlockchainRunning = await checkBlockchainConnection();

    if (!isBlockchainRunning) {
        console.log("\n🔄 Waiting for blockchain to start...");
        console.log("Please start the Hardhat node in another terminal:");
        console.log("cd Blockchain");
        console.log("npx hardhat node");
        console.log("\nThen run this command again: npm start");
        process.exit(1);
    }

    // Import and start the server
    const { default: app } = await import('./server.js');
    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`🚀 Tourist ID Backend API running on port ${PORT}`);
        console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
        console.log(`🔗 Available endpoints:`);
        console.log(`   POST /api/register - Register new tourist`);
        console.log(`   POST /api/login - Login existing tourist`);
        console.log(`   GET  /api/tourist/:touristIdHash - Get tourist details`);
        console.log(`   POST /api/tourist/:touristIdHash/location - Add visited location`);
        console.log(`   POST /api/tourist/:touristIdHash/otp - Generate new OTP`);
        console.log(`   GET  /api/verify/:touristIdHash - Verify tourist ID`);
    });
}

startServer().catch(console.error);
