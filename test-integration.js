#!/usr/bin/env node

/**
 * Integration Test Script for Tourist Blockchain System
 * Tests all connections between smart-travel, backend, and KYC-verifier
 */

const axios = require('axios');

const SERVICES = {
    smartTravel: 'http://localhost:3000',
    backend: 'http://localhost:5000',
    kycVerifier: 'http://localhost:3001'
};

const TEST_DATA = {
    tourist: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@test.com',
        phone: '+1234567890',
        country: 'USA',
        documentType: 'passport',
        kycId: 'B9876543',
        arrivalDate: '2025-12-01',
        departureDate: '2025-12-15',
        emergencyContact: '+1234567890',
        address: 'Test Hotel',
        purposeOfVisit: 'Tourism',
        accommodationDetails: 'Test Hotel Room 101'
    }
};

async function testServiceHealth(serviceName, baseUrl) {
    console.log(`\n🔍 Testing ${serviceName} health...`);
    try {
        const response = await axios.get(`${baseUrl}/api/health`, { timeout: 5000 });
        console.log(`✅ ${serviceName} is healthy:`, response.data);
        return true;
    } catch (error) {
        console.log(`❌ ${serviceName} health check failed:`, error.message);
        return false;
    }
}

async function testKYCVerification() {
    console.log('\n🔐 Testing KYC Verification...');
    try {
        const response = await axios.post(`${SERVICES.kycVerifier}/api/verify`, {
            document_number: 'B9876543',
            document_type: 'passport'
        }, { timeout: 10000 });

        if (response.data.success && response.data.verified) {
            console.log('✅ KYC verification successful:', response.data.data.full_name);
            return true;
        } else {
            console.log('❌ KYC verification failed:', response.data.message);
            return false;
        }
    } catch (error) {
        console.log('❌ KYC verification error:', error.message);
        return false;
    }
}

async function testContractDeployment() {
    console.log('\n📦 Testing Smart Contract Deployment...');
    try {
        // Check if deployment info exists
        const fs = require('fs');
        const deploymentInfoPath = './deployment-info.json';

        if (!fs.existsSync(deploymentInfoPath)) {
            console.log('❌ No deployment info found. Contract may not be deployed.');
            return false;
        }

        const deploymentInfo = JSON.parse(fs.readFileSync(deploymentInfoPath, 'utf8'));
        console.log('✅ Contract deployment info found');
        console.log('   Contract Address:', deploymentInfo.contractAddress);
        console.log('   Deployed at:', deploymentInfo.deploymentTime);

        // Test contract connection
        const { ethers } = require('ethers');
        const provider = new ethers.JsonRpcProvider('http://localhost:8545');
        const contractArtifact = require('./Blockchain/artifacts/contracts/TouristIDV2.sol/TouristIDV2.json');

        const contract = new ethers.Contract(
            deploymentInfo.contractAddress,
            contractArtifact.abi,
            provider
        );

        const owner = await contract.owner();
        const totalTourists = await contract.totalTourists();

        console.log('✅ Contract connection successful');
        console.log('   Owner:', owner);
        console.log('   Total Tourists:', totalTourists.toString());

        return true;
    } catch (error) {
        console.log('❌ Contract deployment test failed:', error.message);
        return false;
    }
}

async function testBackendRegistration() {
    console.log('\n📝 Testing Backend Registration...');
    try {
        const payload = {
            name: `${TEST_DATA.tourist.firstName} ${TEST_DATA.tourist.lastName}`,
            nationality: TEST_DATA.tourist.country,
            passportNumber: TEST_DATA.tourist.kycId,
            arrivalDate: TEST_DATA.tourist.arrivalDate,
            departureDate: TEST_DATA.tourist.departureDate,
            emergencyContact: TEST_DATA.tourist.emergencyContact,
            phoneNumber: TEST_DATA.tourist.phone,
            email: TEST_DATA.tourist.email,
            address: TEST_DATA.tourist.address,
            purposeOfVisit: TEST_DATA.tourist.purposeOfVisit,
            accommodationDetails: TEST_DATA.tourist.accommodationDetails,
            documentType: TEST_DATA.tourist.documentType
        };

        const response = await axios.post(`${SERVICES.backend}/api/v2/register`, payload, { timeout: 20000 });

        if (response.data.success) {
            console.log('✅ Backend registration successful');
            console.log('   Tourist ID:', response.data.data?.touristIdHash || 'N/A');
            console.log('   Wallet:', response.data.data?.walletAddress || 'N/A');
            console.log('   Transaction Hash:', response.data.data?.txHash || 'N/A');
            return response.data.data?.touristIdHash;
        } else {
            console.log('❌ Backend registration failed:', response.data.error);
            return null;
        }
    } catch (error) {
        console.log('❌ Backend registration error:', error.response?.data || error.message);
        return null;
    }
}

