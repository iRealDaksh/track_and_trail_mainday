import express from "express";
import cors from "cors";
import {
    registerTourist,
    loginTourist,
    getTouristDetails,
    addVisitedLocation,
    verifyTourist,
    generateNewOTP,
    updateLocation,
    getSafetyInfo,
    flagEmergency,
    updateSafetyScore,
    getAllTourists
} from "./touristControllerV2.js";

const app = express();
app.use(cors());
app.use(express.json());

// API Routes
app.post("/api/register", registerTourist);
app.post("/api/login", loginTourist);
app.get("/api/tourist/:touristIdHash", getTouristDetails);
app.post("/api/tourist/:touristIdHash/location", addVisitedLocation);
app.post("/api/tourist/:touristIdHash/otp", generateNewOTP);
app.get("/api/verify/:touristIdHash", verifyTourist);

// Enhanced API Routes
app.put("/api/tourist/:touristIdHash/location", updateLocation);
app.get("/api/tourist/:touristIdHash/safety", getSafetyInfo);
app.post("/api/tourist/:touristIdHash/emergency", flagEmergency);
app.put("/api/tourist/:touristIdHash/safety-score", updateSafetyScore);
app.get("/api/tourists", getAllTourists);

// V2 API Routes (same functionality, different endpoints for frontend compatibility)
app.post("/api/v2/register", registerTourist);
app.post("/api/v2/login", loginTourist);
app.get("/api/v2/tourist/:touristIdHash", getTouristDetails);
app.post("/api/v2/tourist/:touristIdHash/location", addVisitedLocation);
app.post("/api/v2/tourist/:touristIdHash/otp", generateNewOTP);
app.get("/api/v2/verify/:touristIdHash", verifyTourist);

// V2 Enhanced API Routes
app.put("/api/v2/tourist/:touristIdHash/location", updateLocation);
app.get("/api/v2/tourist/:touristIdHash/safety", getSafetyInfo);
app.post("/api/v2/tourist/:touristIdHash/emergency", flagEmergency);
app.put("/api/v2/tourist/:touristIdHash/safety-score", updateSafetyScore);
app.get("/api/v2/tourists", getAllTourists);

// Health check endpoint
app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        message: "Tourist ID Backend API is running",
        timestamp: new Date().toISOString()
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error("Unhandled error:", err);
    res.status(500).json({
        error: "Internal server error",
        message: err.message
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: "Endpoint not found",
        message: `Cannot ${req.method} ${req.path}`
    });
});

// Export the app for use in other modules
export default app;

// Only start the server if this file is run directly
if (import.meta.url === `file://${process.argv[1]}`) {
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