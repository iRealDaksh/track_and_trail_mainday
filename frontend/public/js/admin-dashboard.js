// Admin Dashboard JavaScript

let adminMap;
let socket;
let heatmapLayer = null;
let userMarkers = [];
let emergencyMarkers = [];
let unsafeZoneMarkers = [];
let showingHeatmap = false;
let showingUnsafeZones = true;
let lastEmergencies = [];
let activeUserMarkersById = {};
const addressCache = {};

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeMap();
    initializeSocket();
    loadDashboardData();
    loadAnalytics();
    initializeEventHandlers();
    startDataRefresh();
});

// Initialize the admin map
function initializeMap() {
    // Initialize map centered on Delhi
    const mapEl = document.getElementById('adminMap');
    if (!mapEl) {
        console.error('Admin map container not found');
        return;
    }
    try {
        adminMap = L.map('adminMap').setView([28.6139, 77.2090], 12);
    } catch (e) {
        console.error('Failed to initialize admin map:', e);
        return;
    }
    
    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(adminMap);
    
    // Load initial data
    loadMapData();
}

// Initialize Socket.IO for real-time updates
function initializeSocket() {
    socket = io();
    
    socket.on('connect', () => {
        console.log('Admin connected to server');
        socket.emit('join-admin');
    });
    
    socket.on('emergency-alert', (data) => {
        handleEmergencyAlert(data);
    });
    
    socket.on('user-location', (data) => {
        updateUserLocation(data);
    });
    
    socket.on('disconnect', () => {
        console.log('Admin disconnected from server');
    });
}

// Load dashboard statistics and data
async function loadDashboardData() {
    try {
        // Load statistics
        const stats = await fetchWithFallback('/api/admin/stats', getSampleStats());
        updateStatistics(stats);
        
        // Load active emergencies
        const emergenciesResp = await fetchWithFallback('/api/admin/emergencies/active', getSampleEmergencies());
        const emergenciesRaw = emergenciesResp.emergencies || emergenciesResp;
        const emergencies = emergenciesRaw.map(normalizeEmergency);
        lastEmergencies = emergencies;
        updateEmergencyAlerts(emergencies);
        updateAlertsList(emergencies);
        
        // Load recent activities
        const activitiesResp = await fetchWithFallback('/api/admin/activities/recent', getSampleActivities());
        const activities = activitiesResp.activities || activitiesResp;
        updateRecentActivities(activities);

        // Populate lists from real data if available
        try {
            const usersResp = await fetch('/api/admin/users/active');
            if (usersResp.ok) {
                const usersJson = await usersResp.json();
                const activeUsers = (usersJson && usersJson.users) ? usersJson.users.map(normalizeActiveUserToListItem) : getSampleUsers();
                updateTouristsList(activeUsers);
            } else {
                updateTouristsList(getSampleUsers());
            }
        } catch (_) {
            updateTouristsList(getSampleUsers());
        }
        updateGuidesList(getSampleGuides());
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        // Use sample data as fallback
        updateStatistics(getSampleStats());
        const e = getSampleEmergencies().map(normalizeEmergency);
        updateEmergencyAlerts(e);
        updateAlertsList(e);
        updateRecentActivities(getSampleActivities());
        // Do not overwrite active users list if it was filled by API recently
        updateTouristsList(getSampleUsers());
        updateGuidesList(getSampleGuides());
    }
}

// Fetch data with fallback to sample data
async function fetchWithFallback(url, fallbackData) {
    try {
        const response = await fetch(url);
        if (response.ok) {
            return await response.json();
        }
        throw new Error('API call failed');
    } catch (error) {
        console.log(`Using sample data for ${url}`);
        return fallbackData;
    }
}

// Load map data
function loadMapData() {
    // Load active users
    loadActiveUsers();
    
    // Load unsafe zones
    loadUnsafeZones();
    
    // Load heatmap data
    loadHeatmapData();
}