async function testOTPGeneration(touristIdHash) {
    if (!touristIdHash) {
        console.log('\n⏭️ Skipping OTP test - no tourist ID available');
        return false;
    }

    console.log('\n🔑 Testing OTP Generation...');
    try {
        const response = await axios.post(`${SERVICES.backend}/api/v2/tourist/${encodeURIComponent(touristIdHash)}/otp`, {}, { timeout: 10000 });

        if (response.data.success) {
            console.log('✅ OTP generation successful');
            console.log('   OTP:', response.data.otp || response.data.data?.newOTP || 'N/A');
            return true;
        } else {
            console.log('❌ OTP generation failed:', response.data.error);
            return false;
        }
    } catch (error) {
        console.log('❌ OTP generation error:', error.response?.data || error.message);
        return false;
    }
}

async function testSmartTravelIntegration() {
    console.log('\n🌐 Testing Smart Travel Integration...');
    try {
        // Test if smart-travel is serving the admin registration page
        const response = await axios.get(`${SERVICES.smartTravel}/admin/register-tourist`, { timeout: 5000 });

        if (response.status === 200) {
            console.log('✅ Smart Travel admin registration page accessible');
            return true;
        } else {
            console.log('❌ Smart Travel admin registration page not accessible');
            return false;
        }
    } catch (error) {
        console.log('❌ Smart Travel integration error:', error.message);
        return false;
    }
}

async function runAllTests() {
    console.log('🚀 Starting Integration Tests for Tourist Blockchain System\n');
    console.log('=' * 60);

    const results = {
        smartTravelHealth: false,
        backendHealth: false,
        kycHealth: false,
        contractDeployment: false,
        kycVerification: false,
        backendRegistration: false,
        otpGeneration: false,
        smartTravelIntegration: false
    };

    // Test service health
    results.smartTravelHealth = await testServiceHealth('Smart Travel', SERVICES.smartTravel);
    results.backendHealth = await testServiceHealth('Backend API', SERVICES.backend);
    results.kycHealth = await testServiceHealth('KYC Verifier', SERVICES.kycVerifier);

    // Test contract deployment
    results.contractDeployment = await testContractDeployment();

    // Test KYC verification
    results.kycVerification = await testKYCVerification();

    // Test backend registration
    const touristIdHash = await testBackendRegistration();
    results.backendRegistration = !!touristIdHash;

    // Test OTP generation
    results.otpGeneration = await testOTPGeneration(touristIdHash);

    // Test smart travel integration
    results.smartTravelIntegration = await testSmartTravelIntegration();

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 INTEGRATION TEST SUMMARY');
    console.log('='.repeat(60));

    const totalTests = Object.keys(results).length;
    const passedTests = Object.values(results).filter(Boolean).length;

    console.log(`Total Tests: ${totalTests}`);
    console.log(`Passed: ${passedTests}`);
    console.log(`Failed: ${totalTests - passedTests}`);
    console.log(`Success Rate: ${Math.round((passedTests / totalTests) * 100)}%`);

    console.log('\nDetailed Results:');
    Object.entries(results).forEach(([test, passed]) => {
        console.log(`  ${passed ? '✅' : '❌'} ${test}`);
    });

    if (passedTests === totalTests) {
        console.log('\n🎉 All tests passed! System is fully integrated.');
    } else {
        console.log('\n⚠️ Some tests failed. Please check the service configurations.');
        console.log('\nTroubleshooting Tips:');
        console.log('1. Make sure all services are running:');
        console.log('   - Smart Travel: npm start (in smart-travel folder)');
        console.log('   - Backend: npm start (in Backend folder)');
        console.log('   - KYC Verifier: npm start (in KYC-Verifier folder)');
        console.log('2. Check if blockchain node is running: cd Blockchain && npx hardhat node');
        console.log('3. Verify smart contract is deployed: node deploy-contract.js');
        console.log('4. Check deployment-info.json exists with correct contract address');
        console.log('5. Verify environment variables and database connections');
    }

    return passedTests === totalTests;
}

// Run tests if this script is executed directly
if (require.main === module) {
    runAllTests().then(success => {
        process.exit(success ? 0 : 1);
    }).catch(error => {
        console.error('Test runner error:', error);
        process.exit(1);
    });
}

module.exports = { runAllTests, testServiceHealth, testKYCVerification, testBackendRegistration, testOTPGeneration };
