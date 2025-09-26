import { registerTourist } from "./touristControllerV2.js";

// Mock request object for V2 test
const req = {
    body: {
        name: "Alice Smith",
        nationality: "Canada", 
        passportNumber: "CA987654321",
        arrivalDate: "2025-09-25",
        departureDate: "2025-10-02",
        emergencyContact: "Bob Smith - 555-9876",
        aadhaarNumber: "987654321098",
        phoneNumber: "555-9876",
        email: "alice@example.com",
        address: "456 Oak Ave, Vancouver, BC",
        purposeOfVisit: "Business",
        accommodationDetails: "Business Hotel, Downtown"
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

console.log("Testing V2 Registration...");
console.log("==========================");

try {
    await registerTourist(req, res);
} catch (error) {
    console.error("Test failed:", error.message);
}