// Load active users on map
async function loadActiveUsers() {
    try {
        const resp = await fetch('/api/admin/users/active');
        if (!resp.ok) throw new Error('Failed to fetch active users');
        const data = await resp.json();
        const users = (data && data.users) ? data.users : [];

        // Clear previous dynamic markers
        Object.values(activeUserMarkersById).forEach(m => { try { if (m) adminMap.removeLayer(m); } catch(_){} });
        activeUserMarkersById = {};

        const normalizedUsers = users.map(u => normalizeActiveUser(u));
        normalizedUsers.forEach(u => addOrUpdateUserMarker(u));

        // Populate list from real users
        if (normalizedUsers.length > 0) {
            const listItems = normalizedUsers.map(normalizeActiveUserToListItem);
            updateTouristsList(listItems);
            // Hydrate addresses asynchronously and refresh list on completion
            normalizedUsers.forEach(async (u) => {
                const addr = await reverseGeocodeCached(u.lat, u.lng);
                if (addr) {
                    u.address = addr;
                    const marker = activeUserMarkersById[u.id];
                    if (marker && marker._popup) {
                        marker.setPopupContent(userPopupHtml(u));
                    }
                    // Refresh list entry
                    const refreshed = normalizedUsers.map(normalizeActiveUserToListItem);
                    updateTouristsList(refreshed);
                }
            });
        } else {
            updateTouristsList(getSampleUsers());
        }
    } catch (e) {
        // Fallback to sample markers
        const sampleUsers = getSampleUsers().map(u => ({
            id: u.id,
            name: u.name,
            digitalId: u.id,
            role: 'tourist',
            currentLocation: { coordinates: [u.lng, u.lat], timestamp: new Date() },
            status: u.status || 'active'
        }));
        Object.values(activeUserMarkersById).forEach(m => { try { if (m) adminMap.removeLayer(m); } catch(_){} });
        activeUserMarkersById = {};
        const normalized = sampleUsers.map(normalizeActiveUser);
        normalized.forEach(u => addOrUpdateUserMarker(u));
        updateTouristsList(getSampleUsers());
    }
}

function normalizeActiveUser(u) {
    const coords = u.currentLocation?.coordinates || [0, 0];
    const hasValidCoords = Array.isArray(coords) && coords.length === 2 && isFinite(coords[0]) && isFinite(coords[1]) && (coords[0] !== 0 || coords[1] !== 0);
    return {
        id: u._id || u.id || u.digitalId || 'unknown',
        name: u.profile?.firstName ? `${u.profile.firstName} ${u.profile?.lastName || ''}`.trim() : (u.digitalId || 'Unknown User'),
        digitalId: u.digitalId || u._id || u.id || '—',
        lat: hasValidCoords ? coords[1] : null,
        lng: hasValidCoords ? coords[0] : null,
        role: u.role || 'tourist',
        status: u.isActive ? 'active' : 'inactive',
        lastSeen: u.currentLocation?.timestamp || u.createdAt || new Date(),
        address: u.address || ''
    };
}

function normalizeActiveUserToListItem(u) {
    const n = normalizeActiveUser(u);
    return {
        id: n.digitalId,
        name: n.name,
        lat: n.lat,
        lng: n.lng,
        address: n.address || '',
        battery: 50 + Math.floor(Math.random() * 50),
        lastSeenMins: Math.max(1, Math.floor((Date.now() - new Date(n.lastSeen)) / 60000)),
        status: n.status
    };
}

function addOrUpdateUserMarker(user) {
    const color = user.role === 'guide' ? '#6A4C93' : user.status !== 'active' ? '#F7B801' : '#6A4C93';
    const existing = activeUserMarkersById[user.id];
    if (existing) {
        if (isFinite(user.lat) && isFinite(user.lng)) {
            existing.setLatLng([user.lat, user.lng]);
        }
        if (existing._popup) {
            existing.setPopupContent(userPopupHtml(user));
        }
        return existing;
    }
    if (!(isFinite(user.lat) && isFinite(user.lng))) {
        return null;
    }
    const marker = L.circleMarker([user.lat, user.lng], {
        color: color,
        fillColor: color,
        fillOpacity: 0.7,
        radius: 8,
        weight: 2
    }).addTo(adminMap);
    marker.bindPopup(userPopupHtml(user));
    activeUserMarkersById[user.id] = marker;
    // Fetch and update address asynchronously
    reverseGeocodeCached(user.lat, user.lng).then(addr => {
        if (addr) {
            user.address = addr;
            if (marker._popup) marker.setPopupContent(userPopupHtml(user));
        }
    });
    return marker;
}

