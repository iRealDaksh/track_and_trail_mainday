import sqlite3 from "sqlite3";
import { open } from "sqlite";

const db = await open({
  filename: "./tourists.db",
  driver: sqlite3.Database,
});

// Create enhanced table with more fields for comprehensive tourist data
await db.run(`
  CREATE TABLE IF NOT EXISTS tourists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    
    -- Basic Information
    name TEXT NOT NULL,
    nationality TEXT NOT NULL,
    
    -- Identity Documents (stored both plain and hashed)
    passport TEXT NOT NULL,
    passportHash TEXT NOT NULL,
    aadhaarNumber TEXT,
    aadhaarHash TEXT,
    
    -- Travel Information
    arrivalDate TEXT NOT NULL,
    departureDate TEXT NOT NULL,
    
    -- Contact Information
    emergencyContact TEXT NOT NULL,
    emergencyContactHash TEXT NOT NULL,
    phoneNumber TEXT,
    email TEXT,
    address TEXT,
    
    -- Additional Information
    purposeOfVisit TEXT,
    accommodationDetails TEXT,
    
    -- Blockchain Information
    touristId TEXT UNIQUE,
    touristIdHash TEXT UNIQUE,
    txHash TEXT,
    contractAddress TEXT,
    walletAddress TEXT,
    walletPrivateKey TEXT,
    
    -- V2 OTP System
    otpHash TEXT,
    otpExpiry TEXT,
    
    -- Timestamps
    registrationTime TEXT NOT NULL,
    lastUpdated TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

// Create table for visited locations (off-chain tracking)
await db.run(`
  CREATE TABLE IF NOT EXISTS visited_locations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    touristId TEXT NOT NULL,
    location TEXT NOT NULL,
    visitTime TEXT NOT NULL,
    latitude REAL,
    longitude REAL,
    notes TEXT,
    FOREIGN KEY (touristId) REFERENCES tourists (touristId)
  )
`);

// Create table for verification logs
await db.run(`
  CREATE TABLE IF NOT EXISTS verification_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    touristId TEXT NOT NULL,
    verifierType TEXT NOT NULL, -- 'police', 'hotel', 'airport', 'checkpoint'
    verifierId TEXT NOT NULL,
    verificationTime TEXT NOT NULL,
    status TEXT NOT NULL, -- 'verified', 'rejected', 'pending'
    notes TEXT,
    FOREIGN KEY (touristId) REFERENCES tourists (touristId)
  )
`);

// Create indexes for better performance
await db.run(`CREATE INDEX IF NOT EXISTS idx_tourist_id ON tourists(touristId)`);
await db.run(`CREATE INDEX IF NOT EXISTS idx_tourist_id_hash ON tourists(touristIdHash)`);
await db.run(`CREATE INDEX IF NOT EXISTS idx_passport_hash ON tourists(passportHash)`);
await db.run(`CREATE INDEX IF NOT EXISTS idx_registration_time ON tourists(registrationTime)`);
await db.run(`CREATE INDEX IF NOT EXISTS idx_visited_locations_tourist ON visited_locations(touristId)`);
await db.run(`CREATE INDEX IF NOT EXISTS idx_verification_logs_tourist ON verification_logs(touristId)`);

console.log("Database tables created successfully");

export default db;