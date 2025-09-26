import { ethers } from "ethers";
import dotenv from "dotenv";
import db from "./db.js";
import TouristIDV2 from "../Blockchain/artifacts/contracts/TouristIDV2.sol/TouristIDV2.json" with { type: "json" };
import crypto from "crypto";
import axios from "axios";
import { generateOTP, sendOTPEmail, sendVerificationEmail } from "./emailService.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

// Function to get blockchain connection
function getBlockchainConnection() {
    try {
        // Use hardcoded values since dotenv is not working properly
        const BLOCKCHAIN_RPC = "http://localhost:8545";
        const PRIVATE_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
        // Read contract address from deployment info
        const deploymentInfo = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "deployment-info.json"), "utf8"));
        const CONTRACT_ADDRESS = deploymentInfo.contractAddress;

        const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_RPC);
        const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
        const contract = new ethers.Contract(CONTRACT_ADDRESS, TouristIDV2.abi, wallet);
        return { provider, wallet, contract };
    } catch (error) {
        console.error("Blockchain connection error:", error.message);
        throw new Error("Failed to connect to blockchain. Make sure Hardhat node is running.");
    }
}

// Helper function to hash sensitive data
function hashData(data) {
    if (!data) {
        return '';
    }
    return crypto.createHash('sha256').update(data.toString()).digest('hex');
}