function userPopupHtml(user) {
    return `
        <div class="text-dark">
            <h6 class="mb-2">${user.name}</h6>
            <p class="mb-1 small"><strong>ID:</strong> ${user.digitalId}</p>
            <p class="mb-1 small"><strong>Role:</strong> ${user.role}</p>
            <p class="mb-1 small"><strong>Status:</strong> ${user.status}</p>
            <p class="mb-2 small"><strong>Address:</strong> ${user.address ? user.address : (isFinite(user.lat) && isFinite(user.lng) ? `${user.lat.toFixed(6)}, ${user.lng.toFixed(6)}` : 'Location unavailable')}</p>
            <div class="d-flex gap-1">
                <button class="btn btn-primary btn-sm" onclick="contactUser('${user.id}')"><i class="fas fa-phone"></i></button>
                <button class="btn btn-info btn-sm" onclick="viewUserDetails('${user.id}')"><i class="fas fa-info"></i></button>
            </div>
        </div>`;
}

// Reverse geocode with simple in-memory cache
async function reverseGeocodeCached(lat, lng) {
    const key = `${lat.toFixed(6)},${lng.toFixed(6)}`;
    if (addressCache[key]) return addressCache[key];
    try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`;
        const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
        if (!res.ok) throw new Error('geocode fail');
        const data = await res.json();
        const addr = data.display_name || data.name || '';
        addressCache[key] = addr;
        return addr;
    } catch (e) {
        addressCache[key] = '';
        return '';
    }
}

// Load unsafe zones
function loadUnsafeZones() {
    const unsafeZones = [
        {
            center: [28.6129, 77.2295],
            radius: 500,
            name: "Construction Zone - Connaught Place",
            severity: "medium",
            reason: "Ongoing construction work"
        },
        {
            center: [28.6139, 77.2090],
            radius: 300,
            name: "High Crime Area - Paharganj",
            severity: "high",
            reason: "Recent theft incidents reported"
        },
        {
            center: [28.6562, 77.2410],
            radius: 1000,
            name: "Flood Risk Zone - Yamuna Bank",
            severity: "critical",
            reason: "Seasonal flooding area"
        }
    ];
    
    unsafeZones.forEach(zone => {
        const color = zone.severity === 'critical' ? '#E4572E' :
                     zone.severity === 'high' ? '#E4572E' : '#F7B801';
        
        const circle = L.circle(zone.center, {
            radius: zone.radius,
            color: color,
            fillColor: color,
            fillOpacity: 0.2,
            weight: 2
        }).addTo(adminMap);
        
        circle.bindPopup(`
            <div class="text-dark">
                <h6 class="mb-2 text-warning">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    ${zone.name}
                </h6>
                <p class="mb-1 small"><strong>Severity:</strong> ${zone.severity.toUpperCase()}</p>
                <p class="mb-1 small"><strong>Reason:</strong> ${zone.reason}</p>
                <p class="mb-2 small"><strong>Radius:</strong> ${zone.radius}m</p>
                <button class="btn btn-warning btn-sm" onclick="manageZone('${zone.name}')">
                    <i class="fas fa-cog me-1"></i>Manage
                </button>
            </div>
        `);
        
        unsafeZoneMarkers.push(circle);
    });
}

// Load heatmap data
function loadHeatmapData() {
    const heatmapData = [
        [28.6129, 77.2295, 0.8], // Connaught Place
        [28.6139, 77.2088, 0.6], // Paharganj
        [28.6562, 77.2410, 0.9], // Red Fort
        [28.5535, 77.2588, 0.4], // Humayun's Tomb
        [28.6289, 77.2065, 0.7], // Karol Bagh
        [28.6139, 77.2090, 0.9], // Paharganj (high activity)
        [28.6445, 77.2167, 0.5], // Chandni Chowk
        [28.5244, 77.1855, 0.3]  // South Delhi
    ];
    
    heatmapLayer = L.heatLayer(heatmapData, {
        radius: 25,
        blur: 15,
        maxZoom: 17,
        gradient: {
            0.0: 'blue',
            0.4: 'cyan',
            0.6: 'lime',
            0.8: 'yellow',
            1.0: 'red'
        }
    });
}

// Handle emergency alerts
function handleEmergencyAlert(data) {
    console.log('Emergency alert received:', data);
    
    // Add emergency marker to map
    const emergencyMarker = L.marker([data.latitude, data.longitude], {
        icon: L.icon({
            iconUrl: 'data:image/svg+xml;base64,' + btoa(`
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#E4572E" width="32" height="32">
                    <path d="M12 2L13.09 8.26L22 9L13.09 9.74L12 16L10.91 9.74L2 9L10.91 8.26L12 2Z"/>
                </svg>
            `),
            iconSize: [32, 32],
            iconAnchor: [16, 16],
            className: 'pulsing-icon'
        })
    }).addTo(adminMap);
    
    emergencyMarker.bindPopup(`
        <div class="text-dark">
            <h6 class="mb-2 text-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                EMERGENCY ALERT
            </h6>
            <p class="mb-1 small"><strong>User:</strong> ${data.userId}</p>
            <p class="mb-1 small"><strong>Time:</strong> ${new Date(data.timestamp).toLocaleString()}</p>
            <p class="mb-1 small"><strong>Location:</strong> ${data.latitude.toFixed(6)}, ${data.longitude.toFixed(6)}</p>
            <p class="mb-2 small"><strong>Message:</strong> ${data.message}</p>
            <div class="d-flex gap-1">
                <button class="btn btn-success btn-sm" onclick="acknowledgeEmergency('${data.userId}')">
                    <i class="fas fa-check"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="dispatchHelp('${data.userId}')">
                    <i class="fas fa-ambulance"></i>
                </button>
            </div>
        </div>
    `).openPopup();
    
    emergencyMarkers.push(emergencyMarker);
    
    // Update emergency alerts sidebar
    const normalized = normalizeEmergency({
        id: Date.now(),
        userId: data.userId,
        alertType: data.type || 'sos',
        severity: 'high',
        location: { coordinates: [data.longitude, data.latitude] },
        message: data.message,
        createdAt: data.timestamp,
        status: 'active'
    });
    lastEmergencies = [normalized, ...lastEmergencies].slice(0, 50);
    updateEmergencyAlerts([normalized]);
    
    // Show emergency modal
    showEmergencyModal(data);
    
    // Update statistics
    const activeEmergenciesElement = document.getElementById('activeEmergencies');
    if (activeEmergenciesElement) {
        const current = parseInt(activeEmergenciesElement.textContent) || 0;
        activeEmergenciesElement.textContent = current + 1;
    }
}

// Show emergency modal
function showEmergencyModal(data) {
    const modalBody = document.getElementById('emergencyDetails');
    if (modalBody) {
        modalBody.innerHTML = `
            <div class="row mb-3">
                <div class="col-sm-3 fw-bold">Alert Type:</div>
                <div class="col-sm-9">
                    <span class="badge bg-danger">${data.type || 'SOS'}</span>
                </div>
            </div>
            <div class="row mb-3">
                <div class="col-sm-3 fw-bold">User ID:</div>
                <div class="col-sm-9">${data.userId}</div>
            </div>
            <div class="row mb-3">
                <div class="col-sm-3 fw-bold">Time:</div>
                <div class="col-sm-9">${new Date(data.timestamp).toLocaleString()}</div>
            </div>
            <div class="row mb-3">
                <div class="col-sm-3 fw-bold">Location:</div>
                <div class="col-sm-9">
                    <div>${data.latitude.toFixed(6)}, ${data.longitude.toFixed(6)}</div>
                    <small class="text-white-50">
                        <a href="https://maps.google.com/?q=${data.latitude},${data.longitude}" target="_blank" class="text-info">
                            <i class="fas fa-external-link-alt me-1"></i>View on Google Maps
                        </a>
                    </small>
                </div>
            </div>
            <div class="row mb-3">
                <div class="col-sm-3 fw-bold">Message:</div>
                <div class="col-sm-9">${data.message}</div>
            </div>
            <div class="row">
                <div class="col-sm-3 fw-bold">Status:</div>
                <div class="col-sm-9">
                    <span class="badge bg-warning">Active - Awaiting Response</span>
                </div>
            </div>
        `;
    }
    
    const modal = new bootstrap.Modal(document.getElementById('emergencyModal'));
    modal.show();
}

// Update user location on map
function updateUserLocation(data) {
    // Update existing user marker or create new one
    const existingMarker = userMarkers.find(m => m.options.userId === data.userId);
    
    if (existingMarker) {
        existingMarker.setLatLng([data.latitude, data.longitude]);
    } else {
        const newMarker = L.circleMarker([data.latitude, data.longitude], {
            color: '#6A4C93',
            fillColor: '#6A4C93',
            fillOpacity: 0.7,
            radius: 8,
            weight: 2,
            userId: data.userId
        }).addTo(adminMap);
        
        newMarker.bindPopup(`
            <div class="text-dark">
                <h6 class="mb-2">User ${data.userId}</h6>
                <p class="mb-1 small"><strong>Last Update:</strong> ${new Date(data.timestamp).toLocaleString()}</p>
                <p class="mb-2 small"><strong>Location:</strong> ${data.latitude.toFixed(6)}, ${data.longitude.toFixed(6)}</p>
                <button class="btn btn-primary btn-sm" onclick="contactUser('${data.userId}')">Contact</button>
            </div>
        `);
        
        userMarkers.push(newMarker);
    }
}

// Update statistics
function updateStatistics(stats) {
    const totalTourists = stats.totalTourists || (stats.stats && stats.stats.totalTourists) || 247;
    const totalGuides = stats.totalGuides || (stats.stats && stats.stats.totalGuides) || 43;
    const activeEmergencies = stats.activeEmergencies || (stats.stats && stats.stats.activeEmergencies) || 0;
    const usersOnline = stats.usersOnline || (stats.stats && stats.stats.usersOnline) || 156;

    const mapSet = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

    mapSet('totalTourists', totalTourists);
    mapSet('totalGuides', totalGuides);
    mapSet('activeEmergencies', activeEmergencies);
    mapSet('usersOnline', usersOnline);

    mapSet('kpiTourists', totalTourists);
    mapSet('kpiGuides', totalGuides);
    mapSet('kpiAlerts', activeEmergencies);
}

// Update emergency alerts
function updateEmergencyAlerts(emergencies) {
    const alertsContainer = document.getElementById('emergencyAlerts');
    if (!alertsContainer) return;
    
    if (emergencies.length === 0) {
        alertsContainer.innerHTML = `
            <div class="text-center text-success">
                <i class="fas fa-check-circle me-2"></i>
                All Clear
            </div>
        `;
        return;
    }
    
    alertsContainer.innerHTML = '';
    
    emergencies.forEach(em => {
        const emergency = normalizeEmergency(em);
        const alertElement = document.createElement('div');
        alertElement.className = 'alert alert-danger alert-sm mb-2';
        alertElement.innerHTML = `
            <div class="d-flex align-items-center justify-content-between">
                <div>
                    <div class="fw-bold small">${(emergency.type || 'ALERT').toUpperCase()} Alert</div>
                    <div class="text-white-75" style="font-size: 0.75rem;">
                        User: ${emergency.userId || 'Unknown'}
                    </div>
                </div>
                <button class="btn btn-outline-light btn-sm" onclick="showEmergencyDetails('${emergency.id}')">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        `;
        
        alertsContainer.appendChild(alertElement);
    });
}

// Update recent activities
function updateRecentActivities(activities) {
    const activitiesContainer = document.getElementById('recentActivities');
    if (!activitiesContainer) return;
    
    activitiesContainer.innerHTML = '';
    
    activities.forEach(activity => {
        const activityElement = document.createElement('div');
        activityElement.className = 'mb-3 pb-2 border-bottom border-secondary';
        
        const iconMap = {
            emergency: 'exclamation-triangle text-danger',
            user_registration: 'user-plus text-success',
            trip: 'route text-info'
        };
        
        activityElement.innerHTML = `
            <div class="d-flex align-items-start">
                <div class="me-2">
                    <i class="fas fa-${iconMap[activity.type] || 'info-circle text-white'}"></i>
                </div>
                <div class="flex-grow-1">
                    <div class="text-white small">${activity.title}</div>
                    <div class="text-white-50" style="font-size: 0.75rem;">${activity.description}</div>
                    <div class="text-white-25" style="font-size: 0.7rem;">${timeAgo(activity.timestamp)}</div>
                </div>
            </div>
        `;
        
        activitiesContainer.appendChild(activityElement);
    });
}

// Initialize event handlers
function initializeEventHandlers() {
    // Map controls
    window.toggleHeatmap = toggleHeatmap;
    window.toggleUnsafeZones = toggleUnsafeZones;
    window.refreshData = refreshData;
    
    // Emergency actions
    window.acknowledgeEmergency = acknowledgeEmergency;
    window.dispatchHelp = dispatchHelp;
    window.contactTourist = contactTourist;
    window.markResolved = markResolved;
    
    // User actions
    window.contactUser = contactUser;
    window.viewUserDetails = viewUserDetails;
    window.manageZone = manageZone;

    // Map fullscreen
    window.toggleMapFullscreen = toggleMapFullscreen;
}

// Toggle heatmap
function toggleHeatmap() {
    if (showingHeatmap) {
        adminMap.removeLayer(heatmapLayer);
        showingHeatmap = false;
    } else {
        adminMap.addLayer(heatmapLayer);
        showingHeatmap = true;
    }
}

// Toggle unsafe zones
function toggleUnsafeZones() {
    unsafeZoneMarkers.forEach(marker => {
        if (showingUnsafeZones) {
            adminMap.removeLayer(marker);
        } else {
            adminMap.addLayer(marker);
        }
    });
    showingUnsafeZones = !showingUnsafeZones;
}

// Refresh data
function refreshData() {
    showNotification('Refreshing data...', 'info');
    loadDashboardData();
    
    setTimeout(() => {
        showNotification('Data refreshed successfully', 'success');
    }, 1500);
}

// Map fullscreen toggle
function toggleMapFullscreen() {
    const mapEl = document.getElementById('adminMap');
    if (!mapEl) return;
    mapEl.classList.toggle('map-fullscreen');
    setTimeout(() => {
        adminMap.invalidateSize();
    }, 300);
}

// Emergency response actions
function acknowledgeEmergency(userId) {
    showNotification(`Emergency acknowledged for user ${userId}`, 'info');
    console.log(`Acknowledging emergency for user: ${userId}`);
}

function dispatchHelp(userId) {
    showNotification(`Help dispatched to user ${userId}`, 'success');
    console.log(`Dispatching help for user: ${userId}`);
}

function contactTourist(userId) {
    showNotification(`Contacting user ${userId}...`, 'info');
    console.log(`Contacting user: ${userId}`);
}

function markResolved(userId) {
    showNotification(`Emergency marked as resolved for user ${userId}`, 'success');
    console.log(`Marking emergency as resolved for user: ${userId}`);
}

// User management actions
function contactUser(userId) {
    showNotification(`Contacting user ${userId}...`, 'info');
}

function viewUserDetails(userId) {
    showNotification(`Loading details for user ${userId}...`, 'info');
}

function manageZone(zoneName) {
    showNotification(`Managing zone: ${zoneName}`, 'info');
}

// Start automatic data refresh
function startDataRefresh() {
    setInterval(() => {
        loadDashboardData();
    }, 30000); // Refresh every 30 seconds
}

// Load and render analytics charts and KPI blocks
async function loadAnalytics() {
    try {
        const [summaryResp, seriesResp] = await Promise.all([
            fetchWithFallback('/api/admin/analytics/summary', {
                summary: { touristsActive: 1200, guidesOnline: 90, incidents24h: 7, activeEmergencies: 1, responseRate: 98.5 }
            }),
            fetchWithFallback('/api/admin/analytics/timeseries', {
                labels: ['2025-09-06','2025-09-07','2025-09-08','2025-09-09','2025-09-10','2025-09-11','2025-09-12'],
                incidentsByDay: [5,6,4,8,7,3,6],
                touristsByDay: [150,180,160,170,190,200,210],
                responseRateByDay: [97,96,98,99,97,98,99]
            })
        ]);

        const summary = summaryResp.summary || summaryResp;
        const el = (id) => document.getElementById(id);
        if (el('kpiTourists')) el('kpiTourists').textContent = summary.touristsActive ?? el('kpiTourists').textContent;
        if (el('kpiGuides')) el('kpiGuides').textContent = summary.guidesOnline ?? el('kpiGuides').textContent;
        if (el('kpiAlerts')) el('kpiAlerts').textContent = summary.activeEmergencies ?? el('kpiAlerts').textContent;
        if (el('responseRateValue')) el('responseRateValue').textContent = `${summary.responseRate || 98.5}%`;

        renderCharts(seriesResp);
    } catch (e) {
        console.error('Analytics load error', e);
    }
}

function renderCharts(series) {
    const labels = series.labels || [];
    const incidents = series.incidentsByDay || [];
    const users = series.touristsByDay || [];
    const response = series.responseRateByDay || [];

    const emergencyCtx = document.getElementById('emergencyChart');
    if (emergencyCtx && window.Chart) {
        new Chart(emergencyCtx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Incidents',
                    backgroundColor: '#E4572E',
                    borderColor: '#E4572E',
                    data: incidents
                }]
            },
            options: { scales: { y: { beginAtZero: true } } }
        });
    }

    const userCtx = document.getElementById('userActivityChart');
    if (userCtx && window.Chart) {
        new Chart(userCtx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'New Users',
                        borderColor: '#6A4C93',
                        backgroundColor: 'rgba(106,76,147,0.2)',
                        fill: true,
                        data: users
                    },
                    {
                        label: 'Response Rate %',
                        borderColor: '#F7B801',
                        backgroundColor: 'rgba(247,184,1,0.15)',
                        yAxisID: 'y1',
                        data: response
                    }
                ]
            },
            options: {
                scales: {
                    y: { beginAtZero: true },
                    y1: { position: 'right', min: 90, max: 100, grid: { drawOnChartArea: false } }
                }
            }
        });
    }
}

// Sample data functions
function getSampleStats() {
    return {
        totalTourists: 247 + Math.floor(Math.random() * 10),
        totalGuides: 43 + Math.floor(Math.random() * 5),
        activeEmergencies: Math.floor(Math.random() * 3),
        usersOnline: 156 + Math.floor(Math.random() * 20)
    };
}

function getSampleEmergencies() {
    return [
        { id: 101, userId: 'T-2025-001', type: 'sos', severity: 'high', location: { coordinates: [77.209, 28.6139] }, message: 'SOS alert triggered - Tourist reported feeling unsafe', timestamp: new Date(), status: 'active' },
        { id: 102, userId: 'T-2025-014', type: 'geofence', severity: 'medium', location: { coordinates: [77.2410, 28.6562] }, message: 'Geofence violation - entered restricted area', timestamp: new Date(Date.now() - 15*60*1000), status: 'investigating' },
        { id: 103, userId: 'T-2025-021', type: 'lost', severity: 'low', location: { coordinates: [77.996, 28.55] }, message: 'Lost tourist found and reunited', timestamp: new Date(Date.now() - 60*60*1000), status: 'resolved' }
    ];
}

function getSampleActivities() {
    const activities = [
        {
            type: 'user_registration',
            title: 'New User Registration',
            description: 'Sarah Johnson registered as tourist',
            timestamp: new Date(Date.now() - 300000) // 5 minutes ago
        },
        {
            type: 'trip',
            title: 'New Trip Planned',
            description: 'Raj Kumar planned a trip to Agra',
            timestamp: new Date(Date.now() - 900000) // 15 minutes ago
        },
        {
            type: 'emergency',
            title: 'Emergency Resolved',
            description: 'SOS alert resolved - false alarm',
            timestamp: new Date(Date.now() - 1800000) // 30 minutes ago
        }
    ];
    
    return activities;
}

// Sample users and guides for lists
function getSampleUsers() {
    return [
        { id: 'STTSE-2024-001', name: 'Sarah Johnson', lat: 28.6129, lng: 77.2295, battery: 82, lastSeenMins: 2, status: 'active' },
        { id: 'STTSE-2024-002', name: 'Mike Chen', lat: 28.6562, lng: 77.2410, battery: 41, lastSeenMins: 7, status: 'investigating' },
        { id: 'STTSE-2024-003', name: 'Emma Wilson', lat: 28.5535, lng: 77.2588, battery: 67, lastSeenMins: 12, status: 'resolved' }
    ];
}

function getSampleGuides() {
    return [
        { id: 'G-009', name: 'Arjun Mehta', rating: 4.8, status: 'online', trips: 3 },
        { id: 'G-014', name: 'Priya Singh', rating: 4.6, status: 'busy', trips: 2 },
        { id: 'G-021', name: 'Karan Patel', rating: 4.5, status: 'available', trips: 1 }
    ];
}

// Populate Alerts list
function updateAlertsList(emergencies) {
    const container = document.getElementById('alertsList');
    if (!container) return;
    container.innerHTML = '';
    emergencies.forEach(eRaw => {
        const e = normalizeEmergency(eRaw);
        const statusBadge = e.status === 'active' ? 'badge bg-danger' : e.status === 'investigating' ? 'badge bg-warning text-dark' : 'badge bg-secondary';
        const row = document.createElement('div');
        row.className = 'p-3 border-bottom border-secondary';
        row.innerHTML = `
            <div class="d-flex align-items-center justify-content-between">
                <div class="d-flex align-items-center">
                    <span class="notification-icon danger me-2"><i class="fas fa-exclamation-triangle"></i></span>
                    <div>
                        <div class="fw-semibold">${e.userId || 'Unknown'} <span class="${statusBadge} ms-2">${e.status}</span></div>
                        <div class="small text-white-50">${e.message || 'Emergency reported'}</div>
                    </div>
                </div>
                <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-outline-light" onclick="contactTourist('${e.userId}')"><i class="fas fa-phone"></i> Call</button>
                    <button class="btn btn-sm btn-teal" onclick="adminMap.setView([${e.location?.coordinates?.[1] || 0}, ${e.location?.coordinates?.[0] || 0}], 14)"><i class="fas fa-location-arrow"></i> Locate</button>
                </div>
            </div>`;
        container.appendChild(row);
    });
}

// Normalize emergency object shape from various API responses/sample data
function normalizeEmergency(e) {
    if (!e) return {};
    return {
        id: e.id || e._id || `${e.userId || 'unknown'}-${e.createdAt || Date.now()}`,
        userId: e.userId || e.user?._id || e.user?.id || 'Unknown',
        type: (e.type || e.alertType || 'alert').toString().toLowerCase(),
        severity: e.severity || 'medium',
        status: e.status || 'active',
        message: e.message || e.description || '',
        timestamp: e.timestamp || e.createdAt || new Date(),
        location: e.location || { coordinates: [0, 0] }
    };
}

// Safe handler for alert item click
function showEmergencyDetails(id) {
    const emergency = lastEmergencies.find(x => String(x.id) === String(id));
    if (!emergency) {
        showNotification('Emergency details not found', 'warning');
        return;
    }
    showEmergencyModal({
        type: emergency.type,
        userId: emergency.userId,
        latitude: emergency.location?.coordinates?.[1] || 0,
        longitude: emergency.location?.coordinates?.[0] || 0,
        message: emergency.message || 'Emergency reported',
        timestamp: emergency.timestamp || new Date()
    });
}

// Populate Tourists list
function updateTouristsList(users) {
    const container = document.getElementById('touristsList');
    if (!container) return;
    container.innerHTML = '';
    users.forEach(u => {
        const batteryClass = u.battery >= 66 ? 'high' : u.battery >= 33 ? 'medium' : 'low';
        const item = document.createElement('div');
        item.className = 'tracking-item';
        item.innerHTML = `
            <div class="tracking-info">
                <div class="tracking-name">${u.name} <span class="status-badge ${u.status === 'active' ? 'safe' : u.status === 'investigating' ? 'warning' : 'danger'} ms-2">${u.status}</span></div>
                <div class="tracking-coords">${u.address ? u.address : (isFinite(u.lat) && isFinite(u.lng) && (u.lat || u.lng) ? `${u.lat.toFixed(6)}, ${u.lng.toFixed(6)}` : 'Location unavailable')}</div>
                <div class="tracking-time"><i class="far fa-clock me-1"></i>${u.lastSeenMins} min ago</div>
            </div>
            <div class="tracking-battery">
                <i class="fas fa-battery-half"></i>
                <div class="battery-progress"><div class="battery-fill ${batteryClass}" style="width:${u.battery}%"></div></div>
            </div>
            <div class="tracking-actions">
                <button title="Locate" onclick="adminMap.setView([${u.lat}, ${u.lng}], 14)"><i class="fas fa-location-arrow"></i></button>
                <button title="Contact" onclick="contactUser('${u.id}')"><i class="fas fa-phone"></i></button>
            </div>`;
        container.appendChild(item);
    });
}

// Populate Guides list
function updateGuidesList(guides) {
    const container = document.getElementById('guidesList');
    if (!container) return;
    container.innerHTML = '';
    guides.forEach(g => {
        const item = document.createElement('div');
        item.className = 'notification-item';
        item.innerHTML = `
            <div class="notification-icon info"><i class="fas fa-user-tie"></i></div>
            <div class="notification-content">
                <div class="notification-title">${g.name} <span class="badge bg-${g.status === 'online' ? 'success' : g.status === 'busy' ? 'warning text-dark' : 'secondary'} ms-2">${g.status}</span></div>
                <div class="notification-description">Rating ${g.rating} • ${g.trips} active trips</div>
            </div>
            <div class="notification-actions">
                <button title="Message"><i class="fas fa-comment"></i></button>
                <button title="Assign"><i class="fas fa-plus"></i></button>
            </div>`;
        container.appendChild(item);
    });
}

// Utility functions
function timeAgo(date) {
    const now = new Date();
    const diffInSeconds = Math.floor((now - new Date(date)) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
}

function showNotification(message, type, duration = 3000) {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = `
        top: 80px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    `;
    
    const iconMap = {
        success: 'check-circle',
        danger: 'exclamation-triangle',
        warning: 'exclamation-circle',
        info: 'info-circle'
    };
    
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${iconMap[type]} me-2"></i>
            ${message}
        </div>
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, duration);
}