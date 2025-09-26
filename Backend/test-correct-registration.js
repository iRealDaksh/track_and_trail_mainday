import { registerTourist } from "./touristControllerV2.js";

// Mock request object with the correct document number from user's payload
const req = {
    body: {
        name: "Aditya Raj",
        nationality: "India",
        passportNumber: "B9876543", // This matches the user's kycId
        arrivalDate: "2025-09-24",
        departureDate: "2025-09-29",
        emergencyContact: "+1122334455",
        aadhaarNumber: "",
        phoneNumber: "07321881820",
        email: "adirajgame@gmail.com",
        address: "Mandir",
        purposeOfVisit: "Tourism",
        accommodationDetails: "Taj Hotel"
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

console.log("Testing Registration with Correct Document Number...");
console.log("==================================================");
console.log("Document Number:", req.body.passportNumber);
console.log("Name:", req.body.name);

try {
    await registerTourist(req, res);
} catch (error) {
    console.error("Test failed:", error.message);
}
