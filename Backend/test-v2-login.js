import { loginTourist } from "./touristControllerV2.js";

// Test login with the hash and OTP from registration
const req = {
    body: {
        touristIdHash: "0x44863bbf52c2741c11557c67a247e0ac78ebf40fad0b4f96c983dab37fd38f9b",
        otp: "272920"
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

console.log("Testing V2 Login...");
console.log("==================");

try {
    await loginTourist(req, res);
} catch (error) {
    console.error("Test failed:", error.message);
}