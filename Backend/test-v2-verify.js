import { verifyTourist } from "./touristControllerV2.js";

// Test verification with the hash from registration
const req = {
    params: {
        touristIdHash: "0x44863bbf52c2741c11557c67a247e0ac78ebf40fad0b4f96c983dab37fd38f9b"
    }
};

// Mock response object
const res = {
    status: (code) => ({
        json: (data) => {
            console.log(`Status: ${code}`);
            console.log("Response:", JSON.stringify(data, null, 2));
        }
    }),
    json: (data) => {
        console.log("Success Response:", JSON.stringify(data, null, 2));
    }
};

console.log("Testing V2 Tourist Verification...");
console.log("=================================");

try {
    await verifyTourist(req, res);
} catch (error) {
    console.error("Test failed:", error.message);
}