// Helper function to encrypt sensitive data
function encryptData(data, key = 'tourist-secret-key') {
    if (!data) {
        return '';
    }
    const cipher = crypto.createCipher('aes-256-cbc', key);
    let encrypted = cipher.update(data.toString(), 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
}

// Helper function to decrypt sensitive data
function decryptData(encryptedData, key = 'tourist-secret-key') {
    if (!encryptedData) {
        return '';
    }
    try {
        const decipher = crypto.createDecipher('aes-256-cbc', key);
        let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    } catch (error) {
        console.error('Decryption error:', error);
        return '';
    }
}

// KYC Verification function
async function verifyKYC(documentNumber, documentType = 'passport') {
    try {
        const response = await axios.post('http://localhost:3001/api/verify', {
            document_number: documentNumber,
            document_type: documentType
        });

        return response.data;
    } catch (error) {
        console.error('KYC verification error:', error);
        return {
            success: false,
            verified: false,
            error: 'KYC service unavailable'
        };
    }
}

// Helper function to validate email format
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Helper function to validate phone number format
function isValidPhone(phone) {
    if (!phone) return false;
    // More flexible phone validation - accepts various formats
    const phoneRegex = /^[\+]?[0-9][\d\s\-\(\)]{7,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
}

// Helper function to sanitize input
function sanitizeInput(input) {
    if (typeof input !== 'string') {
        return input;
    }
    return input.trim().replace(/[<>]/g, '');
}

// Helper function to generate OTP (moved to emailService.js)

// Helper function to generate QR data
function generateQRData(touristData) {
    return {
        touristIdHash: touristData.touristIdHash,
        name: touristData.name,
        nationality: touristData.nationality,
        arrivalDate: touristData.arrivalDate,
        departureDate: touristData.departureDate,
        isActive: touristData.isActive,
        timestamp: new Date().toISOString()
    };
}

// Admin-only registration function
export async function registerTourist(req, res) {
    try {
        const {
            name, nationality, passportNumber, arrivalDate, departureDate,
            emergencyContact, aadhaarNumber, phoneNumber, email, address,
            purposeOfVisit, accommodationDetails, documentType = 'passport'
        } = req.body;

        // Validate required fields
        if (!name || !nationality || !passportNumber || !arrivalDate || !departureDate || !emergencyContact) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        // Validate email is provided for OTP
        if (!email) {
            return res.status(400).json({ error: "Email is required for OTP delivery" });
        }

        // 🔐 KYC Verification Step
        console.log('🔍 Starting KYC verification...');
        const kycResult = await verifyKYC(passportNumber, documentType);

        if (!kycResult.success) {
            return res.status(500).json({
                error: "KYC verification service unavailable",
                details: kycResult.error
            });
        }

        if (!kycResult.verified) {
            return res.status(400).json({
                error: "KYC verification failed",
                message: "Document not found in KYC database. Please verify your document details.",
                kycMessage: kycResult.message
            });
        }

        console.log('✅ KYC verification successful:', kycResult.data.full_name);

        // Sanitize inputs
        const sanitizedData = {
            name: sanitizeInput(name),
            nationality: sanitizeInput(nationality),
            passportNumber: sanitizeInput(passportNumber),
            arrivalDate: sanitizeInput(arrivalDate),
            departureDate: sanitizeInput(departureDate),
            emergencyContact: sanitizeInput(emergencyContact),
            aadhaarNumber: aadhaarNumber ? sanitizeInput(aadhaarNumber) : '',
            phoneNumber: phoneNumber ? sanitizeInput(phoneNumber) : '',
            email: email ? sanitizeInput(email) : '',
            address: address ? sanitizeInput(address) : '',
            purposeOfVisit: purposeOfVisit ? sanitizeInput(purposeOfVisit) : '',
            accommodationDetails: accommodationDetails ? sanitizeInput(accommodationDetails) : ''
        };

        // Validate email format if provided
        if (sanitizedData.email && !isValidEmail(sanitizedData.email)) {
            return res.status(400).json({ error: "Invalid email format" });
        }

        // Validate phone number format if provided
        if (sanitizedData.phoneNumber && !isValidPhone(sanitizedData.phoneNumber)) {
            return res.status(400).json({ error: "Invalid phone number format" });
        }

        // Validate emergency contact format
        if (!isValidPhone(sanitizedData.emergencyContact)) {
            return res.status(400).json({ error: "Invalid emergency contact format" });
        }

        // Validate dates
        const arrival = new Date(sanitizedData.arrivalDate);
        const departure = new Date(sanitizedData.departureDate);
        const now = new Date();

        if (isNaN(arrival.getTime()) || isNaN(departure.getTime())) {
            return res.status(400).json({ error: "Invalid date format" });
        }

        if (arrival >= departure) {
            return res.status(400).json({ error: "Departure date must be after arrival date" });
        }

        if (arrival < now.setHours(0, 0, 0, 0)) {
            return res.status(400).json({ error: "Arrival date cannot be in the past" });
        }

        // Hash sensitive data
        const passportHash = hashData(sanitizedData.passportNumber);
        const emergencyContactHash = hashData(sanitizedData.emergencyContact);
        const aadhaarHash = hashData(sanitizedData.aadhaarNumber);

        // 1️⃣ Save to database first
        const result = await db.run(`
      INSERT INTO tourists (
        name, nationality, passport, passportHash, aadhaarNumber, aadhaarHash,
        arrivalDate, departureDate, emergencyContact, emergencyContactHash,
        phoneNumber, email, address, purposeOfVisit, accommodationDetails,
        registrationTime
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
            sanitizedData.name, sanitizedData.nationality, sanitizedData.passportNumber, passportHash,
            sanitizedData.aadhaarNumber, aadhaarHash, sanitizedData.arrivalDate, sanitizedData.departureDate,
            sanitizedData.emergencyContact, emergencyContactHash, sanitizedData.phoneNumber,
            sanitizedData.email, sanitizedData.address, sanitizedData.purposeOfVisit,
            sanitizedData.accommodationDetails, new Date().toISOString()
        ]);

        console.log("Saved to DB:", result);

        // 2️⃣ Get blockchain connection
        const { provider, contract, wallet } = getBlockchainConnection();

        // 3️⃣ Create a new wallet for this tourist
        const newWallet = ethers.Wallet.createRandom().connect(provider);

        // 4️⃣ Get current nonce for admin wallet and use sequential nonces
        const currentNonce = await provider.getTransactionCount(wallet.address, 'pending');

        // 5️⃣ Fund the new wallet with ETH from admin wallet
        const fundTx = await wallet.sendTransaction({
            to: newWallet.address,
            value: ethers.parseEther("1.0"), // Send 1 ETH
            nonce: currentNonce
        });
        await fundTx.wait();

        // 6️⃣ Call smart contract to register on blockchain (using admin wallet as issuer)
        const tx = await contract.connect(wallet).registerTourist(
            newWallet.address,
            sanitizedData.name,
            sanitizedData.nationality,
            passportHash,
            Math.floor(new Date(sanitizedData.arrivalDate).getTime() / 1000),
            Math.floor(new Date(sanitizedData.departureDate).getTime() / 1000),
            {
                nonce: currentNonce + 1 // Use next nonce for contract call
            }
        );

        console.log("Transaction hash:", tx.hash);
        const receipt = await tx.wait();
        console.log("Transaction mined in block:", receipt.blockNumber);

        // 7️⃣ Get the generated tourist ID hash from the contract
        // The registerTourist function returns the touristIdHash, but we need to get it after the transaction
        const touristIdHash = await contract.getTouristIdByAddress(newWallet.address);
        console.log("Retrieved tourist ID hash:", touristIdHash);

        // Check if tourist ID was properly registered
        if (touristIdHash === "0x0000000000000000000000000000000000000000000000000000000000000000") {
            throw new Error("Tourist registration failed: No tourist ID generated");
        }

        // 8️⃣ Generate OTP for initial login
        const otp = generateOTP();
        const otpHash = hashData(otp);

        // 9️⃣ Update DB with blockchain data
        await db.run(
            `UPDATE tourists SET 
        txHash = ?, 
        touristIdHash = ?, 
        contractAddress = ?,
        walletAddress = ?,
        walletPrivateKey = ?,
        otpHash = ?,
        otpExpiry = ?
       WHERE id = ?`,
            [
                tx.hash,
                touristIdHash,
                "0x5FbDB2315678afecb367f032d93F642f64180aa3",
                newWallet.address,
                newWallet.privateKey,
                otpHash,
                new Date(Date.now() + 3600000).toISOString(), // 1 hour expiry
                result.lastID
            ]
        );

        // 🔟 Generate QR code data
        const qrData = generateQRData({
            touristIdHash: touristIdHash,
            name: sanitizedData.name,
            nationality: sanitizedData.nationality,
            arrivalDate: sanitizedData.arrivalDate,
            departureDate: sanitizedData.departureDate,
            isActive: true
        });

        // 📧 Send OTP email
        console.log('📧 Sending OTP email...');
        const emailResult = await sendOTPEmail(sanitizedData.email, touristIdHash, otp);

        if (!emailResult.success) {
            console.warn('⚠️ Email sending failed:', emailResult.error);
        } else {
            console.log('✅ OTP email sent successfully');
        }

        // 📧 Send verification email with QR code
        console.log('📧 Sending verification email...');
        const verificationEmailResult = await sendVerificationEmail(sanitizedData.email, touristIdHash, qrData);

        if (!verificationEmailResult.success) {
            console.warn('⚠️ Verification email sending failed:', verificationEmailResult.error);
        } else {
            console.log('✅ Verification email sent successfully');
        }

        // ✅ Return success response
        res.json({
            success: true,
            touristIdHash: touristIdHash,
            walletAddress: newWallet.address,
            otp: otp, // Return OTP for initial login
            message: "Tourist registered successfully with KYC verification",
            emailSent: emailResult.success,
            verificationEmailSent: verificationEmailResult.success,
            kycVerified: true,
            kycData: {
                verifiedName: kycResult.data.full_name,
                verifiedNationality: kycResult.data.nationality,
                verifiedAt: kycResult.data.verified_at
            },
            data: {
                touristIdHash: touristIdHash,
                walletAddress: newWallet.address,
                name: sanitizedData.name,
                nationality: sanitizedData.nationality,
                arrivalDate: sanitizedData.arrivalDate,
                departureDate: sanitizedData.departureDate,
                isActive: true,
                qrData,
                otp: otp,
                email: sanitizedData.email
            }
        });

    } catch (err) {
        console.error("Registration error:", err);
        res.status(500).json({
            error: "Failed to register tourist",
            details: err.message
        });
    }
}

// Tourist login with OTP
export async function loginTourist(req, res) {
    try {
        const { touristIdHash, otp } = req.body;

        if (!touristIdHash || !otp) {
            return res.status(400).json({ error: "Tourist ID hash and OTP required" });
        }

        // 1️⃣ Get blockchain connection
        const { contract } = getBlockchainConnection();

        // 2️⃣ Check if tourist ID is valid on blockchain
        const isValid = await contract.isTouristIdValid(touristIdHash);
        if (!isValid) {
            return res.status(404).json({ error: "Invalid or expired tourist ID" });
        }

        // 3️⃣ Get tourist info from blockchain
        const touristInfo = await contract.getTouristInfo(touristIdHash);

        // 4️⃣ Get detailed info from database
        const dbTourist = await db.get(
            "SELECT * FROM tourists WHERE touristIdHash = ?",
            [touristIdHash]
        );

        if (!dbTourist) {
            return res.status(404).json({ error: "Tourist not found in database" });
        }

        // 5️⃣ Verify OTP
        const expectedOTPHash = hashData(otp);
        const now = new Date();
        const otpExpiry = new Date(dbTourist.otpExpiry);

        if (expectedOTPHash !== dbTourist.otpHash || now > otpExpiry) {
            return res.status(401).json({ error: "Invalid or expired OTP" });
        }

        // 6️⃣ Generate new OTP for next login
        const newOTP = generateOTP();
        const newOTPHash = hashData(newOTP);

        await db.run(
            `UPDATE tourists SET 
        otpHash = ?, 
        otpExpiry = ?,
        lastUpdated = CURRENT_TIMESTAMP
       WHERE touristIdHash = ?`,
            [
                newOTPHash,
                new Date(Date.now() + 3600000).toISOString(), // 1 hour expiry
                touristIdHash
            ]
        );

        // 7️⃣ Generate QR code data
        const qrData = generateQRData({
            touristIdHash: touristIdHash,
            name: dbTourist.name,
            nationality: dbTourist.nationality,
            arrivalDate: dbTourist.arrivalDate,
            departureDate: dbTourist.departureDate,
            isActive: touristInfo.isActive
        });

        // 8️⃣ Return success response
        res.json({
            success: true,
            message: "Login successful",
            data: {
                touristIdHash: touristIdHash,
                walletAddress: dbTourist.walletAddress,
                name: dbTourist.name,
                nationality: dbTourist.nationality,
                arrivalDate: dbTourist.arrivalDate,
                departureDate: dbTourist.departureDate,
                isActive: touristInfo.isActive,
                qrData,
                newOTP: newOTP // Return new OTP for next login
            }
        });

    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({
            error: "Failed to login tourist",
            details: err.message
        });
    }
}

// Verify tourist ID (for hotels/police)
export async function verifyTourist(req, res) {
    try {
        const { touristIdHash } = req.params;

        if (!touristIdHash) {
            return res.status(400).json({ error: "Tourist ID hash required" });
        }

        // 1️⃣ Get blockchain connection
        const { contract } = getBlockchainConnection();

        // 2️⃣ Check if tourist ID is valid
        const isValid = await contract.isTouristIdValid(touristIdHash);
        if (!isValid) {
            return res.status(404).json({
                valid: false,
                error: "Invalid or expired tourist ID"
            });
        }

        // 3️⃣ Get tourist info from blockchain
        const touristInfo = await contract.getTouristInfo(touristIdHash);

        // 4️⃣ Get basic info from database (no sensitive data)
        const dbTourist = await db.get(
            "SELECT name, nationality, arrivalDate, departureDate, purposeOfVisit FROM tourists WHERE touristIdHash = ?",
            [touristIdHash]
        );

        if (!dbTourist) {
            return res.status(404).json({
                valid: false,
                error: "Tourist not found"
            });
        }

        // 5️⃣ Return verification result
        res.json({
            valid: true,
            touristIdHash: touristIdHash,
            name: dbTourist.name,
            nationality: dbTourist.nationality,
            arrivalDate: dbTourist.arrivalDate,
            departureDate: dbTourist.departureDate,
            purposeOfVisit: dbTourist.purposeOfVisit,
            isActive: touristInfo.isActive,
            verifiedAt: new Date().toISOString()
        });

    } catch (err) {
        console.error("Verification error:", err);
        res.status(500).json({
            error: "Failed to verify tourist",
            details: err.message
        });
    }
}

// Get tourist details (for logged-in tourist)
export async function getTouristDetails(req, res) {
    try {
        const { touristIdHash } = req.params;

        if (!touristIdHash) {
            return res.status(400).json({ error: "Tourist ID hash required" });
        }

        // 1️⃣ Get blockchain connection
        const { contract } = getBlockchainConnection();

        // 2️⃣ Verify tourist ID
        const isValid = await contract.isTouristIdValid(touristIdHash);
        if (!isValid) {
            return res.status(404).json({ error: "Invalid or expired tourist ID" });
        }

        // 3️⃣ Get tourist info from blockchain
        const touristInfo = await contract.getTouristInfo(touristIdHash);

        // 4️⃣ Get detailed info from database
        const dbTourist = await db.get(
            "SELECT * FROM tourists WHERE touristIdHash = ?",
            [touristIdHash]
        );

        if (!dbTourist) {
            return res.status(404).json({ error: "Tourist not found" });
        }

        // 5️⃣ Get visited locations
        const visitedLocations = await contract.getVisitedLocations(touristIdHash);

        // 6️⃣ Return tourist details
        res.json({
            success: true,
            data: {
                touristIdHash: touristIdHash,
                walletAddress: dbTourist.walletAddress,
                name: dbTourist.name,
                nationality: dbTourist.nationality,
                arrivalDate: dbTourist.arrivalDate,
                departureDate: dbTourist.departureDate,
                phoneNumber: dbTourist.phoneNumber,
                email: dbTourist.email,
                address: dbTourist.address,
                purposeOfVisit: dbTourist.purposeOfVisit,
                accommodationDetails: dbTourist.accommodationDetails,
                isActive: touristInfo.isActive,
                visitedLocations: visitedLocations,
                registrationTime: dbTourist.registrationTime,
                lastUpdated: dbTourist.lastUpdated
            }
        });

    } catch (err) {
        console.error("Get details error:", err);
        res.status(500).json({
            error: "Failed to get tourist details",
            details: err.message
        });
    }
}

// Add visited location
export async function addVisitedLocation(req, res) {
    try {
        const { touristIdHash } = req.params;
        const { location } = req.body;

        if (!touristIdHash || !location) {
            return res.status(400).json({ error: "Tourist ID hash and location required" });
        }

        // 1️⃣ Get blockchain connection
        const { contract } = getBlockchainConnection();

        // 2️⃣ Verify tourist ID
        const isValid = await contract.isTouristIdValid(touristIdHash);
        if (!isValid) {
            return res.status(404).json({ error: "Invalid or expired tourist ID" });
        }

        // 3️⃣ Get tourist wallet info
        const dbTourist = await db.get(
            "SELECT walletAddress, walletPrivateKey FROM tourists WHERE touristIdHash = ?",
            [touristIdHash]
        );

        if (!dbTourist) {
            return res.status(404).json({ error: "Tourist not found" });
        }

        // 4️⃣ Create wallet instance for the tourist
        const provider = new ethers.JsonRpcProvider("http://localhost:8545");
        const touristWallet = new ethers.Wallet(dbTourist.walletPrivateKey, provider);

        // 5️⃣ Add location to blockchain using tourist's wallet
        const contractWithTouristWallet = contract.connect(touristWallet);
        const tx = await contractWithTouristWallet.addVisitedLocation(location);
        await tx.wait();

        // 6️⃣ Return success
        res.json({
            success: true,
            message: "Location added successfully",
            location: location,
            timestamp: new Date().toISOString()
        });

    } catch (err) {
        console.error("Add location error:", err);
        res.status(500).json({
            error: "Failed to add location",
            details: err.message
        });
    }
}

// Generate new OTP
export async function generateNewOTP(req, res) {
    try {
        const { touristIdHash } = req.params;

        if (!touristIdHash) {
            return res.status(400).json({ error: "Tourist ID hash required" });
        }

        // 1️⃣ Get blockchain connection
        const { contract } = getBlockchainConnection();

        // 2️⃣ Verify tourist ID
        const isValid = await contract.isTouristIdValid(touristIdHash);
        if (!isValid) {
            return res.status(404).json({ error: "Invalid or expired tourist ID" });
        }

        // 3️⃣ Generate new OTP
        const newOTP = generateOTP();
        const newOTPHash = hashData(newOTP);

        // 4️⃣ Update database
        await db.run(
            `UPDATE tourists SET 
        otpHash = ?, 
        otpExpiry = ?,
        lastUpdated = CURRENT_TIMESTAMP
       WHERE touristIdHash = ?`,
            [
                newOTPHash,
                new Date(Date.now() + 3600000).toISOString(), // 1 hour expiry
                touristIdHash
            ]
        );

        // 5️⃣ Return new OTP
        res.json({
            success: true,
            message: "New OTP generated",
            otp: newOTP,
            expiry: new Date(Date.now() + 3600000).toISOString()
        });

    } catch (err) {
        console.error("Generate OTP error:", err);
        res.status(500).json({
            error: "Failed to generate OTP",
            details: err.message
        });
    }
}

// Update tourist location with coordinates
export async function updateLocation(req, res) {
    try {
        const { touristIdHash } = req.params;
        const { location, latitude, longitude } = req.body;

        if (!touristIdHash || !location) {
            return res.status(400).json({ error: "Tourist ID hash and location required" });
        }

        // 1️⃣ Get blockchain connection
        const { contract } = getBlockchainConnection();

        // 2️⃣ Verify tourist ID
        const isValid = await contract.isTouristIdValid(touristIdHash);
        if (!isValid) {
            return res.status(404).json({ error: "Invalid or expired tourist ID" });
        }

        // 3️⃣ Get tourist wallet info
        const dbTourist = await db.get(
            "SELECT walletAddress, walletPrivateKey FROM tourists WHERE touristIdHash = ?",
            [touristIdHash]
        );

        if (!dbTourist) {
            return res.status(404).json({ error: "Tourist not found" });
        }

        // 4️⃣ Create wallet instance for the tourist
        const provider = new ethers.JsonRpcProvider("http://localhost:8545");
        const touristWallet = new ethers.Wallet(dbTourist.walletPrivateKey, provider);

        // 5️⃣ Update location on blockchain using tourist's wallet
        const contractWithTouristWallet = contract.connect(touristWallet);
        const tx = await contractWithTouristWallet.updateLocation(
            location,
            Math.floor((latitude || 0) * 1000000), // Convert to integer (multiply by 1M for precision)
            Math.floor((longitude || 0) * 1000000) // Convert to integer (multiply by 1M for precision)
        );
        await tx.wait();

        // 6️⃣ Also save to database for off-chain tracking
        await db.run(
            `INSERT INTO visited_locations (touristId, location, visitTime, latitude, longitude) 
             VALUES (?, ?, ?, ?, ?)`,
            [touristIdHash, location, new Date().toISOString(), latitude, longitude]
        );

        // 7️⃣ Return success
        res.json({
            success: true,
            message: "Location updated successfully",
            location: location,
            latitude: latitude,
            longitude: longitude,
            timestamp: new Date().toISOString(),
            txHash: tx.hash
        });

    } catch (err) {
        console.error("Update location error:", err);
        res.status(500).json({
            error: "Failed to update location",
            details: err.message
        });
    }
}

// Get tourist safety information
export async function getSafetyInfo(req, res) {
    try {
        const { touristIdHash } = req.params;

        if (!touristIdHash) {
            return res.status(400).json({ error: "Tourist ID hash required" });
        }

        // 1️⃣ Get blockchain connection
        const { contract } = getBlockchainConnection();

        // 2️⃣ Verify tourist ID
        const isValid = await contract.isTouristIdValid(touristIdHash);
        if (!isValid) {
            return res.status(404).json({ error: "Invalid or expired tourist ID" });
        }

        // 3️⃣ Get safety info from blockchain
        const safetyInfo = await contract.getSafetyInfo(touristIdHash);
        const isEmergency = await contract.isInEmergency(touristIdHash);

        // 4️⃣ Return safety information
        res.json({
            success: true,
            data: {
                touristIdHash: touristIdHash,
                safetyScore: safetyInfo.safetyScore.toString(),
                emergencyFlag: safetyInfo.emergencyFlag,
                isInEmergency: isEmergency,
                lastKnownLocation: safetyInfo.lastKnownLocation,
                lastLocationUpdate: safetyInfo.lastLocationUpdate.toString(),
                timestamp: new Date().toISOString()
            }
        });

    } catch (err) {
        console.error("Get safety info error:", err);
        res.status(500).json({
            error: "Failed to get safety information",
            details: err.message
        });
    }
}

// Flag tourist for emergency (authorities only)
export async function flagEmergency(req, res) {
    try {
        const { touristIdHash } = req.params;
        const { reason } = req.body;

        if (!touristIdHash || !reason) {
            return res.status(400).json({ error: "Tourist ID hash and reason required" });
        }

        // 1️⃣ Get blockchain connection
        const { contract, wallet } = getBlockchainConnection();

        // 2️⃣ Verify tourist ID
        const isValid = await contract.isTouristIdValid(touristIdHash);
        if (!isValid) {
            return res.status(404).json({ error: "Invalid or expired tourist ID" });
        }

        // 3️⃣ Flag emergency using admin wallet
        const tx = await contract.connect(wallet).flagEmergency(touristIdHash, reason);
        await tx.wait();

        // 4️⃣ Return success
        res.json({
            success: true,
            message: "Tourist flagged for emergency",
            touristIdHash: touristIdHash,
            reason: reason,
            timestamp: new Date().toISOString(),
            txHash: tx.hash
        });

    } catch (err) {
        console.error("Flag emergency error:", err);
        res.status(500).json({
            error: "Failed to flag emergency",
            details: err.message
        });
    }
}

// Update safety score (authorities only)
export async function updateSafetyScore(req, res) {
    try {
        const { touristIdHash } = req.params;
        const { score, reason } = req.body;

        if (!touristIdHash || score === undefined || !reason) {
            return res.status(400).json({ error: "Tourist ID hash, score, and reason required" });
        }

        if (score < 0 || score > 100) {
            return res.status(400).json({ error: "Safety score must be between 0 and 100" });
        }

        // 1️⃣ Get blockchain connection
        const { contract, wallet } = getBlockchainConnection();

        // 2️⃣ Verify tourist ID
        const isValid = await contract.isTouristIdValid(touristIdHash);
        if (!isValid) {
            return res.status(404).json({ error: "Invalid or expired tourist ID" });
        }

        // 3️⃣ Update safety score using admin wallet
        const tx = await contract.connect(wallet).updateSafetyScore(touristIdHash, score, reason);
        await tx.wait();

        // 4️⃣ Return success
        res.json({
            success: true,
            message: "Safety score updated",
            touristIdHash: touristIdHash,
            newScore: score,
            reason: reason,
            timestamp: new Date().toISOString(),
            txHash: tx.hash
        });

    } catch (err) {
        console.error("Update safety score error:", err);
        res.status(500).json({
            error: "Failed to update safety score",
            details: err.message
        });
    }
}

// Get all tourists (for authorities)
export async function getAllTourists(req, res) {
    try {
        // 1️⃣ Get all tourists from database
        const tourists = await db.all(`
            SELECT 
                touristIdHash, name, nationality, arrivalDate, departureDate,
                purposeOfVisit, registrationTime, lastUpdated
            FROM tourists 
            ORDER BY registrationTime DESC
        `);

        // 2️⃣ Get blockchain connection for additional data
        const { contract } = getBlockchainConnection();

        // 3️⃣ Enrich with blockchain data
        const enrichedTourists = await Promise.all(
            tourists.map(async (tourist) => {
                try {
                    // Skip if touristIdHash is null or invalid
                    if (!tourist.touristIdHash || tourist.touristIdHash === 'null') {
                        return {
                            ...tourist,
                            isValid: false,
                            safetyScore: "0",
                            emergencyFlag: false,
                            lastKnownLocation: "",
                            lastLocationUpdate: "0"
                        };
                    }

                    const isValid = await contract.isTouristIdValid(tourist.touristIdHash);
                    const safetyInfo = await contract.getSafetyInfo(tourist.touristIdHash);

                    return {
                        ...tourist,
                        isValid: isValid,
                        safetyScore: safetyInfo.safetyScore.toString(),
                        emergencyFlag: safetyInfo.emergencyFlag,
                        lastKnownLocation: safetyInfo.lastKnownLocation,
                        lastLocationUpdate: safetyInfo.lastLocationUpdate.toString()
                    };
                } catch (err) {
                    console.error(`Error getting blockchain data for ${tourist.touristIdHash}:`, err);
                    return {
                        ...tourist,
                        isValid: false,
                        safetyScore: "0",
                        emergencyFlag: false,
                        lastKnownLocation: "",
                        lastLocationUpdate: "0"
                    };
                }
            })
        );

        // 4️⃣ Return enriched data
        res.json({
            success: true,
            data: enrichedTourists,
            total: enrichedTourists.length,
            timestamp: new Date().toISOString()
        });

    } catch (err) {
        console.error("Get all tourists error:", err);
        res.status(500).json({
            error: "Failed to get tourists",
            details: err.message
        });
    }
}