const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Emergency = require('../models/Emergency');
const User = require('../models/User');
const router = express.Router();

// Police Officer Model (in-memory for demo, use database in production)
const policeOfficers = [
    {
        id: 'POL001',
        badgeNumber: 'POL001',
        password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // 'police123'
        name: 'Inspector Rajesh Kumar',
        station: 'delhi-central',
        rank: 'inspector',
        permissions: ['view_tourists', 'view_alerts', 'generate_efir', 'manage_emergencies']
    },
    {
        id: 'POL002',
        badgeNumber: 'POL002',
        password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // 'police123'
        name: 'Sub Inspector Priya Sharma',
        station: 'delhi-south',
        rank: 'si',
        permissions: ['view_tourists', 'view_alerts', 'generate_efir']
    }
];

// Police authentication middleware
function authenticatePolice(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1] || req.cookies.token;
    
    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
        
        // Check if user is police officer
        if (decoded.role !== 'police') {
            return res.status(403).json({ error: 'Access denied. Police officers only.' });
        }
        
        req.police = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token.' });
    }
}

// Police login
router.post('/login', async (req, res) => {
    try {
        const { badgeNumber, password, station, rank } = req.body;

        // Find police officer
        const officer = policeOfficers.find(o => o.badgeNumber === badgeNumber);
        
        if (!officer) {
            return res.status(401).json({ error: 'Invalid badge number' });
        }

        // Verify password
        const validPassword = await bcrypt.compare(password, officer.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid password' });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                officerId: officer.id,
                badgeNumber: officer.badgeNumber,
                name: officer.name,
                station: officer.station,
                rank: officer.rank,
                permissions: officer.permissions,
                role: 'police'
            },
            process.env.JWT_SECRET || 'fallback-secret',
            { expiresIn: '8h' }
        );

        // Set cookie
        res.cookie('token', token, {
            httpOnly: true,
            sameSite: 'lax',
            secure: false, // change to true in production with HTTPS
            maxAge: 8 * 60 * 60 * 1000 // 8 hours
        });

        res.json({
            success: true,
            message: 'Login successful',
            token,
            officer: {
                id: officer.id,
                badgeNumber: officer.badgeNumber,
                name: officer.name,
                station: officer.station,
                rank: officer.rank,
                permissions: officer.permissions
            }
        });

    } catch (error) {
        console.error('Police login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all tourists
router.get('/tourists', authenticatePolice, async (req, res) => {
    try {
        const tourists = await User.find({ role: 'tourist' })
            .select('digitalId profile currentLocation isActive createdAt lastLogin')
            .lean();

        // Add last known location and status
        const touristsWithStatus = tourists.map(tourist => ({
            ...tourist,
            lastLocation: tourist.currentLocation?.coordinates ? {
                latitude: tourist.currentLocation.coordinates[1],
                longitude: tourist.currentLocation.coordinates[0]
            } : null,
            lastUpdate: tourist.currentLocation?.timestamp || tourist.lastLogin,
            status: tourist.isActive ? 'active' : 'inactive'
        }));

        res.json(touristsWithStatus);

    } catch (error) {
        console.error('Get tourists error:', error);
        res.status(500).json({ error: 'Failed to fetch tourists' });
    }
});

// Get active alerts
router.get('/alerts', authenticatePolice, async (req, res) => {
    try {
        const alerts = await Emergency.find({
            status: { $in: ['active', 'acknowledged'] }
        })
        .populate('userId', 'digitalId profile.firstName profile.lastName')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

        const formattedAlerts = alerts.map(alert => ({
            id: alert._id,
            type: alert.alertType,
            severity: alert.severity,
            status: alert.status,
            timestamp: alert.createdAt,
            location: alert.location ? {
                latitude: alert.location.coordinates[1],
                longitude: alert.location.coordinates[0]
            } : null,
            tourist: alert.userId ? {
                digitalId: alert.userId.digitalId,
                profile: alert.userId.profile
            } : null,
            message: alert.message
        }));

        res.json(formattedAlerts);

    } catch (error) {
        console.error('Get alerts error:', error);
        res.status(500).json({ error: 'Failed to fetch alerts' });
    }
});

// Get dashboard statistics
router.get('/statistics', authenticatePolice, async (req, res) => {
    try {
        const totalTourists = await User.countDocuments({ role: 'tourist' });
        const activeTourists = await User.countDocuments({ role: 'tourist', isActive: true });
        const activeAlerts = await Emergency.countDocuments({ status: 'active' });
        const resolvedAlerts = await Emergency.countDocuments({ status: 'resolved' });
        
        // Count E-FIRs (assuming we store them in Emergency model)
        const efirCount = await Emergency.countDocuments({ 
            'additionalData.efirGenerated': true 
        });

        // High-risk zones (simplified calculation)
        const highRiskZones = 3; // This would be calculated based on alert density

        res.json({
            totalTourists,
            activeTourists,
            activeAlerts,
            resolvedAlerts,
            efirCount,
            highRiskZones,
            lastUpdated: new Date()
        });

    } catch (error) {
        console.error('Get statistics error:', error);
        res.status(500).json({ error: 'Failed to fetch statistics' });
    }
});

// Generate E-FIR
router.post('/efir', authenticatePolice, async (req, res) => {
    try {
        const { touristId, incidentType, description, location } = req.body;

        // Find tourist
        const tourist = await User.findOne({ digitalId: touristId });
        if (!tourist) {
            return res.status(404).json({ error: 'Tourist not found' });
        }

        // Generate E-FIR number
        const efirNumber = `EFIR-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

        // Create emergency record with E-FIR flag
        const emergency = new Emergency({
            userId: tourist._id,
            location: {
                type: 'Point',
                coordinates: [0, 0] // Will be updated with actual location
            },
            alertType: 'efir',
            message: `E-FIR Generated: ${incidentType}`,
            severity: 'high',
            status: 'active',
            additionalData: {
                efirGenerated: true,
                efirNumber: efirNumber,
                incidentType: incidentType,
                description: description,
                location: location,
                generatedBy: req.police.badgeNumber,
                generatedAt: new Date()
            }
        });

        await emergency.save();

        res.json({
            success: true,
            message: 'E-FIR generated successfully',
            efir: {
                efirNumber: efirNumber,
                touristId: touristId,
                incidentType: incidentType,
                description: description,
                location: location,
                createdAt: emergency.createdAt,
                status: 'pending'
            }
        });

    } catch (error) {
        console.error('Generate E-FIR error:', error);
        res.status(500).json({ error: 'Failed to generate E-FIR' });
    }
});

// Get tourist details
router.get('/tourist/:digitalId', authenticatePolice, async (req, res) => {
    try {
        const { digitalId } = req.params;

        const tourist = await User.findOne({ digitalId })
            .select('digitalId profile currentLocation isActive createdAt lastLogin emergencyContacts')
            .lean();

        if (!tourist) {
            return res.status(404).json({ error: 'Tourist not found' });
        }

        // Get tourist's emergency history
        const emergencyHistory = await Emergency.find({ userId: tourist._id })
            .sort({ createdAt: -1 })
            .limit(10)
            .lean();

        res.json({
            tourist: {
                ...tourist,
                lastLocation: tourist.currentLocation?.coordinates ? {
                    latitude: tourist.currentLocation.coordinates[1],
                    longitude: tourist.currentLocation.coordinates[0]
                } : null,
                lastUpdate: tourist.currentLocation?.timestamp || tourist.lastLogin
            },
            emergencyHistory: emergencyHistory.map(emergency => ({
                id: emergency._id,
                type: emergency.alertType,
                severity: emergency.severity,
                status: emergency.status,
                timestamp: emergency.createdAt,
                message: emergency.message
            }))
        });

    } catch (error) {
        console.error('Get tourist details error:', error);
        res.status(500).json({ error: 'Failed to fetch tourist details' });
    }
});

// Update alert status
router.put('/alert/:id/status', authenticatePolice, async (req, res) => {
    try {
        const { id } = req.params;
        const { status, resolution } = req.body;

        const emergency = await Emergency.findById(id);
        if (!emergency) {
            return res.status(404).json({ error: 'Alert not found' });
        }

        emergency.status = status;
        emergency.respondedBy = req.police.officerId;
        
        if (status === 'acknowledged') {
            emergency.responseTime = new Date();
        }

        if (status === 'resolved' && resolution) {
            emergency.resolution = {
                description: resolution,
                resolvedAt: new Date(),
                resolvedBy: req.police.officerId
            };
        }

        await emergency.save();

        res.json({
            success: true,
            message: 'Alert status updated successfully',
            emergency: {
                id: emergency._id,
                status: emergency.status,
                responseTime: emergency.responseTime,
                resolution: emergency.resolution
            }
        });

    } catch (error) {
        console.error('Update alert status error:', error);
        res.status(500).json({ error: 'Failed to update alert status' });
    }
});

// Get heat map data
router.get('/heatmap', authenticatePolice, async (req, res) => {
    try {
        const tourists = await User.find({ 
            role: 'tourist', 
            isActive: true,
            currentLocation: { $exists: true }
        })
        .select('currentLocation digitalId')
        .lean();

        const heatMapData = tourists.map(tourist => {
            if (tourist.currentLocation?.coordinates) {
                return {
                    lat: tourist.currentLocation.coordinates[1],
                    lng: tourist.currentLocation.coordinates[0],
                    intensity: 1.0,
                    touristId: tourist.digitalId
                };
            }
            return null;
        }).filter(point => point !== null);

        res.json(heatMapData);

    } catch (error) {
        console.error('Get heat map data error:', error);
        res.status(500).json({ error: 'Failed to fetch heat map data' });
    }
});

// Get alert trends
router.get('/trends', authenticatePolice, async (req, res) => {
    try {
        const { period = '24h' } = req.query;
        
        let startDate;
        switch (period) {
            case '1h':
                startDate = new Date(Date.now() - 60 * 60 * 1000);
                break;
            case '24h':
                startDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
                break;
            case '7d':
                startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                break;
            default:
                startDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
        }

        const trends = await Emergency.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: {
                        hour: { $hour: '$createdAt' },
                        type: '$alertType'
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { '_id.hour': 1 }
            }
        ]);

        res.json(trends);

    } catch (error) {
        console.error('Get alert trends error:', error);
        res.status(500).json({ error: 'Failed to fetch alert trends' });
    }
});

// Police logout
router.post('/logout', authenticatePolice, (req, res) => {
    res.clearCookie('token');
    res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;
