import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import crypto from 'crypto';
import { additionalDummyRecords } from './dummy-data.js';

// Initialize database
let db;

export async function initDatabase() {
    db = await open({
        filename: './kyc-database.db',
        driver: sqlite3.Database
    });

    // Create KYC records table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS kyc_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            document_type TEXT NOT NULL,
            document_number TEXT NOT NULL UNIQUE,
            document_hash TEXT NOT NULL,
            full_name TEXT NOT NULL,
            date_of_birth TEXT NOT NULL,
            nationality TEXT NOT NULL,
            document_expiry TEXT,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            verified_at DATETIME
        )
    `);

    // Create dummy KYC records
    await seedDummyData();

    console.log('✅ KYC Database initialized with dummy data');
}

// Hash function for document numbers
function hashDocumentNumber(documentNumber) {
    return crypto.createHash('sha256').update(documentNumber.toLowerCase()).digest('hex');
}

// Additional dummy records are now imported from dummy-data.js

// Seed dummy KYC data
async function seedDummyData() {
    const dummyRecords = [
        {
            document_type: 'passport',
            document_number: 'A1234567',
            full_name: 'John Smith',
            date_of_birth: '1990-05-15',
            nationality: 'American',
            document_expiry: '2030-05-15'
        },
        {
            document_type: 'passport',
            document_number: 'B9876543',
            full_name: 'Maria Garcia',
            date_of_birth: '1985-12-03',
            nationality: 'Spanish',
            document_expiry: '2029-12-03'
        },
        {
            document_type: 'aadhaar',
            document_number: '123456789012',
            full_name: 'Rajesh Kumar',
            date_of_birth: '1988-08-20',
            nationality: 'Indian',
            document_expiry: null
        },
        {
            document_type: 'passport',
            document_number: 'C5555555',
            full_name: 'Emily Johnson',
            date_of_birth: '1992-03-10',
            nationality: 'Canadian',
            document_expiry: '2031-03-10'
        },
        {
            document_type: 'aadhaar',
            document_number: '987654321098',
            full_name: 'Priya Sharma',
            date_of_birth: '1995-11-25',
            nationality: 'Indian',
            document_expiry: null
        },
        {
            document_type: 'passport',
            document_number: 'D7777777',
            full_name: 'Ahmed Hassan',
            date_of_birth: '1987-07-12',
            nationality: 'Egyptian',
            document_expiry: '2028-07-12'
        }
    ];

    // Add the additional specific dummy records from imported data
    additionalDummyRecords.forEach(record => {
        dummyRecords.push({
            document_type: 'passport',
            document_number: record.document_number,
            full_name: record.full_name,
            date_of_birth: record.date_of_birth,
            nationality: record.nationality,
            document_expiry: record.document_expiry
        });
    });

    // Generate remaining dummy records to reach 100+ total
    for (let i = 1; i <= 50; i++) {
        dummyRecords.push({
            document_type: 'passport',
            document_number: `P${(1000000 + i).toString()}`,
            full_name: `Test User Passport ${i}`,
            date_of_birth: `1990-01-${String((i % 28) + 1).padStart(2, '0')}`,
            nationality: i % 2 === 0 ? 'Indian' : 'American',
            document_expiry: `203${i % 10}-12-31`
        });
    }
    for (let i = 1; i <= 50; i++) {
        dummyRecords.push({
            document_type: 'aadhaar',
            document_number: `${900000000000 + i}`,
            full_name: `Test User Aadhaar ${i}`,
            date_of_birth: `1985-06-${String((i % 28) + 1).padStart(2, '0')}`,
            nationality: 'Indian',
            document_expiry: null
        });
    }

    for (const record of dummyRecords) {
        const documentHash = hashDocumentNumber(record.document_number);

        try {
            await db.run(`
                INSERT OR IGNORE INTO kyc_records 
                (document_type, document_number, document_hash, full_name, date_of_birth, nationality, document_expiry, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                record.document_type,
                record.document_number,
                documentHash,
                record.full_name,
                record.date_of_birth,
                record.nationality,
                record.document_expiry,
                'active'
            ]);
        } catch (error) {
            // Record already exists, skip
        }
    }
}

// Verify KYC document
export async function verifyKYC(documentNumber, documentType = 'passport') {
    try {
        const documentHash = hashDocumentNumber(documentNumber);

        const record = await db.get(`
            SELECT * FROM kyc_records 
            WHERE document_hash = ? AND document_type = ? AND status = 'active'
        `, [documentHash, documentType]);

        if (record) {
            // Update verification timestamp
            await db.run(`
                UPDATE kyc_records 
                SET verified_at = CURRENT_TIMESTAMP 
                WHERE id = ?
            `, [record.id]);

            return {
                success: true,
                verified: true,
                data: {
                    document_number: record.document_number,
                    document_type: record.document_type,
                    full_name: record.full_name,
                    date_of_birth: record.date_of_birth,
                    nationality: record.nationality,
                    document_expiry: record.document_expiry,
                    verified_at: new Date().toISOString()
                }
            };
        } else {
            return {
                success: true,
                verified: false,
                message: 'Document not found in KYC database'
            };
        }
    } catch (error) {
        console.error('KYC verification error:', error);
        return {
            success: false,
            error: 'Database error during verification'
        };
    }
}

// Get all KYC records (for admin purposes)
export async function getAllKYCRecords() {
    try {
        const records = await db.all(`
            SELECT document_type, document_number, full_name, nationality, 
                   status, created_at, verified_at
            FROM kyc_records 
            ORDER BY created_at DESC
        `);
        return records;
    } catch (error) {
        console.error('Error fetching KYC records:', error);
        return [];
    }
}

// Add new KYC record (for testing)
export async function addKYCRecord(recordData) {
    try {
        const documentHash = hashDocumentNumber(recordData.document_number);

        const result = await db.run(`
            INSERT INTO kyc_records 
            (document_type, document_number, document_hash, full_name, date_of_birth, nationality, document_expiry, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            recordData.document_type,
            recordData.document_number,
            documentHash,
            recordData.full_name,
            recordData.date_of_birth,
            recordData.nationality,
            recordData.document_expiry || null,
            'active'
        ]);

        return {
            success: true,
            id: result.lastID,
            message: 'KYC record added successfully'
        };
    } catch (error) {
        console.error('Error adding KYC record:', error);
        return {
            success: false,
            error: 'Failed to add KYC record'
        };
    }
}

export { db };
