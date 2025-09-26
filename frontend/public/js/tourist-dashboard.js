// Tourist Dashboard JavaScript - Enhanced for Hackathon

let map;
let userMarker;
let currentLocation = null;
let socket;
let watchId = null;
let safetyScore = 85;
let voiceRecognition = null;
let currentLanguage = 'en';

// Initialize the tourist dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeMultilingualVoiceCommands();
    initializeDashboard();
    initializeMap();
    initializeSocket();
    initializeLocationTracking();
    initializeEventHandlers();
    initializeVoiceAssistant();
    initializeSafetyMeter();
    startLocationWatch();
    startSafetyScoreUpdates();
    initializeVoiceLanguageDropdown();
    initializeBattery();
});

// Initialize multilingual voice commands
function initializeMultilingualVoiceCommands() {
    window.voiceCommands = {
        'en-US': {
            name: 'English',
            commands: {
                'emergency': () => triggerEmergency(),
                'help': () => triggerHelp(),
                'panic': () => triggerEmergency(),
                'safe': () => safetyCheckIn(),
                'home': () => goHome(),
                'location': () => showLocation(),
                'map': () => centerMap(),
                'status': () => showStatus(),
                'battery': () => showBattery(),
                'guide': () => findGuide()
            },
            responses: {
                'emergency': 'Emergency alert activated. Help is on the way.',
                'help': 'Available commands: emergency, safe, home, location, map, status.',
                'safe': 'Safety check-in recorded. You are marked as safe.',
                'home': 'Navigating to home location.',
                'location': 'Showing your current location.',
                'map': 'Centering map on your location.',
                'status': 'Checking your safety status.',
                'battery': 'Showing battery information.',
                'guide': 'Finding nearby guides for assistance.'
            }
        },
        'hi-IN': {
            name: 'हिंदी',
            commands: {
                'आपातकाल': () => triggerEmergency(),
                'मदद': () => triggerHelp(),
                'सुरक्षित': () => safetyCheckIn(),
                'घर': () => goHome(),
                'स्थान': () => showLocation(),
                'नक्शा': () => centerMap(),
                'स्थिति': () => showStatus(),
                'बैटरी': () => showBattery(),
                'गाइड': () => findGuide()
            },
            responses: {
                'आपातकाल': 'आपातकालीन अलर्ट सक्रिय। मदद आ रही है।',
                'मदद': 'उपलब्ध कमांड: आपातकाल, सुरक्षित, घर, स्थान, नक्शा।',
                'सुरक्षित': 'सुरक्षा चेक-इन रिकॉर्ड किया गया। आप सुरक्षित हैं।',
                'घर': 'घर के स्थान पर नेविगेट कर रहे हैं।',
                'स्थान': 'आपका वर्तमान स्थान दिखा रहे हैं।',
                'नक्शा': 'आपके स्थान पर नक्शा केंद्रित कर रहे हैं।',
                'स्थिति': 'आपकी सुरक्षा स्थिति जांच रहे हैं।',
                'बैटरी': 'बैटरी की जानकारी दिखा रहे हैं।',
                'गाइड': 'सहायता के लिए निकटतम गाइड खोज रहे हैं।'
            }
        },
        'ur-PK': {
            name: 'اردو',
            commands: {
                'ہنگامی حالت': () => triggerEmergency(),
                'مدد': () => triggerHelp(),
                'محفوظ': () => safetyCheckIn(),
                'گھر': () => goHome(),
                'مقام': () => showLocation(),
                'نقشہ': () => centerMap(),
                'حالت': () => showStatus(),
                'بیٹری': () => showBattery(),
                'گائیڈ': () => findGuide()
            },
            responses: {
                'ہنگامی حالت': 'ہنگامی الرٹ فعال۔ مدد آ رہی ہے۔',
                'مدد': 'دستیاب کمانڈز: ہنگامی حالت، محفوظ، گھر، مقام، نقشہ۔',
                'محفوظ': 'حفاظتی چیک ان ریکارڈ ہوا۔ آپ محفوظ ہیں۔',
                'گھر': 'گھر کی جگہ پر نیویگیٹ کر رہے ہیں۔',
                'مقام': 'آپ کا موجودہ مقام دکھا رہے ہیں۔',
                'نقشہ': 'آپ کے مقام پر نقشہ مرکوز کر رہے ہیں۔',
                'حالت': 'آپ کی حفاظتی حالت چیک کر رہے ہیں۔',
                'بیٹری': 'بیٹری کی معلومات دکھا رہے ہیں۔',
                'گائیڈ': 'مدد کے لیے قریبی گائیڈ تلاش کر رہے ہیں۔'
            }
        },
        'bn-BD': {
            name: 'বাংলা',
            commands: {
                'জরুরি অবস্থা': () => triggerEmergency(),
                'সাহায্য': () => triggerHelp(),
                'নিরাপদ': () => safetyCheckIn(),
                'বাড়ি': () => goHome(),
                'অবস্থান': () => showLocation(),
                'মানচিত্র': () => centerMap(),
                'অবস্থা': () => showStatus(),
                'ব্যাটারি': () => showBattery(),
                'গাইড': () => findGuide()
            },
            responses: {
                'জরুরি অবস্থা': 'জরুরি সতর্কতা সক্রিয়। সাহায্য আসছে।',
                'সাহায্য': 'উপলব্ধ কমান্ড: জরুরি অবস্থা, নিরাপদ, বাড়ি, অবস্থান।',
                'নিরাপদ': 'নিরাপত্তা চেক-ইন রেকর্ড করা হয়েছে। আপনি নিরাপদ।',
                'বাড়ি': 'বাড়ির অবস্থানে নেভিগেট করছি।',
                'অবস্থান': 'আপনার বর্তমান অবস্থান দেখাচ্ছি।',
                'মানচিত্র': 'আপনার অবস্থানে মানচিত্র কেন্দ্রীভূত করছি।',
                'অবস্থা': 'আপনার নিরাপত্তা অবস্থা পরীক্ষা করছি।',
                'ব্যাটারি': 'ব্যাটারির তথ্য দেখাচ্ছি।',
                'গাইড': 'সহায়তার জন্য কাছাকাছি গাইড খুঁজছি।'
            }
        },
        'ta-IN': {
            name: 'தமிழ்',
            commands: {
                'அவசரநிலை': () => triggerEmergency(),
                'உதவி': () => triggerHelp(),
                'பாதுகாப்பு': () => safetyCheckIn(),
                'வீடு': () => goHome(),
                'இடம்': () => showLocation(),
                'வரைபடம்': () => centerMap(),
                'நிலை': () => showStatus(),
                'பேட்டரி': () => showBattery(),
                'வழிகாட்டி': () => findGuide()
            },
            responses: {
                'அவசரநிலை': 'அவசர எச்சரிக்கை செயல்படுத்தப்பட்டது। உதவி வருகிறது।',
                'உதவி': 'கிடைக்கும் கட்டளைகள்: அவசரநிலை, பாதுகாப்பு, வீடு, இடம்।',
                'பாதுகாப்பு': 'பாதுகாப்பு சரிபார்ப்பு பதிவு செய்யப்பட்டது। நீங்கள் பாதுகாப்பாக உள்ளீர்கள்।',
                'வீடு': 'வீட்டு இடத்திற்கு வழிசெலுத்துகிறோம்।',
                'இடம்': 'உங்கள் தற்போதைய இடத்தைக் காட்டுகிறோம்।',
                'வரைபடம்': 'உங்கள் இடத்தில் வரைபடத்தை மையப்படுத்துகிறோம்।',
                'நிலை': 'உங்கள் பாதுகாப்பு நிலையை சரிபார்க்கிறோம்।',
                'பேட்டரி': 'பேட்டரி தகவலைக் காட்டுகிறோம்।',
                'வழிகாட்டி': 'உதவிக்காக அருகிலுள்ள வழிகாட்டிகளைத் தேடுகிறோம்।'
            }
        }
    };
}

// Initialize dashboard with sample data
function initializeDashboard() {
    populateTrackingList();
    populateNotifications();
    updateDashboardStats();
    
    // Update time every second
    setInterval(updateTime, 1000);
    
    // Initialize geofence waves animation
    initializeGeofenceWaves();
}

// Initialize Safety Score Meter with animations
function initializeSafetyMeter() {
    const safetyScoreElement = document.getElementById('safetyScore');
    if (safetyScoreElement) {
        animateCounter(safetyScoreElement, safetyScore, 2000);
    }
}

// Start safety score updates
function startSafetyScoreUpdates() {
    setInterval(() => {
        // Simulate safety score changes
        const change = Math.random() > 0.5 ? 1 : -1;
        const newScore = Math.max(0, Math.min(100, safetyScore + change));
        
        if (newScore !== safetyScore) {
            safetyScore = newScore;
            updateSafetyScore(safetyScore);
        }
    }, 10000); // Update every 10 seconds
}

// Update safety score with animation
function updateSafetyScore(score) {
    const safetyScoreElement = document.getElementById('safetyScore');
    const safetyLabel = document.querySelector('.safety-score-label');
    
    if (safetyScoreElement) {
        animateCounter(safetyScoreElement, score, 1000);
    }
    
    if (safetyLabel) {
        let label = 'Safe Zone';
        if (score < 30) label = 'High Risk';
        else if (score < 60) label = 'Caution';
        else if (score < 80) label = 'Moderate';
        
        safetyLabel.textContent = label;
    }
    
    // Show notification for significant changes
    if (Math.abs(score - safetyScore) > 10) {
        const type = score > safetyScore ? 'success' : 'warning';
        const message = score > safetyScore ? 'Safety conditions improved!' : 'Safety alert: Conditions changed';
        showNotification(message, type);
    }
}

// Animate counter with easing
function animateCounter(element, target, duration = 1000) {
    const start = parseInt(element.textContent) || 0;
    const startTime = performance.now();
    
    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function
        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start + (target - start) * easeOutCubic);
        
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }
    
    requestAnimationFrame(animate);
}

// Initialize Voice Assistant
function initializeVoiceAssistant() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        voiceRecognition = new SpeechRecognition();
        
        voiceRecognition.continuous = false;
        voiceRecognition.interimResults = false;
        
        // Set initial language from localStorage or default to English
        const savedLang = localStorage.getItem('selectedLanguage') || 'en-US';
        voiceRecognition.lang = savedLang;
        
        voiceRecognition.onstart = function() {
            const voiceButton = document.getElementById('voiceButton');
            if (voiceButton) {
                voiceButton.classList.add('listening');
            }
            
            // Show current language being used
            const currentLang = localStorage.getItem('selectedLanguage') || 'en-US';
            const langNames = {
                'en-US': 'English', 'hi-IN': 'हिंदी', 'ur-PK': 'اردو', 'bn-BD': 'বাংলা',
                'mr-IN': 'मराठी', 'ta-IN': 'தமிழ்', 'te-IN': 'తెలుగు', 'gu-IN': 'ગુજરાતી',
                'kn-IN': 'ಕನ್ನಡ', 'ml-IN': 'മലയാളം', 'pa-IN': 'ਪੰਜਾਬੀ', 'as-IN': 'অসমীয়া', 'nag-IN': 'Nagamese'
            };
            showNotification(`🎤 Listening in ${langNames[currentLang]}...`, 'info', 2000);
        };
        
        voiceRecognition.onend = function() {
            const voiceButton = document.getElementById('voiceButton');
            if (voiceButton) {
                voiceButton.classList.remove('listening');
            }
        };
        
        voiceRecognition.onresult = function(event) {
            const command = event.results[0][0].transcript;
            const confidence = event.results[0][0].confidence;
            
            // Show confidence level for debugging
            console.log(`Voice command: "${command}" (confidence: ${confidence})`);
            processVoiceCommand(command);
        };
        
        voiceRecognition.onerror = function(event) {
            console.error('Voice recognition error:', event.error);
            
            const currentLang = localStorage.getItem('selectedLanguage') || 'en-US';
            const errorMessages = {
                'en-US': 'Voice recognition error. Please try again.',
                'hi-IN': 'आवाज पहचान में त्रुटि। कृपया पुनः प्रयास करें।',
                'ur-PK': 'آواز کی شناخت میں خرابی۔ براہ کرم دوبارہ کوشش کریں۔',
                'bn-BD': 'ভয়েস রিকগনিশন ত্রুটি। অনুগ্রহ করে আবার চেষ্টা করুন।',
                'mr-IN': 'आवाज ओळख त्रुटी. कृपया पुन्हा प्रयत्न करा.',
                'ta-IN': 'குரல் அடையாளம் பிழை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.',
                'te-IN': 'వాయిస్ రికగ్నిశన్ లోపం. దయచేసి మళ్లీ ప్రయత్నించండి.',
                'gu-IN': 'વૉઇસ રિકગ્નિશન ભૂલ. કૃપા કરીને ફરી પ્રયાસ કરો.',
                'kn-IN': 'ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ದೋಷ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
                'ml-IN': 'വോയ്‌സ് റെക്കഗ്നിഷൻ പിശക്. ദയവായി വീണ്ടും ശ്രമിക്കുക.',
                'pa-IN': 'ਆਵਾਜ਼ ਪਛਾਣ ਗਲਤੀ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
                'as-IN': 'কণ্ঠস্বৰ চিনাক্তকৰণ ত্ৰুটি। অনুগ্ৰহ কৰি পুনৰ চেষ্টা কৰক।',
                'nag-IN': 'Voice recognition error. Please try again.'
            };
            
            showNotification(errorMessages[currentLang] || errorMessages['en-US'], 'warning');
        };
        
        // Store reference globally for language switching
        window.voiceRecognition = voiceRecognition;
    } else {
        showNotification('Voice recognition not supported in this browser', 'warning');
    }
}

// Start voice recognition with language check
function startVoiceRecognition() {
    if (voiceRecognition) {
        try {
            // Update language before starting
            const currentLang = localStorage.getItem('selectedLanguage') || 'en-US';
            voiceRecognition.lang = currentLang;
            
            // Check if language is supported
            const supportedLanguages = [
                'en-US', 'hi-IN', 'ur-PK', 'bn-BD', 'mr-IN', 
                'ta-IN', 'te-IN', 'gu-IN', 'kn-IN', 'ml-IN', 
                'pa-IN', 'as-IN'
            ];
            
            if (!supportedLanguages.includes(currentLang)) {
                // Fallback to English for unsupported languages like Nagamese
                voiceRecognition.lang = 'en-US';
                showNotification('Using English for voice recognition as selected language may not be fully supported', 'info');
            }
            
            voiceRecognition.start();
        } catch (error) {
            console.error('Voice recognition start error:', error);
            showNotification('Voice recognition not available.', 'warning');
        }
    }
}

// Updated setLanguage function with proper voice recognition update
function setLanguage(langCode) {
    currentLanguage = langCode;
    localStorage.setItem('selectedLanguage', langCode);
    
    const switcher = document.getElementById('languageSwitcher');
    if (switcher) {
        switcher.classList.remove('show');
    }
    
    // Update voice recognition language if available
    if (voiceRecognition) {
        voiceRecognition.lang = langCode;
        
        // For languages with limited browser support, show a note
        const limitedSupportLangs = ['nag-IN', 'as-IN'];
        if (limitedSupportLangs.includes(langCode)) {
            setTimeout(() => {
                showNotification('Note: Voice recognition for this language may have limited accuracy. Commands will still work.', 'info', 5000);
            }, 2000);
        }
    }
    
    // Update global voice recognition reference
    if (window.voiceRecognition) {
        window.voiceRecognition.lang = langCode;
    }
    
    const langNames = {
        'en-US': 'English', 'hi-IN': 'हिंदी', 'ur-PK': 'اردو', 'bn-BD': 'বাংলা',
        'mr-IN': 'मराठी', 'ta-IN': 'தமிழ்', 'te-IN': 'తెలుగు', 'gu-IN': 'ગુજરાતી',
        'kn-IN': 'ಕನ್ನಡ', 'ml-IN': 'മലയാളം', 'pa-IN': 'ਪੰਜਾਬੀ', 'as-IN': 'অসমীয়া', 'nag-IN': 'Nagamese'
    };
    
    showNotification(`Language switched to ${langNames[langCode]}`, 'success');
    showVoiceCommandsHelp(langCode);
}

// Initialize the map
function initializeMap() {
    // Initialize map centered on NYC (Central Park)
    map = L.map('map').setView([40.7824, -73.9655], 13);
    
    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: ' OpenStreetMap contributors'
    }).addTo(map);
    
    // Add sample unsafe zones
    addUnsafeZones();
    
    // Add sample points of interest
    addPointsOfInterest();
}

// Initialize Socket.IO
function initializeSocket() {
    socket = io();
    
    socket.on('connect', () => {
        console.log('Connected to server');
        socket.emit('join-user', 'demo-user');
    });
    
    socket.on('geofence-alert', (data) => {
        showGeofenceAlert(data);
    });
    
    socket.on('emergency-response', (data) => {
        showNotification(`Emergency response: ${data.message}`, 'info');
    });
}

// Initialize location tracking
function initializeLocationTracking() {
    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                currentLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                };
                
                updateMapLocation(currentLocation);
                updateLocationDisplay(currentLocation);
                updateLocationName(currentLocation);
                sendLocationToServer(currentLocation);
            },
            (error) => {
                console.error('Geolocation error:', error);
                showNotification('Could not get your location. Using default location.', 'warning');
                
                // Use default location (NYC Central Park)
                currentLocation = { latitude: 40.7824, longitude: -73.9655 };
                updateMapLocation(currentLocation);
            }
        );
    } else {
        showNotification('Geolocation not supported by your browser.', 'error');
    }
}

// Update map with user location
function updateMapLocation(location) {
    const { latitude, longitude } = location;
    
    // Remove existing marker
    if (userMarker) {
        map.removeLayer(userMarker);
    }
    
    // Add user marker
    userMarker = L.marker([latitude, longitude], {
        icon: L.icon({
            iconUrl: 'data:image/svg+xml;base64,' + btoa(`
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#6A4C93" width="24" height="24">
                    <circle cx="12" cy="12" r="8" fill="#6A4C93"/>
                    <circle cx="12" cy="12" r="4" fill="white"/>
                </svg>
            `),
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        })
    }).addTo(map);
    
    // Add accuracy circle
    const accuracyCircle = L.circle([latitude, longitude], {
        radius: 50,
        color: '#6A4C93',
        fillColor: '#6A4C93',
        fillOpacity: 0.2,
        weight: 2
    }).addTo(map);
    
    // Pan to user location
    map.setView([latitude, longitude], 15);
    
    // Send location update
    if (socket) {
        socket.emit('location-update', {
            userId: 'demo-user',
            latitude,
            longitude,
            timestamp: new Date()
        });
    }
}

// Update location display
function updateLocationDisplay(location) {
    const locationText = document.getElementById('currentLocationText');
    const lastUpdate = document.getElementById('lastLocationUpdate');
    
    if (locationText) {
        locationText.textContent = `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
    }
    
    if (lastUpdate) {
        lastUpdate.textContent = new Date().toLocaleTimeString();
    }
}

// Reverse geocode to a human-readable place name and update #currentLocationName
async function updateLocationName(location) {
    const nameEl = document.getElementById('currentLocationName');
    if (!nameEl || !location) return;
    try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(location.latitude)}&lon=${encodeURIComponent(location.longitude)}`;
        const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
        if (!res.ok) throw new Error('Reverse geocoding failed');
        const data = await res.json();
        const label = data.display_name || data.name || `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
        nameEl.textContent = label;
    } catch (e) {
        nameEl.textContent = `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
    }
}

// Send current location to backend to persist and enable nearby features
async function sendLocationToServer(location) {
    try {
        await fetch('/api/user/location', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ latitude: location.latitude, longitude: location.longitude })
        });
    } catch (e) {
        // non-blocking
        console.warn('Failed to send location to server');
    }
}

// Start watching location
function startLocationWatch() {
    if ('geolocation' in navigator) {
        watchId = navigator.geolocation.watchPosition(
            (position) => {
                currentLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                };
                
                updateMapLocation(currentLocation);
                updateLocationDisplay(currentLocation);
                updateLocationName(currentLocation);
                sendLocationToServer(currentLocation);
                
                // Check for geofencing alerts
                checkGeofencing(currentLocation);
            },
            (error) => {
                console.error('Watch position error:', error);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 30000
            }
        );
    }
}

// Add unsafe zones to map
function addUnsafeZones() {
    const unsafeZones = [
        {
            center: [28.6129, 77.2295],
            radius: 500,
            name: "Construction Zone",
            color: '#F7B801'
        },
        {
            center: [28.6139, 77.2090],
            radius: 300,
            name: "High Crime Area",
            color: '#E4572E'
        },
        {
            center: [28.6562, 77.2410],
            radius: 1000,
            name: "Flood Risk Zone",
            color: '#E4572E'
        }
    ];
    
    unsafeZones.forEach(zone => {
        const circle = L.circle(zone.center, {
            radius: zone.radius,
            color: zone.color,
            fillColor: zone.color,
            fillOpacity: 0.2,
            weight: 2
        }).addTo(map);
        
        circle.bindPopup(`
            <div class="text-dark">
                <h6 class="mb-2 text-warning">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    ${zone.name}
                </h6>
                <p class="mb-2 small">This area has been marked as potentially unsafe.</p>
                <p class="mb-0 small text-muted">Radius: ${zone.radius}m</p>
            </div>
        `);
    });
}

// Add points of interest
function addPointsOfInterest() {
    const pois = [
        {
            position: [28.6562, 77.2410],
            name: "Red Fort",
            type: "historical",
            icon: "fas fa-monument",
            color: "#6A4C93"
        },
        {
            position: [28.6129, 77.2295],
            name: "Connaught Place",
            type: "shopping",
            icon: "fas fa-shopping-bag",
            color: "#F7B801"
        },
        {
            position: [28.5535, 77.2588],
            name: "Humayun's Tomb",
            type: "historical",
            icon: "fas fa-monument",
            color: "#6A4C93"
        },
        {
            position: [28.6139, 77.2088],
            name: "Guide - Raj Kumar",
            type: "guide",
            icon: "fas fa-user-tie",
            color: "#6A4C93"
        }
    ];
    
    pois.forEach(poi => {
        const marker = L.marker(poi.position, {
            icon: L.divIcon({
                html: `<i class="${poi.icon}" style="color: ${poi.color}; font-size: 16px;"></i>`,
                iconSize: [20, 20],
                className: 'custom-div-icon bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm'
            })
        }).addTo(map);
        
        let popupContent = `
            <div class="text-dark">
                <h6 class="mb-2">
                    <i class="${poi.icon} me-2" style="color: ${poi.color};"></i>
                    ${poi.name}
                </h6>
                <p class="mb-2 small">${poi.type.charAt(0).toUpperCase() + poi.type.slice(1)}</p>
        `;
        
        if (poi.type === 'guide') {
            popupContent += `
                <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-primary" onclick="bookGuide('${poi.name}')">
                        <i class="fas fa-calendar me-1"></i>Book
                    </button>
                    <button class="btn btn-sm btn-success" onclick="contactGuide('${poi.name}')">
                        <i class="fas fa-phone me-1"></i>Call
                    </button>
                </div>
            `;
        }
        
        popupContent += `</div>`;
        marker.bindPopup(popupContent);
    });
}

// Initialize event handlers
function initializeEventHandlers() {
    // SOS Button with enhanced feedback
    const sosButton = document.getElementById('sosButton');
    if (sosButton) {
        sosButton.addEventListener('click', sendSOS);
        
        // Add long press for emergency
        let pressTimer;
        sosButton.addEventListener('mousedown', () => {
            pressTimer = setTimeout(() => {
                sendSOS();
                navigator.vibrate && navigator.vibrate([200, 100, 200]);
            }, 2000);
        });
        
        sosButton.addEventListener('mouseup', () => {
            clearTimeout(pressTimer);
        });
    }
    
    // Voice button
    const voiceButton = document.getElementById('voiceButton');
    if (voiceButton) {
        voiceButton.addEventListener('click', startVoiceRecognition);
    }
    
    // Center location button
    const centerBtn = document.getElementById('centerLocationBtn');
    if (centerBtn) {
        centerBtn.addEventListener('click', centerOnLocation);
    }
    
    // Find guides button
    const guidesBtn = document.getElementById('findGuidesBtn');
    if (guidesBtn) {
        guidesBtn.addEventListener('click', () => {
            window.location.href = '/guide';
        });
    }
    
    // Transport button
    const transportBtn = document.getElementById('transportBtn');
    if (transportBtn) {
        transportBtn.addEventListener('click', showTransportInfo);
    }
    
    // Enhanced button interactions with ripple effects
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', function(e) {
            // Add ripple effect
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
}

// Send SOS alert
function sendSOS() {
    if (!currentLocation) {
        showNotification('Location not available. Please enable GPS.', 'warning');
        return;
    }
    
    const sosData = {
        userId: 'demo-user',
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        message: 'Emergency SOS Alert from Tourist Dashboard',
        timestamp: new Date()
    };
    
    // Emit SOS alert
    socket.emit('sos-alert', sosData);
    
    // Update modal content
    document.getElementById('sosLocationText').textContent = 
        `${currentLocation.latitude.toFixed(6)}, ${currentLocation.longitude.toFixed(6)}`;
    document.getElementById('sosTimeText').textContent = new Date().toLocaleString();
    
    // Show SOS modal
    const sosModal = new bootstrap.Modal(document.getElementById('sosModal'));
    sosModal.show();
    
    // Add alert to recent notifications
    addRecentAlert('SOS Alert sent successfully!', 'danger');
    
    showNotification('SOS Alert sent! Help is on the way.', 'success');
}

// Cancel SOS
function cancelSOS() {
    const sosModal = bootstrap.Modal.getInstance(document.getElementById('sosModal'));
    sosModal.hide();
    
    showNotification('SOS Alert cancelled.', 'info');
    addRecentAlert('SOS Alert cancelled by user', 'warning');
}

// Call emergency services (demo)
function callEmergency() {
    showNotification('Calling emergency services... (Demo)', 'info');
    
    // In a real app, this would initiate a phone call
    setTimeout(() => {
        showNotification('Connected to emergency dispatcher (Demo)', 'success');
    }, 2000);
}

// Center map on user location
function centerOnLocation() {
    if (currentLocation) {
        map.setView([currentLocation.latitude, currentLocation.longitude], 16);
    } else {
        showNotification('Location not available', 'warning');
    }
}

// Show transport info
function showTransportInfo() {
    const transportInfo = `
        <div class="p-3">
            <h6 class="text-white mb-3">
                <i class="fas fa-bus text-teal me-2"></i>
                Nearby Transport
            </h6>
            <div class="mb-2">
                <div class="d-flex justify-content-between align-items-center">
                    <span class="text-white-75">Bus Route 52</span>
                    <span class="badge bg-success">2 min</span>
                </div>
                <small class="text-white-50">To Connaught Place</small>
            </div>
            <div class="mb-2">
                <div class="d-flex justify-content-between align-items-center">
                    <span class="text-white-75">Metro - Blue Line</span>
                    <span class="badge bg-info">5 min walk</span>
                </div>
                <small class="text-white-50">Rajiv Chowk Station</small>
            </div>
            <div class="mb-2">
                <div class="d-flex justify-content-between align-items-center">
                    <span class="text-white-75">Auto Rickshaw</span>
                    <span class="badge bg-warning">Available</span>
                </div>
                <small class="text-white-50">₹50-80 to CP</small>
            </div>
        </div>
    `;
    
    // Create popup
    const popup = L.popup()
        .setLatLng([currentLocation.latitude, currentLocation.longitude])
        .setContent(transportInfo)
        .openOn(map);
}

// Check geofencing
function checkGeofencing(location) {
    const unsafeZones = [
        { lat: 28.6129, lng: 77.2295, radius: 500, name: "Construction Zone" },
        { lat: 28.6139, lng: 77.2090, radius: 300, name: "High Crime Area" },
        { lat: 28.6562, lng: 77.2410, radius: 1000, name: "Flood Risk Zone" }
    ];
    
    unsafeZones.forEach(zone => {
        const distance = calculateDistance(
            location.latitude,
            location.longitude,
            zone.lat,
            zone.lng
        );
        
        if (distance <= zone.radius) {
            showGeofenceAlert({
                zone: zone.name,
                distance: Math.round(distance),
                message: `Warning: You are in ${zone.name}`
            });
        }
    });
}

// Show geofence alert
function showGeofenceAlert(data) {
    document.getElementById('geofenceTitle').textContent = data.zone;
    document.getElementById('geofenceMessage').textContent = data.message;
    
    const geofenceModal = new bootstrap.Modal(document.getElementById('geofenceModal'));
    geofenceModal.show();
    
    addRecentAlert(`Entered ${data.zone}`, 'warning');
}

// Calculate distance between two points
function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng/2) * Math.sin(dLng/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Add recent alert
function addRecentAlert(message, type) {
    const alertsContainer = document.getElementById('recentAlerts');
    if (!alertsContainer) return;
    
    const alertElement = document.createElement('div');
    alertElement.className = `alert alert-${type} alert-sm mb-2`;
    alertElement.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${type === 'danger' ? 'exclamation-triangle' : type === 'warning' ? 'exclamation-circle' : 'info-circle'} me-2"></i>
            <div>
                <div class="small">${message}</div>
                <div class="text-white-50" style="font-size: 0.75rem;">${new Date().toLocaleTimeString()}</div>
            </div>
        </div>
    `;
    
    alertsContainer.insertBefore(alertElement, alertsContainer.firstChild);
    
    // Keep only last 5 alerts
    while (alertsContainer.children.length > 5) {
        alertsContainer.removeChild(alertsContainer.lastChild);
    }
}

// Show profile modal (placeholder)
function showProfile() {
    showNotification('Profile management coming soon!', 'info');
}

// Show trips modal (placeholder)
function showTrips() {
    showNotification('Trip management coming soon!', 'info');
}

// Book guide (placeholder)
function bookGuide(guideName) {
    showNotification(`Booking request sent to ${guideName}!`, 'success');
}

// Contact guide (placeholder)
function contactGuide(guideName) {
    showNotification(`Calling ${guideName}... (Demo)`, 'info');
}

// Dashboard interaction functions
function callPerson(name) {
    showNotification(`Calling ${name}...`, 'info');
}

function messagePerson(name) {
    showNotification(`Sending message to ${name}...`, 'info');
}

function acknowledgeNotification(button) {
    const notificationItem = button.closest('.notification-item');
    notificationItem.style.opacity = '0.5';
    showNotification('Notification acknowledged', 'success');
}

function dismissNotification(button) {
    const notificationItem = button.closest('.notification-item');
    notificationItem.style.transform = 'translateX(100%)';
    setTimeout(() => {
        notificationItem.remove();
        updateNotificationCount();
    }, 300);
    showNotification('Notification dismissed', 'info');
}

function clearAllNotifications() {
    const notificationsList = document.getElementById('notificationsList');
    const notifications = notificationsList.querySelectorAll('.notification-item');
    
    notifications.forEach((notification, index) => {
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, index * 100);
    });
    
    setTimeout(() => {
        updateNotificationCount();
    }, notifications.length * 100);
    
    showNotification('All notifications cleared', 'info');
}

function updateNotificationCount() {
    const notificationCount = document.getElementById('notificationCount');
    const remainingNotifications = document.querySelectorAll('.notification-item').length;
    notificationCount.textContent = remainingNotifications;
}

function callGuide() {
    showNotification('Calling your assigned guide...', 'info');
}

function sendMessage() {
    showNotification('Opening message interface...', 'info');
}

function findNearbyGuides() {
    showNotification('Searching for nearby guides...', 'info');
}

function shareLocation() {
    if (navigator.share) {
        navigator.share({
            title: 'My Location',
            text: 'Here is my current location',
            url: window.location.href
        });
    } else {
        showNotification('Location shared successfully', 'success');
    }
}

function safetyCheckIn() {
    showNotification('Safety check-in completed', 'success');
}

function getDirections() {
    showNotification('Opening directions...', 'info');
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        showNotification('Logging out...', 'info');
        setTimeout(() => {
            window.location.href = '/';
        }, 1000);
    }
}

// Notification function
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

// Enhanced geofence toast with better animations
function showGeofenceToast(type = 'warning', title = 'Zone Alert', message = 'You are entering a monitored area.') {
    const existingToast = document.getElementById('geofenceToast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.id = 'geofenceToast';
    toast.className = `geofence-toast ${type}`;
    
    const iconMap = {
        warning: 'fas fa-exclamation-triangle',
        danger: 'fas fa-exclamation-circle',
        safe: 'fas fa-shield-alt',
        info: 'fas fa-info-circle'
    };
    
    toast.innerHTML = `
        <div class="geofence-toast-header">
            <div class="geofence-toast-icon ${type}">
                <i class="${iconMap[type]}"></i>
            </div>
            <h6 class="geofence-toast-title">${title}</h6>
        </div>
        <p class="geofence-toast-message">${message}</p>
        <button class="btn btn-sm btn-outline-light mt-2" onclick="dismissGeofenceToast()">
            <i class="fas fa-times me-1"></i>Dismiss
        </button>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        dismissGeofenceToast();
    }, 8000);
    
    playNotificationSound(type);
}

// Dismiss geofence toast
function dismissGeofenceToast() {
    const toast = document.getElementById('geofenceToast');
    if (toast) {
        toast.classList.remove('show');
        playNotificationSound('dismiss');
    }
}

// Play notification sound
function playNotificationSound(type) {
    if ('AudioContext' in window || 'webkitAudioContext' in window) {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            const frequencies = {
                danger: 800,
                warning: 600,
                safe: 400,
                info: 300
            };
            
            oscillator.frequency.setValueAtTime(frequencies[type] || 500, audioContext.currentTime);
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            console.log('Audio context not available');
        }
    }
}

// Start voice recognition
function startVoiceRecognition() {
    if (voiceRecognition) {
        try {
            voiceRecognition.start();
            showNotification('Listening... Speak your command.', 'info');
        } catch (error) {
            showNotification('Voice recognition not available.', 'warning');
        }
    }
}

// Process voice commands - UPDATED FOR MULTILINGUAL SUPPORT
function processVoiceCommand(command) {
    const lowerCommand = command.toLowerCase().trim();
    const currentLang = localStorage.getItem('selectedLanguage') || 'en-US';
    
    showNotification(`🎤 Command: "${command}"`, 'info');
    
    let commandExecuted = false;
    
    // Check if the language exists in our global voice commands
    if (window.voiceCommands && window.voiceCommands[currentLang]) {
        const langCommands = window.voiceCommands[currentLang].commands;
        
        for (const [key, action] of Object.entries(langCommands)) {
            if (lowerCommand.includes(key.toLowerCase())) {
                try {
                    action();
                    commandExecuted = true;
                    addTimelineItem('info', 'Voice Command', `Executed: ${key}`, 'now');
                    break;
                } catch (error) {
                    console.error('Error executing command:', error);
                    showNotification('Error executing command', 'error');
                    return;
                }
            }
        }
    }
    
    // If command not found, show localized error message
    if (!commandExecuted) {
        const errorMessages = {
            'en-US': 'Command not recognized. Say "help" for available commands.',
            'hi-IN': 'कमांड पहचाना नहीं गया। कृपया "मदद" बोलें उपलब्ध कमांड के लिए।',
            'ur-PK': 'کمانڈ کی شناخت نہیں ہوئی۔ دستیاب کمانڈز کے لیے "مدد" کہیں۔',
            'bn-BD': 'কমান্ড চিনতে পারিনি। উপলব্ধ কমান্ডের জন্য "সাহায্য" বলুন।',
            'mr-IN': 'आदेश ओळखला नाही। उपलब्ध आदेशांसाठी "मदत" म्हणा।',
            'ta-IN': 'கட்டளை அடையாளம் காணப்படவில்லை। கிடைக்கும் கட்டளைகளுக்கு "உதவி" என்று சொல்லுங்கள்।',
            'te-IN': 'కమాండ్ గుర్తించబడలేదు। అందుబాటులో ఉన్న కమాండ్‌ల కోసం "సహాయం" అని చెప్పండి।',
            'gu-IN': 'આદેશ ઓળખાયો નથી। ઉપલબ્ધ આદેશો માટે "મદદ" કહો।',
            'kn-IN': 'ಆಜ್ಞೆ ಗುರುತಿಸಲಾಗಿಲ್ಲ। ಲಭ್ಯವಿರುವ ಆಜ್ಞೆಗಳಿಗಾಗಿ "ಸಹಾಯ" ಎಂದು ಹೇಳಿ।',
            'ml-IN': 'കമാൻഡ് തിരിച്ചറിഞ്ഞില്ല। ലഭ്യമായ കമാൻഡുകൾക്കായി "സഹായം" എന്ന് പറയുക।',
            'pa-IN': 'ਆਵਾਜ਼ ਪਛਾਣ ਗਲਤੀ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
            'as-IN': 'কণ্ঠস্বৰ চিনাক্তকৰণ ত্ৰুটি। অনুগ্ৰহ কৰি পুনৰ চেষ্টা কৰক।',
            'nag-IN': 'Command recognize nai kori. Available commands laga "help" kobi.'
        };
        
        const errorMessage = errorMessages[currentLang] || errorMessages['en-US'];
        showNotification(errorMessage, 'warning');
        
        // Use text-to-speech for error message if available
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(errorMessage);
            utterance.lang = currentLang;
            speechSynthesis.speak(utterance);
        }
    }
}

// Missing voice command functions - Add these
function toggleTheme(mode) {
    if (mode === 'night') {
        document.body.classList.add('night-mode');
        localStorage.setItem('theme', 'night');
        showNotification('🌙 Night mode activated', 'success');
    } else {
        document.body.classList.remove('night-mode');
        localStorage.setItem('theme', 'day');
        showNotification('☀️ Day mode activated', 'success');
    }
}

function callGuide() {
    showNotification('📞 Connecting to nearest guide...', 'info');
    addTimelineItem('info', 'Guide Call', 'Attempting to connect with nearby guide', 'now');
    
    setTimeout(() => {
        showNotification('✅ Connected to Guide: Raj Kumar (+91-9876543210)', 'success');
        addTimelineItem('success', 'Guide Connected', 'Successfully connected to local guide', 'now');
    }, 2000);
}

function showVoiceHelp() {
    const currentLang = localStorage.getItem('selectedLanguage') || 'en-US';
    showVoiceCommandsHelp(currentLang);
}

// Updated setLanguage function
function setLanguage(langCode) {
    currentLanguage = langCode;
    localStorage.setItem('selectedLanguage', langCode);
    
    const switcher = document.getElementById('languageSwitcher');
    if (switcher) {
        switcher.classList.remove('show');
    }
    
    // Update voice recognition language if available
    if (voiceRecognition) {
        voiceRecognition.lang = langCode;
    }
    
    const langNames = {
        'en-US': 'English', 'hi-IN': 'हिंदी', 'ur-PK': 'اردو', 'bn-BD': 'বাংলা',
        'mr-IN': 'मराठी', 'ta-IN': 'தமிழ்', 'te-IN': 'తెలుగు', 'gu-IN': 'ગુજરાતી',
        'kn-IN': 'ಕನ್ನಡ', 'ml-IN': 'മലയാളം', 'pa-IN': 'ਪੰਜਾਬੀ', 'as-IN': 'অসমীয়া', 'nag-IN': 'Nagamese'
    };
    
    showNotification(`Language switched to ${langNames[langCode]}`, 'success');
    showVoiceCommandsHelp(langCode);
}

// Enhanced showVoiceCommandsHelp function
function showVoiceCommandsHelp(langCode) {
    if (!window.voiceCommands || !window.voiceCommands[langCode]) return;
    
    const commands = Object.keys(window.voiceCommands[langCode].commands);
    const langName = window.voiceCommands[langCode].name;
    
    const helpMessages = {
        'en-US': `🎤 Voice Commands in ${langName}:\n📍 Navigation: ${commands.slice(0, 4).join(', ')}\n🚨 Safety: ${commands.slice(4, 8).join(', ')}\n⚙️ Settings: ${commands.slice(8).join(', ')}\n\nSay any command!`,
        'hi-IN': `🎤 ${langName} में आवाज कमांड:\n📍 नेवीगेशन: ${commands.slice(0, 4).join(', ')}\n🚨 सुरक्षा: ${commands.slice(4, 8).join(', ')}\n⚙️ सेटिंग्स: ${commands.slice(8).join(', ')}\n\nकोई भी कमांड बोलें!`,
        'ur-PK': `🎤 ${langName} میں آواز کمانڈز:\n📍 نیویگیشن: ${commands.slice(0, 4).join(', ')}\n🚨 حفاظت: ${commands.slice(4, 8).join(', ')}\n⚙️ سیٹنگز: ${commands.slice(8).join(', ')}\n\nکوئی بھی کمانڈ بولیں!`
    };
    
    const helpMessage = helpMessages[langCode] || helpMessages['en-US'];
    showNotification(helpMessage, 'info', 10000);
    
    if ('speechSynthesis' in window) {
        const shortMessage = langCode === 'en-US' ? 
            `Voice commands available in ${langName}. Say emergency, help, or go home.` :
            `${langName} में आवाज कमांड उपलब्ध हैं। आपातकाल, मदद, या घर जाओ कहें।`;
        
        const utterance = new SpeechSynthesisUtterance(shortMessage);
        utterance.lang = langCode;
        speechSynthesis.speak(utterance);
    }
}

// Text-to-speech function
function speak(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = currentLanguage === 'hi' ? 'hi-IN' : 'en-US';
        utterance.rate = 0.8;
        speechSynthesis.speak(utterance);
    }
}

// Toggle voice assistant
function toggleVoiceAssistant() {
    startVoiceRecognition();
}

// Enhanced accordion functionality
function toggleAccordion(button) {
    const content = button.nextElementSibling;
    const icon = button.querySelector('.accordion-icon');
    const allAccordions = document.querySelectorAll('.accordion-content');
    const allIcons = document.querySelectorAll('.accordion-icon');
    
    allAccordions.forEach((acc, index) => {
        if (acc !== content) {
            acc.classList.remove('show');
            allIcons[index].classList.remove('rotated');
        }
    });
    
    if (content.classList.contains('show')) {
        content.classList.remove('show');
        icon.classList.remove('rotated');
    } else {
        content.classList.add('show');
        icon.classList.add('rotated');
    }
}

// Enhanced heatmap toggle
function toggleHeatmap() {
    const isActive = document.body.classList.toggle('heatmap-active');
    showNotification(isActive ? 'Heatmap enabled' : 'Heatmap disabled', 'info');
    
    const button = event.target.closest('button');
    if (button) {
        button.classList.toggle('active');
    }
}

// Enhanced cluster toggle
function toggleClusters() {
    const isActive = document.body.classList.toggle('clusters-active');
    showNotification(isActive ? 'Tourist clusters shown' : 'Tourist clusters hidden', 'info');
    
    const button = event.target.closest('button');
    if (button) {
        button.classList.toggle('active');
    }
}

// Enhanced Toast Functions
function dismissToast() {
    const toast = document.getElementById('geofenceToast');
    if (toast) {
        toast.classList.remove('show');
        playNotificationSound('dismiss');
    }
}

function acknowledgeAlert() {
    const toast = document.getElementById('geofenceToast');
    if (toast) {
        toast.classList.remove('show');
        showNotification('Alert acknowledged', 'success');
        playNotificationSound('success');
        
        // Add to timeline
        addTimelineItem('safe', 'System Online', 'All safety systems are operational', '5 minutes ago');
    }
}

// Enhanced Map Functions
function centerMap() {
    if (map && userLocation) {
        map.setView([userLocation.latitude, userLocation.longitude], 15);
        showNotification('Map centered on your location', 'info');
    }
}

// Enhanced Geofence Toast with Sound and Animations
function showGeofenceToast(type = 'warning', title = 'Zone Alert', message = 'You are entering a monitored area.') {
    const toast = document.getElementById('geofenceToast');
    const icon = toast.querySelector('.geofence-toast-icon');
    const titleEl = toast.querySelector('.geofence-toast-title');
    const messageEl = toast.querySelector('.geofence-toast-message');
    
    // Update content
    titleEl.textContent = title;
    messageEl.textContent = message;
    
    // Update styling based on type
    toast.className = `geofence-toast ${type}`;
    icon.className = `geofence-toast-icon ${type}`;
    
    // Update icon based on type
    const iconElement = icon.querySelector('i');
    switch(type) {
        case 'danger':
            iconElement.className = 'fas fa-exclamation-triangle';
            break;
        case 'warning':
            iconElement.className = 'fas fa-exclamation-triangle';
            break;
        case 'safe':
            iconElement.className = 'fas fa-shield-alt';
            break;
        case 'info':
            iconElement.className = 'fas fa-info-circle';
            break;
    }
    
    // Show toast with enhanced animation
    toast.classList.add('show');
    playNotificationSound(type);
    
    // Auto hide after 8 seconds (longer for better UX)
    setTimeout(() => {
        if (toast.classList.contains('show')) {
            toast.classList.remove('show');
        }
    }, 8000);
}

// Enhanced Timeline Functions
function addTimelineItem(type, title, description, time) {
    const timeline = document.querySelector('.alert-timeline');
    if (!timeline) return;
    
    const timelineItem = document.createElement('div');
    timelineItem.className = `timeline-item ${type}`;
    timelineItem.innerHTML = `
        <div class="timeline-content">
            <div class="timeline-time">
                <i class="fas fa-clock me-1"></i>
                ${time}
            </div>
            <div class="timeline-title">${title}</div>
            <div class="timeline-description">${description}</div>
        </div>
    `;
    
    // Add to top of timeline
    timeline.insertBefore(timelineItem, timeline.firstChild);
    
    // Limit to 5 items
    const items = timeline.querySelectorAll('.timeline-item');
    if (items.length > 5) {
        timeline.removeChild(items[items.length - 1]);
    }
    
    // Animate in
    timelineItem.style.opacity = '0';
    timelineItem.style.transform = 'translateX(-20px)';
    setTimeout(() => {
        timelineItem.style.transition = 'all 0.3s ease';
        timelineItem.style.opacity = '1';
        timelineItem.style.transform = 'translateX(0)';
    }, 100);
}

// Enhanced Safety Score Animation
function updateSafetyScore(newScore, newLabel) {
    const scoreElement = document.getElementById('safetyScore');
    const labelElement = document.querySelector('.safety-score-label');
    
    if (scoreElement && labelElement) {
        // Animate score change
        const currentScore = parseInt(scoreElement.textContent) || 0;
        const targetScore = parseInt(newScore) || 85;
        
        animateNumber(scoreElement, currentScore, targetScore, 1000);
        
        // Update label with fade effect
        labelElement.style.opacity = '0';
        setTimeout(() => {
            labelElement.textContent = newLabel || 'Safe Zone';
            labelElement.style.opacity = '1';
        }, 500);
        
        // Update circle color based on score
        const circle = document.querySelector('.safety-score-circle');
        if (circle) {
            if (targetScore >= 80) {
                circle.style.background = 'conic-gradient(var(--status-safe) 0deg 90deg, var(--pastel-mint) 90deg 180deg, var(--status-warning) 180deg 270deg, var(--status-danger) 270deg 360deg)';
            } else if (targetScore >= 60) {
                circle.style.background = 'conic-gradient(var(--status-warning) 0deg 90deg, var(--pastel-peach) 90deg 180deg, var(--status-danger) 180deg 270deg, var(--status-safe) 270deg 360deg)';
            } else {
                circle.style.background = 'conic-gradient(var(--status-danger) 0deg 90deg, var(--pastel-coral) 90deg 180deg, var(--status-warning) 180deg 270deg, var(--status-safe) 270deg 360deg)';
            }
        }
    }
}

// Number Animation Helper
function animateNumber(element, start, end, duration) {
    const range = end - start;
    const startTime = performance.now();
    
    function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function
        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start + (range * easeOutCubic));
        
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }
    
    requestAnimationFrame(updateNumber);
}

// Enhanced Night Mode Toggle
function toggleNightMode() {
    document.body.classList.toggle('night-mode');
    const isNightMode = document.body.classList.contains('night-mode');
    
    showNotification(
        `${isNightMode ? 'Night' : 'Day'} mode activated`, 
        'info'
    );
    
    // Save preference
    localStorage.setItem('nightMode', isNightMode);
}

// Enhanced Panic Button with Haptic Feedback
function enhancePanicButton() {
    const panicButton = document.getElementById('sosButton');
    if (!panicButton) return;
    
    let pressTimer;
    let isPressed = false;
    
    panicButton.addEventListener('mousedown', startPress);
    panicButton.addEventListener('mouseup', endPress);
    panicButton.addEventListener('mouseleave', endPress);
    panicButton.addEventListener('touchstart', startPress);
    panicButton.addEventListener('touchend', endPress);
    
    function startPress(e) {
        e.preventDefault();
        isPressed = true;
        panicButton.classList.add('pressing');
        
        // Haptic feedback on mobile
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
        
        // Long press detection (2 seconds)
        pressTimer = setTimeout(() => {
            if (isPressed) {
                sendSOS();
                panicButton.classList.remove('pressing');
            }
        }, 2000);
    }
    
    function endPress() {
        isPressed = false;
        clearTimeout(pressTimer);
        panicButton.classList.remove('pressing');
    }
}

// Enhanced Voice Assistant Functions with 13 Indian Languages
function enhanceVoiceAssistant() {
    const voiceButton = document.getElementById('voiceButton');
    const languageSwitcher = document.getElementById('languageSwitcher');
    
    if (!voiceButton) return;
    
    // Update language switcher with all 13 languages
    if (languageSwitcher) {
        languageSwitcher.innerHTML = `
            <div class="language-option" onclick="setLanguage('en-US')">
                <span class="flag">🇺🇸</span>
                <span class="lang-name">English</span>
            </div>
            <div class="language-option" onclick="setLanguage('hi-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">हिंदी</span>
            </div>
            <div class="language-option" onclick="setLanguage('ur-PK')">
                <span class="flag">🇵🇰</span>
                <span class="lang-name">اردو</span>
            </div>
            <div class="language-option" onclick="setLanguage('bn-BD')">
                <span class="flag">🇧🇩</span>
                <span class="lang-name">বাংলা</span>
            </div>
            <div class="language-option" onclick="setLanguage('mr-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">मराठी</span>
            </div>
            <div class="language-option" onclick="setLanguage('ta-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">தமிழ்</span>
            </div>
            <div class="language-option" onclick="setLanguage('te-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">తెలుగు</span>
            </div>
            <div class="language-option" onclick="setLanguage('gu-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">ગુજરાતી</span>
            </div>
            <div class="language-option" onclick="setLanguage('kn-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">ಕನ್ನಡ</span>
            </div>
            <div class="language-option" onclick="setLanguage('ml-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">മലയാളം</span>
            </div>
            <div class="language-option" onclick="setLanguage('pa-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">ਪੰਜਾਬੀ</span>
            </div>
            <div class="language-option" onclick="setLanguage('as-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">অসমীয়া</span>
            </div>
            <div class="language-option" onclick="setLanguage('nag-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">Nagamese</span>
            </div>
        `;
    }
    
    // Add click outside to close language switcher
    document.addEventListener('click', (e) => {
        if (!voiceButton.contains(e.target) && !languageSwitcher.contains(e.target)) {
            languageSwitcher.classList.remove('show');
        }
    });
    
    // Enhanced voice commands with better recognition
    const enhancedCommands = {
        'help': () => {
            speak('Available commands: emergency, location, guide, status, directions, check in');
            showNotification('Voice commands available', 'info');
        },
        'emergency': () => sendSOS(),
        'panic': () => sendSOS(),
        'sos': () => sendSOS(),
        'location': () => shareLocation(),
        'guide': () => findNearbyGuides(),
        'status': () => safetyCheckIn(),
        'directions': () => getDirections(),
        'check in': () => safetyCheckIn(),
        'night mode': () => toggleNightMode(),
        'center map': () => centerMap()
    };
    
    // Override the existing processVoiceCommand function
    window.processVoiceCommand = function(command) {
        const lowerCommand = command.toLowerCase().trim();
        
        for (const [key, action] of Object.entries(enhancedCommands)) {
            if (lowerCommand.includes(key)) {
                action();
                addTimelineItem('info', 'Voice Command', `Executed: ${key}`, 'now');
                return;
            }
        }
        
        speak('Command not recognized. Say help for available commands.');
        showNotification('Command not recognized', 'warning');
    };
}

// Set language with proper voice command integration
function setLanguage(langCode) {
    currentLanguage = langCode;
    localStorage.setItem('selectedLanguage', langCode);
    
    const switcher = document.getElementById('languageSwitcher');
    if (switcher) {
        switcher.classList.remove('show');
    }
    
    // Update voice recognition language if available
    if (window.recognition) {
        window.recognition.lang = langCode;
    }
    
    // Update global voice recognition reference
    if (window.voiceRecognition) {
        window.voiceRecognition.lang = langCode;
    }
    
    const langNames = {
        'en-US': 'English', 'hi-IN': 'हिंदी', 'ur-PK': 'اردو', 'bn-BD': 'বাংলা',
        'mr-IN': 'मराठी', 'ta-IN': 'தமிழ்', 'te-IN': 'తెలుగు', 'gu-IN': 'ગુજરાતી',
        'kn-IN': 'ಕನ್ನಡ', 'ml-IN': 'മലയാളം', 'pa-IN': 'ਪੰਜਾਬੀ', 'as-IN': 'অসমীয়া', 'nag-IN': 'Nagamese'
    };
    
    showNotification(`Language switched to ${langNames[langCode]}`, 'success');
    
    // Show voice commands help for the selected language
    showVoiceCommandsHelp(langCode);
}

// Show voice commands help for selected language
function showVoiceCommandsHelp(langCode) {
    if (!window.voiceCommands || !window.voiceCommands[langCode]) return;
    
    const commands = Object.keys(window.voiceCommands[langCode].commands);
    const langName = window.voiceCommands[langCode].name;
    
    const helpMessages = {
        'en-US': `🎤 Voice commands available in ${langName}:\n• ${commands.slice(0, 6).join('\n• ')}\n...and more! Say "help" anytime.`,
        'hi-IN': `🎤 ${langName} में उपलब्ध आवाज कमांड:\n• ${commands.slice(0, 6).join('\n• ')}\n...और भी! कभी भी "मदद" कहें।`,
        'ur-PK': `🎤 ${langName} میں دستیاب آواز کمانڈز:\n• ${commands.slice(0, 6).join('\n• ')}\n...اور بھی! کبھی بھی "مدد" کہیں۔`,
        'bn-BD': `🎤 ${langName} এ উপলব্ধ ভয়েস কমান্ড:\n• ${commands.slice(0, 6).join('\n• ')}\n...আরও আছে! যেকোনো সময় "সাহায্য" বলুন।`,
        'mr-IN': `🎤 ${langName} मध्ये उपलब्ध आवाज आदेश:\n• ${commands.slice(0, 6).join('\n• ')}\n...आणि बरेच काही! कधीही "मदत" म्हणा।`,
        'ta-IN': `🎤 ${langName} இல் கிடைக்கும் குரல் கட்டளைகள்:\n• ${commands.slice(0, 6).join('\n• ')}\n...மேலும் பல! எப்போது வேண்டுமானாலும் "உதவி" என்று சொல்லுங்கள்।`,
        'te-IN': `🎤 ${langName} లో అందుబాటులో ఉన్న వాయిస్ కమాండ్లు:\n• ${commands.slice(0, 6).join('\n• ')}\n...మరిన్ని! ఎప్పుడైనా "సహాయం" అని చెప్పండి।`,
        'gu-IN': `🎤 ${langName} માં ઉપલબ્ધ વૉઇસ કમાન્ડ્સ:\n• ${commands.slice(0, 6).join('\n• ')}\n...અને વધુ! કોઈપણ સમયે "મદદ" કહો।`,
        'kn-IN': `🎤 ${langName} ನಲ್ಲಿ ಲಭ್ಯವಿರುವ ಧ್ವನಿ ಆಜ್ಞೆಗಳು:\n• ${commands.slice(0, 6).join('\n• ')}\n...ಮತ್ತು ಇನ್ನಷ್ಟು! ಯಾವಾಗ ಬೇಕಾದರೂ "ಸಹಾಯ" ಎಂದು ಹೇಳಿ।`,
        'ml-IN': `🎤 ${langName} ൽ ലഭ്യമായ ശബ്ദ കമാൻഡുകൾ:\n• ${commands.slice(0, 6).join('\n• ')}\n...കൂടുതൽ! എപ്പോൾ വേണമെങ്കിലും "സഹായം" എന്ന് പറയുക।`,
        'pa-IN': `🎤 ${langName} ਵਿੱਚ ਉਪਲਬਧ ਆਵਾਜ਼ ਕਮਾਂਡਾਂ:\n• ${commands.slice(0, 6).join('\n• ')}\n...ਅਤੇ ਹੋਰ! ਕਿਸੇ ਵੀ ਸਮੇਂ "ਮਦਦ" ਕਹੋ।`,
        'as-IN': `🎤 ${langName} ত উপলব্ধ কণ্ঠস্বৰ আদেশ:\n• ${commands.slice(0, 6).join('\n• ')}\n...আৰু অধিক! যিকোনো সময়ত "সহায়" কওক।`,
        'nag-IN': `🎤 ${langName} te available voice commands:\n• ${commands.slice(0, 6).join('\n• ')}\n...and more! Anytime "help" kobi.`
    };
    
    showNotification(helpMessages[langCode] || helpMessages['en-US'], 'info', 8000);
}

// Text-to-speech function
function speak(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = currentLanguage === 'hi' ? 'hi-IN' : 'en-US';
        utterance.rate = 0.8;
        speechSynthesis.speak(utterance);
    }
}

// Toggle voice assistant
function toggleVoiceAssistant() {
    startVoiceRecognition();
}

// Enhanced accordion functionality
function toggleAccordion(button) {
    const content = button.nextElementSibling;
    const icon = button.querySelector('.accordion-icon');
    const allAccordions = document.querySelectorAll('.accordion-content');
    const allIcons = document.querySelectorAll('.accordion-icon');
    
    allAccordions.forEach((acc, index) => {
        if (acc !== content) {
            acc.classList.remove('show');
            allIcons[index].classList.remove('rotated');
        }
    });
    
    if (content.classList.contains('show')) {
        content.classList.remove('show');
        icon.classList.remove('rotated');
    } else {
        content.classList.add('show');
        icon.classList.add('rotated');
    }
}

// Enhanced heatmap toggle
function toggleHeatmap() {
    const isActive = document.body.classList.toggle('heatmap-active');
    showNotification(isActive ? 'Heatmap enabled' : 'Heatmap disabled', 'info');
    
    const button = event.target.closest('button');
    if (button) {
        button.classList.toggle('active');
    }
}

// Enhanced cluster toggle
function toggleClusters() {
    const isActive = document.body.classList.toggle('clusters-active');
    showNotification(isActive ? 'Tourist clusters shown' : 'Tourist clusters hidden', 'info');
    
    const button = event.target.closest('button');
    if (button) {
        button.classList.toggle('active');
    }
}

// Enhanced Toast Functions
function dismissToast() {
    const toast = document.getElementById('geofenceToast');
    if (toast) {
        toast.classList.remove('show');
        playNotificationSound('dismiss');
    }
}

function acknowledgeAlert() {
    const toast = document.getElementById('geofenceToast');
    if (toast) {
        toast.classList.remove('show');
        showNotification('Alert acknowledged', 'success');
        playNotificationSound('success');
        
        // Add to timeline
        addTimelineItem('safe', 'System Online', 'All safety systems are operational', '5 minutes ago');
    }
}

// Enhanced Map Functions
function centerMap() {
    if (map && userLocation) {
        map.setView([userLocation.latitude, userLocation.longitude], 15);
        showNotification('Map centered on your location', 'info');
    }
}

// Enhanced Geofence Toast with Sound and Animations
function showGeofenceToast(type = 'warning', title = 'Zone Alert', message = 'You are entering a monitored area.') {
    const toast = document.getElementById('geofenceToast');
    const icon = toast.querySelector('.geofence-toast-icon');
    const titleEl = toast.querySelector('.geofence-toast-title');
    const messageEl = toast.querySelector('.geofence-toast-message');
    
    // Update content
    titleEl.textContent = title;
    messageEl.textContent = message;
    
    // Update styling based on type
    toast.className = `geofence-toast ${type}`;
    icon.className = `geofence-toast-icon ${type}`;
    
    // Update icon based on type
    const iconElement = icon.querySelector('i');
    switch(type) {
        case 'danger':
            iconElement.className = 'fas fa-exclamation-triangle';
            break;
        case 'warning':
            iconElement.className = 'fas fa-exclamation-triangle';
            break;
        case 'safe':
            iconElement.className = 'fas fa-shield-alt';
            break;
        case 'info':
            iconElement.className = 'fas fa-info-circle';
            break;
    }
    
    // Show toast with enhanced animation
    toast.classList.add('show');
    playNotificationSound(type);
    
    // Auto hide after 8 seconds (longer for better UX)
    setTimeout(() => {
        if (toast.classList.contains('show')) {
            toast.classList.remove('show');
        }
    }, 8000);
}

// Enhanced Timeline Functions
function addTimelineItem(type, title, description, time) {
    const timeline = document.querySelector('.alert-timeline');
    if (!timeline) return;
    
    const timelineItem = document.createElement('div');
    timelineItem.className = `timeline-item ${type}`;
    timelineItem.innerHTML = `
        <div class="timeline-content">
            <div class="timeline-time">
                <i class="fas fa-clock me-1"></i>
                ${time}
            </div>
            <div class="timeline-title">${title}</div>
            <div class="timeline-description">${description}</div>
        </div>
    `;
    
    // Add to top of timeline
    timeline.insertBefore(timelineItem, timeline.firstChild);
    
    // Limit to 5 items
    const items = timeline.querySelectorAll('.timeline-item');
    if (items.length > 5) {
        timeline.removeChild(items[items.length - 1]);
    }
    
    // Animate in
    timelineItem.style.opacity = '0';
    timelineItem.style.transform = 'translateX(-20px)';
    setTimeout(() => {
        timelineItem.style.transition = 'all 0.3s ease';
        timelineItem.style.opacity = '1';
        timelineItem.style.transform = 'translateX(0)';
    }, 100);
}

// Enhanced Safety Score Animation
function updateSafetyScore(newScore, newLabel) {
    const scoreElement = document.getElementById('safetyScore');
    const labelElement = document.querySelector('.safety-score-label');
    
    if (scoreElement && labelElement) {
        // Animate score change
        const currentScore = parseInt(scoreElement.textContent) || 0;
        const targetScore = parseInt(newScore) || 85;
        
        animateNumber(scoreElement, currentScore, targetScore, 1000);
        
        // Update label with fade effect
        labelElement.style.opacity = '0';
        setTimeout(() => {
            labelElement.textContent = newLabel || 'Safe Zone';
            labelElement.style.opacity = '1';
        }, 500);
        
        // Update circle color based on score
        const circle = document.querySelector('.safety-score-circle');
        if (circle) {
            if (targetScore >= 80) {
                circle.style.background = 'conic-gradient(var(--status-safe) 0deg 90deg, var(--pastel-mint) 90deg 180deg, var(--status-warning) 180deg 270deg, var(--status-danger) 270deg 360deg)';
            } else if (targetScore >= 60) {
                circle.style.background = 'conic-gradient(var(--status-warning) 0deg 90deg, var(--pastel-peach) 90deg 180deg, var(--status-danger) 180deg 270deg, var(--status-safe) 270deg 360deg)';
            } else {
                circle.style.background = 'conic-gradient(var(--status-danger) 0deg 90deg, var(--pastel-coral) 90deg 180deg, var(--status-warning) 180deg 270deg, var(--status-safe) 270deg 360deg)';
            }
        }
    }
}

// Number Animation Helper
function animateNumber(element, start, end, duration) {
    const range = end - start;
    const startTime = performance.now();
    
    function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function
        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start + (range * easeOutCubic));
        
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }
    
    requestAnimationFrame(updateNumber);
}

// Enhanced Night Mode Toggle
function toggleNightMode() {
    document.body.classList.toggle('night-mode');
    const isNightMode = document.body.classList.contains('night-mode');
    
    showNotification(
        `${isNightMode ? 'Night' : 'Day'} mode activated`, 
        'info'
    );
    
    // Save preference
    localStorage.setItem('nightMode', isNightMode);
}

// Enhanced Panic Button with Haptic Feedback
function enhancePanicButton() {
    const panicButton = document.getElementById('sosButton');
    if (!panicButton) return;
    
    let pressTimer;
    let isPressed = false;
    
    panicButton.addEventListener('mousedown', startPress);
    panicButton.addEventListener('mouseup', endPress);
    panicButton.addEventListener('mouseleave', endPress);
    panicButton.addEventListener('touchstart', startPress);
    panicButton.addEventListener('touchend', endPress);
    
    function startPress(e) {
        e.preventDefault();
        isPressed = true;
        panicButton.classList.add('pressing');
        
        // Haptic feedback on mobile
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
        
        // Long press detection (2 seconds)
        pressTimer = setTimeout(() => {
            if (isPressed) {
                sendSOS();
                panicButton.classList.remove('pressing');
            }
        }, 2000);
    }
    
    function endPress() {
        isPressed = false;
        clearTimeout(pressTimer);
        panicButton.classList.remove('pressing');
    }
}

// Enhanced Voice Assistant Functions with 13 Indian Languages
function enhanceVoiceAssistant() {
    const voiceButton = document.getElementById('voiceButton');
    const languageSwitcher = document.getElementById('languageSwitcher');
    
    if (!voiceButton) return;
    
    // Update language switcher with all 13 languages
    if (languageSwitcher) {
        languageSwitcher.innerHTML = `
            <div class="language-option" onclick="setLanguage('en-US')">
                <span class="flag">🇺🇸</span>
                <span class="lang-name">English</span>
            </div>
            <div class="language-option" onclick="setLanguage('hi-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">हिंदी</span>
            </div>
            <div class="language-option" onclick="setLanguage('ur-PK')">
                <span class="flag">🇵🇰</span>
                <span class="lang-name">اردو</span>
            </div>
            <div class="language-option" onclick="setLanguage('bn-BD')">
                <span class="flag">🇧🇩</span>
                <span class="lang-name">বাংলা</span>
            </div>
            <div class="language-option" onclick="setLanguage('mr-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">मराठी</span>
            </div>
            <div class="language-option" onclick="setLanguage('ta-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">தமிழ்</span>
            </div>
            <div class="language-option" onclick="setLanguage('te-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">తెలుగు</span>
            </div>
            <div class="language-option" onclick="setLanguage('gu-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">ગુજરાતી</span>
            </div>
            <div class="language-option" onclick="setLanguage('kn-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">ಕನ್ನಡ</span>
            </div>
            <div class="language-option" onclick="setLanguage('ml-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">മലയാളം</span>
            </div>
            <div class="language-option" onclick="setLanguage('pa-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">ਪੰਜਾਬੀ</span>
            </div>
            <div class="language-option" onclick="setLanguage('as-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">অসমীয়া</span>
            </div>
            <div class="language-option" onclick="setLanguage('nag-IN')">
                <span class="flag">🇮🇳</span>
                <span class="lang-name">Nagamese</span>
            </div>
        `;
    }
    
    // Add click outside to close language switcher
    document.addEventListener('click', (e) => {
        if (!voiceButton.contains(e.target) && !languageSwitcher.contains(e.target)) {
            languageSwitcher.classList.remove('show');
        }
    });
    
    // Enhanced voice commands with better recognition
    const enhancedCommands = {
        'help': () => {
            speak('Available commands: emergency, location, guide, status, directions, check in');
            showNotification('Voice commands available', 'info');
        },
        'emergency': () => sendSOS(),
        'panic': () => sendSOS(),
        'sos': () => sendSOS(),
        'location': () => shareLocation(),
        'guide': () => findNearbyGuides(),
        'status': () => safetyCheckIn(),
        'directions': () => getDirections(),
        'check in': () => safetyCheckIn(),
        'night mode': () => toggleNightMode(),
        'center map': () => centerMap()
    };
    
    // Override the existing processVoiceCommand function
    window.processVoiceCommand = function(command) {
        const lowerCommand = command.toLowerCase().trim();
        
        for (const [key, action] of Object.entries(enhancedCommands)) {
            if (lowerCommand.includes(key)) {
                action();
                addTimelineItem('info', 'Voice Command', `Executed: ${key}`, 'now');
                return;
            }
        }
        
        speak('Command not recognized. Say help for available commands.');
        showNotification('Command not recognized', 'warning');
    };
}

// Set voice language from dropdown
function setVoiceLanguage(langCode) {
    currentLanguage = langCode;
    localStorage.setItem('selectedLanguage', langCode);
    
    const switcher = document.getElementById('languageSwitcher');
    if (switcher) {
        switcher.classList.remove('show');
    }
    
    // Update voice recognition language if available
    if (voiceRecognition) {
        voiceRecognition.lang = langCode;
    }
    
    const langNames = {
        'en-US': 'English', 'hi-IN': 'हिंदी', 'ur-PK': 'اردو', 'bn-BD': 'বাংলা',
        'mr-IN': 'मराठी', 'ta-IN': 'தமிழ்', 'te-IN': 'తెలుగు', 'gu-IN': 'ગુજરાતી',
        'kn-IN': 'ಕನ್ನಡ', 'ml-IN': 'മലയാളം', 'pa-IN': 'ਪੰਜਾਬੀ', 'as-IN': 'অসমীয়া', 'nag-IN': 'Nagamese'
    };
    
    showNotification(`Voice language set to ${langNames[langCode]}`, 'success');
    
    // For languages with limited browser support, show a note
    const limitedSupportLangs = ['nag-IN', 'as-IN'];
    if (limitedSupportLangs.includes(langCode)) {
        setTimeout(() => {
            showNotification('Note: Voice recognition for this language may have limited accuracy. Commands will still work.', 'info', 5000);
        }, 2000);
    }
}

// Initialize voice language dropdown on page load
function initializeVoiceLanguageDropdown() {
    const savedLang = localStorage.getItem('selectedLanguage') || 'en-US';
    const dropdown = document.getElementById('voiceLanguageSelect');
    if (dropdown) {
        dropdown.value = savedLang;
        setVoiceLanguage(savedLang);
    }
}

// Process voice commands - UPDATED FOR MULTILINGUAL SUPPORT
function processVoiceCommand(command) {
    const lowerCommand = command.toLowerCase().trim();
    const currentLang = localStorage.getItem('selectedLanguage') || 'en-US';
    
    showNotification(`🎤 Command: "${command}"`, 'info');
    
    let commandExecuted = false;
    let executedCommand = '';
    
    // Check if the language exists in our global voice commands
    if (window.voiceCommands && window.voiceCommands[currentLang]) {
        const langCommands = window.voiceCommands[currentLang].commands;
        const langResponses = window.voiceCommands[currentLang].responses;
        
        for (const [key, action] of Object.entries(langCommands)) {
            if (lowerCommand.includes(key.toLowerCase())) {
                try {
                    action();
                    commandExecuted = true;
                    executedCommand = key;
                    
                    // Provide voice response in selected language
                    const response = langResponses[key] || `Command ${key} executed`;
                    speakInLanguage(response, currentLang);
                    
                    addTimelineItem('info', 'Voice Command', `Executed: ${key}`, 'now');
                    break;
                } catch (error) {
                    console.error('Error executing command:', error);
                    showNotification('Error executing command', 'error');
                    return;
                }
            }
        }
    }
    
    // If command not found, show localized error message
    if (!commandExecuted) {
        const errorMessages = {
            'en-US': 'Command not recognized. Say "help" for available commands.',
            'hi-IN': 'कमांड पहचाना नहीं गया। कृपया "मदद" बोलें उपलब्ध कमांड के लिए।',
            'ur-PK': 'کمانڈ کی شناخت نہیں ہوئی۔ دستیاب کمانڈز کے لیے "مدد" کہیں۔',
            'bn-BD': 'কমান্ড চিনতে পারিনি। উপলব্ধ কমান্ডের জন্য "সাহায্য" বলুন।',
            'mr-IN': 'आदेश ओळखला नाही। उपलब्ध आदेशांसाठी "मदत" म्हणा।',
            'ta-IN': 'கட்டளை அடையாளம் காணப்படவில்லை। கிடைக்கும் கட்டளைகளுக்கு "உதவி" என்று சொல்லுங்கள்।',
            'te-IN': 'కమాండ్ గుర్తించబడలేదు। అందుబాటులో ఉన్న కమాండ్‌ల కోసం "సహాయం" అని చెప్పండి।',
            'gu-IN': 'આદેશ ઓળખાયો નથી। ઉપલબ્ધ આદેશો માટે "મદદ" કહો।',
            'kn-IN': 'ಆಜ್ಞೆ ಗುರುತಿಸಲಾಗಿಲ್ಲ। ಲಭ್ಯವಿರುವ ಆಜ್ಞೆಗಳಿಗಾಗಿ "ಸಹಾಯ" ಎಂದು ಹೇಳಿ।',
            'ml-IN': 'കമാൻഡ് തിരിച്ചറിഞ്ഞില്ല। ലഭ്യമായ കമാൻഡുകൾക്കായി "സഹായം" എന്ന് പറയുക।',
            'pa-IN': 'ਆਵਾਜ਼ ਪਛਾਣ ਗਲਤੀ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
            'as-IN': 'কণ্ঠস্বৰ চিনাক্তকৰণ ত্ৰুটি। অনুগ্ৰহ কৰি পুনৰ চেষ্টা কৰক।',
            'nag-IN': 'Command recognize nai kori. Available commands laga "help" kobi.'
        };
        
        const errorMsg = errorMessages[currentLang] || errorMessages['en-US'];
        showNotification(errorMsg, 'warning');
        speakInLanguage(errorMsg, currentLang);
    }
}

// Speak text in selected language using Web Speech API
function speakInLanguage(text, langCode) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = langCode;
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        utterance.volume = 0.8;
        
        // Try to find a voice for the selected language
        const voices = speechSynthesis.getVoices();
        const voice = voices.find(v => v.lang.startsWith(langCode.split('-')[0]));
        if (voice) {
            utterance.voice = voice;
        }
        
        speechSynthesis.speak(utterance);
    }
}

// Command functions
function triggerEmergency() {
    showNotification('🚨 EMERGENCY ALERT ACTIVATED', 'danger');
    document.getElementById('panicButton')?.click();
    addTimelineItem('danger', 'Emergency Alert', 'Emergency services contacted', 'now');
}

function triggerHelp() {
    const currentLang = localStorage.getItem('selectedLanguage') || 'en-US';
    showVoiceCommandsHelp(currentLang);
}

function goHome() {
    showNotification('🏠 Navigating to home location', 'info');
    addTimelineItem('info', 'Navigation', 'Route to home started', 'now');
}

function showLocation() {
    showNotification('📍 Current location: Central Park, NYC', 'info');
    addTimelineItem('info', 'Location', 'Location shared', 'now');
}

function centerMap() {
    showNotification('🗺️ Map centered on your location', 'info');
    if (window.map) {
        map.setView([40.7824, -73.9655], 15);
    }
}

function showStatus() {
    showNotification('✅ Status: Safe - All systems operational', 'success');
    addTimelineItem('safe', 'Status Check', 'All systems operational', 'now');
}

function showBattery() {
    showNotification('🔋 Battery: 78% - Good condition', 'info');
    addTimelineItem('info', 'Battery Check', 'Battery level checked', 'now');
}

function findGuide() {
    showNotification('👥 Finding nearby guides...', 'info');
    addTimelineItem('info', 'Guide Search', 'Searching for local guides', 'now');
}

// Populate tracking list with sample data
function populateTrackingList() {
    const trackingData = [
        {
            name: "Sarah Johnson",
            status: "safe",
            coordinates: "40.7824, -73.9655",
            time: "11:22:08 PM",
            battery: 40
        },
        {
            name: "Mike Chen",
            status: "warning",
            coordinates: "40.7578, -73.9875",
            time: "11:22:08 PM",
            battery: 8
        },
        {
            name: "Emma Wilson",
            status: "safe",
            coordinates: "40.7059, -73.9982",
            time: "11:22:08 PM",
            battery: 52
        }
    ];

    const trackingList = document.getElementById('trackingList');
    if (!trackingList) return;
    
    trackingList.innerHTML = '';

    trackingData.forEach(person => {
        const trackingItem = document.createElement('div');
        trackingItem.className = 'tracking-item';
        
        const statusClass = person.status === 'safe' ? 'safe' : 'warning';
        const batteryClass = person.battery > 30 ? 'high' : person.battery > 15 ? 'medium' : 'low';
        
        trackingItem.innerHTML = `
            <div class="tracking-info">
                <div class="tracking-name">
                    ${person.name}
                    <span class="status-badge ${statusClass} ms-2">${person.status}</span>
                </div>
                <div class="tracking-coords">${person.coordinates}</div>
                <div class="tracking-time">
                    <i class="fas fa-clock me-1"></i>
                    ${person.time}
                </div>
            </div>
            <div class="tracking-battery">
                <i class="fas fa-battery-${person.battery > 25 ? 'three-quarters' : person.battery > 10 ? 'half' : 'quarter'}"></i>
                <span class="ms-1">${person.battery}%</span>
                <div class="battery-progress">
                    <div class="battery-fill ${batteryClass}" style="width: ${person.battery}%"></div>
                </div>
            </div>
            <div class="tracking-actions">
                <button onclick="callPerson('${person.name}')" title="Call">
                    <i class="fas fa-phone"></i>
                </button>
                <button onclick="messagePerson('${person.name}')" title="Message">
                    <i class="fas fa-comment"></i>
                </button>
            </div>
        `;
        
        trackingList.appendChild(trackingItem);
    });
}

// Populate notifications with sample data
function populateNotifications() {
    const notifications = [
        {
            type: "warning",
            icon: "fas fa-exclamation-triangle",
            title: "System Update",
            tag: "warning",
            description: "Weather conditions have changed in your area",
            time: "11:22:08 PM",
            location: "Central Park, NYC"
        },
        {
            type: "info",
            icon: "fas fa-info-circle",
            title: "Location Update",
            tag: "info",
            description: "Route has been updated due to construction",
            time: "11:21:57 PM",
            location: "Central Park, NYC"
        },
        {
            type: "warning",
            icon: "fas fa-exclamation-triangle",
            title: "Safety Alert",
            tag: "warning",
            description: "Weather conditions have changed in your area",
            time: "11:21:46 PM",
            location: "High Line, NYC"
        }
    ];

    const notificationsList = document.getElementById('notificationsList');
    if (!notificationsList) return;
    
    notificationsList.innerHTML = '';

    notifications.forEach(notification => {
        const notificationItem = document.createElement('div');
        notificationItem.className = 'notification-item';
        
        notificationItem.innerHTML = `
            <div class="notification-icon ${notification.type}">
                <i class="${notification.icon}"></i>
            </div>
            <div class="notification-content">
                <div class="notification-title">
                    ${notification.title}
                    <span class="status-badge ${notification.tag} ms-2">${notification.tag}</span>
                    <div class="status-indicator bg-primary ms-2 d-inline-block"></div>
                </div>
                <div class="notification-description">${notification.description}</div>
                <div class="notification-meta">
                    <span>
                        <i class="fas fa-clock me-1"></i>
                        ${notification.time}
                    </span>
                    <span>
                        <i class="fas fa-map-marker-alt me-1"></i>
                        ${notification.location}
                    </span>
                </div>
            </div>
            <div class="notification-actions">
                <button onclick="acknowledgeNotification(this)" title="Acknowledge">
                    <i class="fas fa-check"></i>
                </button>
                <button onclick="dismissNotification(this)" title="Dismiss">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        notificationsList.appendChild(notificationItem);
    });
}

// Update dashboard statistics
function updateDashboardStats() {
    // Update safety check time
    const lastSafetyCheck = document.getElementById('lastSafetyCheck');
    if (lastSafetyCheck) {
        lastSafetyCheck.textContent = '2 min ago';
    }

    // Update tracking time
    const lastTrackingUpdate = document.getElementById('lastTrackingUpdate');
    if (lastTrackingUpdate) {
        lastTrackingUpdate.textContent = new Date().toLocaleTimeString();
    }

    // Update location name
    // currentLocationName is set dynamically by updateLocationName()

    // Update battery level
    const batteryLevel = document.getElementById('batteryLevel');
    if (batteryLevel) {
        batteryLevel.textContent = '—';
    }

    // Update response time
    const responseTime = document.getElementById('responseTime');
    if (responseTime) {
        responseTime.textContent = '2.3m';
    }
}

// Initialize Battery Status and update the UI when supported
function initializeBattery() {
    const batteryEl = document.getElementById('batteryLevel');
    if (!batteryEl) return;

    const attach = (battery) => {
        const render = () => {
            const pct = Math.round((battery.level || 0) * 100);
            const charging = battery.charging ? ' (charging)' : '';
            batteryEl.textContent = `${pct}%${charging}`;
        };
        render();
        battery.addEventListener('levelchange', render);
        battery.addEventListener('chargingchange', render);
    };

    if (navigator.getBattery && typeof navigator.getBattery === 'function') {
        navigator.getBattery().then(attach).catch(() => { batteryEl.textContent = 'N/A'; });
    } else if (navigator.battery) {
        attach(navigator.battery);
    } else {
        batteryEl.textContent = 'N/A';
    }
}

// Update time display
function updateTime() {
    const timeElements = document.querySelectorAll('.tracking-time span, .notification-meta span');
    const currentTime = new Date().toLocaleTimeString();
    
    timeElements.forEach(element => {
        if (element.textContent.includes(':')) {
            element.textContent = element.textContent.replace(/\d{2}:\d{2}:\d{2} [AP]M/, currentTime);
        }
    });
    
    const lastTrackingUpdate = document.getElementById('lastTrackingUpdate');
    if (lastTrackingUpdate) {
        lastTrackingUpdate.textContent = currentTime;
    }
}

// Enhanced Initialization
function enhanceInitialization() {
    // Load saved preferences
    const savedNightMode = localStorage.getItem('nightMode') === 'true';
    if (savedNightMode) {
        document.body.classList.add('night-mode');
    }
    
    // Initialize enhanced components
    enhancePanicButton();
    enhanceVoiceAssistant();
    enhanceMapClusters();
    
    // Demo geofence alert after 5 seconds
    setTimeout(() => {
        showGeofenceToast('warning', 'Safety Alert', 'You are approaching a high-traffic area. Stay alert and follow local guidelines.');
    }, 5000);
    
    // Periodic safety score updates (demo)
    setInterval(() => {
        const scores = [85, 92, 78, 88, 95];
        const labels = ['Safe Zone', 'Very Safe', 'Moderate Risk', 'Safe Area', 'Excellent'];
        const randomIndex = Math.floor(Math.random() * scores.length);
        
        updateSafetyScore(scores[randomIndex], labels[randomIndex]);
    }, 30000); // Every 30 seconds
    
    // Add some demo timeline items
    setTimeout(() => {
        addTimelineItem('safe', 'System Online', 'All safety systems are operational', '5 minutes ago');
    }, 2000);
    
    setTimeout(() => {
        addTimelineItem('info', 'Location Updated', 'GPS coordinates refreshed successfully', '3 minutes ago');
    }, 4000);
}

// Call enhanced initialization when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Call existing initialization
    if (typeof initializeDashboard === 'function') {
        initializeDashboard();
    }
    
    // Add enhanced functionality
    enhanceInitialization();
});

// Set voice language from dropdown
function setVoiceLanguage(langCode) {
    currentLanguage = langCode;
    localStorage.setItem('selectedLanguage', langCode);
    
    // Update voice recognition language if available
    if (voiceRecognition) {
        voiceRecognition.lang = langCode;
    }
    
    // Update global voice recognition reference
    if (window.voiceRecognition) {
        window.voiceRecognition.lang = langCode;
    }
    
    const langNames = {
        'en-US': 'English', 'hi-IN': 'हिंदी', 'ur-PK': 'اردو', 'bn-BD': 'বাংলা',
        'mr-IN': 'मराठी', 'ta-IN': 'தமிழ்', 'te-IN': 'తెలుగు', 'gu-IN': 'ગુજરાતી',
        'kn-IN': 'ಕನ್ನಡ', 'ml-IN': 'മലയാളം', 'pa-IN': 'ਪੰਜਾਬੀ', 'as-IN': 'অসমীয়া', 'nag-IN': 'Nagamese'
    };
    
    showNotification(`Voice language set to ${langNames[langCode]}`, 'success');
    
    // For languages with limited browser support, show a note
    const limitedSupportLangs = ['nag-IN', 'as-IN'];
    if (limitedSupportLangs.includes(langCode)) {
        setTimeout(() => {
            showNotification('Note: Voice recognition for this language may have limited accuracy. Commands will still work.', 'info', 5000);
        }, 2000);
    }
}

// Initialize voice language dropdown on page load
function initializeVoiceLanguageDropdown() {
    const savedLang = localStorage.getItem('selectedLanguage') || 'en-US';
    const dropdown = document.getElementById('voiceLanguageSelect');
    if (dropdown) {
        dropdown.value = savedLang;
        setVoiceLanguage(savedLang);
    }
}
// Show notification function
function showNotification(message, type = 'info', duration = 4000) {
    const container = document.getElementById('notificationContainer') || createNotificationContainer();
    
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show notification-toast`;
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${getNotificationIcon(type)} me-2"></i>
            <span>${message}</span>
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    container.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, duration);
}

function createNotificationContainer() {
    const container = document.createElement('div');
    container.id = 'notificationContainer';
    container.className = 'position-fixed top-0 end-0 p-3';
    container.style.zIndex = '9999';
    document.body.appendChild(container);
    return container;
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'danger': 'exclamation-triangle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// Populate tracking list
function populateTrackingList() {
    const trackingList = document.getElementById('trackingList');
    if (!trackingList) return;
    
    const trackingData = [
        { name: 'John Doe', status: 'safe', location: 'Central Park', time: '2 min ago' },
        { name: 'Sarah Smith', status: 'warning', location: 'Times Square', time: '5 min ago' },
        { name: 'Mike Johnson', status: 'safe', location: 'Brooklyn Bridge', time: '8 min ago' }
    ];
    
    trackingList.innerHTML = trackingData.map(item => `
        <div class="tracking-item d-flex justify-content-between align-items-center p-2 mb-2 rounded">
            <div>
                <div class="fw-bold">${item.name}</div>
                <small class="text-muted">${item.location} • ${item.time}</small>
            </div>
            <span class="badge bg-${item.status === 'safe' ? 'success' : 'warning'}">${item.status}</span>
        </div>
    `).join('');
}

// Populate notifications
function populateNotifications() {
    const notificationsList = document.getElementById('notificationsList');
    if (!notificationsList) return;
    
    const notifications = [
        { message: 'Safety check completed', type: 'success', time: '1 min ago' },
        { message: 'Weather alert: Rain expected', type: 'warning', time: '15 min ago' },
        { message: 'New guide available nearby', type: 'info', time: '30 min ago' }
    ];
    
    notificationsList.innerHTML = notifications.map(notif => `
        <div class="notification-item p-2 mb-2 rounded">
            <div class="d-flex align-items-center">
                <i class="fas fa-${getNotificationIcon(notif.type)} me-2 text-${notif.type}"></i>
                <div class="flex-grow-1">
                    <div>${notif.message}</div>
                    <small class="text-muted">${notif.time}</small>
                </div>
            </div>
        </div>
    `).join('');
}

// Update dashboard stats
function updateDashboardStats() {
    const stats = {
        totalTourists: 1247,
        activeTours: 23,
        safetyAlerts: 2,
        guidesOnline: 15
    };
    
    Object.keys(stats).forEach(key => {
        const element = document.getElementById(key);
        if (element) {
            animateCounter(element, stats[key], 1500);
        }
    });
}

// Update time display
function updateTime() {
    const timeElement = document.getElementById('currentTime');
    if (timeElement) {
        timeElement.textContent = new Date().toLocaleTimeString();
    }
}

// Initialize geofence waves
function initializeGeofenceWaves() {
    setTimeout(() => {
        showGeofenceToast('warning', 'Zone Alert', 'You are approaching a monitored area. Stay alert.');
    }, 5000);
}

// Check geofencing
function checkGeofencing(location) {
    const unsafeZones = [
        { center: [40.7589, -73.9851], radius: 500, name: "Construction Zone" },
        { center: [40.7505, -73.9934], radius: 300, name: "High Crime Area" }
    ];
    
    unsafeZones.forEach(zone => {
        const distance = calculateDistance(location, { latitude: zone.center[0], longitude: zone.center[1] });
        if (distance < zone.radius) {
            showGeofenceAlert({ zone: zone.name, type: 'warning' });
        }
    });
}

// Calculate distance between two points
function calculateDistance(pos1, pos2) {
    const R = 6371e3;
    const φ1 = pos1.latitude * Math.PI/180;
    const φ2 = pos2.latitude * Math.PI/180;
    const Δφ = (pos2.latitude-pos1.latitude) * Math.PI/180;
    const Δλ = (pos2.longitude-pos1.longitude) * Math.PI/180;
    
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    
    return R * c;
}

// Show geofence alert
function showGeofenceAlert(data) {
    showNotification(`Geofence Alert: ${data.zone}`, 'warning', 6000);
    addRecentAlert(`Entered ${data.zone}`, 'warning');
}

// Add recent alert
function addRecentAlert(message, type) {
    const alertsList = document.getElementById('recentAlerts');
    if (!alertsList) return;
    
    const alertItem = document.createElement('div');
    alertItem.className = `alert-item p-2 mb-2 rounded bg-${type} bg-opacity-10`;
    alertItem.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${getNotificationIcon(type)} me-2 text-${type}"></i>
            <div class="flex-grow-1">
                <div>${message}</div>
                <small class="text-muted">${new Date().toLocaleTimeString()}</small>
            </div>
        </div>
    `;
    
    alertsList.insertBefore(alertItem, alertsList.firstChild);
    
    while (alertsList.children.length > 5) {
        alertsList.removeChild(alertsList.lastChild);
    }
}

// Safety check-in
function safetyCheckIn() {
    showNotification('Safety check-in recorded. You are marked as safe.', 'success');
    addRecentAlert('Safety check-in completed', 'success');
    
    safetyScore = Math.min(100, safetyScore + 5);
    updateSafetyScore(safetyScore);
}

// Process voice commands - MULTILINGUAL SUPPORT
function processVoiceCommand(command) {
    const lowerCommand = command.toLowerCase().trim();
    const currentLang = localStorage.getItem('selectedLanguage') || 'en-US';
    
    showNotification(`🎤 Command: "${command}"`, 'info');
    
    let commandExecuted = false;
    
    if (window.voiceCommands && window.voiceCommands[currentLang]) {
        const langCommands = window.voiceCommands[currentLang].commands;
        const langResponses = window.voiceCommands[currentLang].responses;
        
        for (const [key, action] of Object.entries(langCommands)) {
            if (lowerCommand.includes(key.toLowerCase())) {
                try {
                    action();
                    commandExecuted = true;
                    
                    const response = langResponses[key] || `Command ${key} executed`;
                    speakInLanguage(response, currentLang);
                    
                    addTimelineItem('info', 'Voice Command', `Executed: ${key}`, 'now');
                    break;
                } catch (error) {
                    console.error('Error executing command:', error);
                    showNotification('Error executing command', 'error');
                    return;
                }
            }
        }
    }
    
    if (!commandExecuted) {
        const errorMessages = {
            'en-US': 'Command not recognized. Say "help" for available commands.',
            'hi-IN': 'कमांड पहचाना नहीं गया। कृपया "मदद" बोलें।',
            'ur-PK': 'کمانڈ کی شناخت نہیں ہوئی۔ "مدد" کہیں۔',
            'bn-BD': 'কমান্ড চিনতে পারিনি। "সাহায্য" বলুন।',
            'ta-IN': 'கட்டளை அடையாளம் காணப்படவில்லை। "உதவி" சொல்லுங்கள்।'
        };
        
        const errorMsg = errorMessages[currentLang] || errorMessages['en-US'];
        showNotification(errorMsg, 'warning');
        speakInLanguage(errorMsg, currentLang);
    }
}

// Speak in selected language
function speakInLanguage(text, langCode) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = langCode;
        utterance.rate = 0.9;
        speechSynthesis.speak(utterance);
    }
}

// Command functions
function triggerEmergency() {
    showNotification('🚨 EMERGENCY ALERT ACTIVATED', 'danger');
    sendSOS();
}

function triggerHelp() {
    const currentLang = localStorage.getItem('selectedLanguage') || 'en-US';
    showVoiceCommandsHelp(currentLang);
}

function goHome() {
    showNotification('🏠 Navigating to home location', 'info');
}

function showLocation() {
    showNotification('📍 Current location shared', 'info');
}

function centerMap() {
    showNotification('🗺️ Map centered on your location', 'info');
    if (window.map && currentLocation) {
        map.setView([currentLocation.latitude, currentLocation.longitude], 15);
    }
}

function showStatus() {
    showNotification('✅ Status: Safe - All systems operational', 'success');
}

function showBattery() {
    showNotification('🔋 Battery: 78% - Good condition', 'info');
}

function findGuide() {
    showNotification('👥 Finding nearby guides...', 'info');
}

function bookGuide(guideName) {
    showNotification(`Booking request sent to ${guideName}`, 'success');
}

function contactGuide(guideName) {
    showNotification(`Calling ${guideName}... (Demo)`, 'info');
}

function showGeofenceToast(type = 'warning', title = 'Zone Alert', message = 'You are entering a monitored area.') {
    const toast = document.getElementById('geofenceToast');
    if (!toast) return;
    
    const titleEl = toast.querySelector('.geofence-toast-title');
    const messageEl = toast.querySelector('.geofence-toast-message');
    
    if (titleEl) titleEl.textContent = title;
    if (messageEl) messageEl.textContent = message;
    
    toast.className = `geofence-toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 8000);
}

function addTimelineItem(type, title, description, time) {
    const timeline = document.querySelector('.alert-timeline');
    if (!timeline) return;
    
    const timelineItem = document.createElement('div');
    timelineItem.className = `timeline-item ${type}`;
    timelineItem.innerHTML = `
        <div class="timeline-content">
            <div class="timeline-time">${time}</div>
            <div class="timeline-title">${title}</div>
            <div class="timeline-description">${description}</div>
        </div>
    `;
    
    timeline.insertBefore(timelineItem, timeline.firstChild);
    
    const items = timeline.querySelectorAll('.timeline-item');
    if (items.length > 5) {
        timeline.removeChild(items[items.length - 1]);
    }
}

// Show voice commands help
function showVoiceCommandsHelp(langCode) {
    const helpMessages = {
        'en-US': 'Available voice commands: emergency, help, safe, home, location, map, status, battery, guide',
        'hi-IN': 'उपलब्ध आवाज कमांड: आपातकाल, मदद, सुरक्षित, घर, स्थान, नक्शा, स्थिति, बैटरी, गाइड',
        'ur-PK': 'دستیاب آواز کمانڈز: ہنگامی حالت، مدد، محفوظ، گھر، مقام، نقشہ، حالت، بیٹری، گائیڈ',
        'bn-BD': 'উপলব্ধ ভয়েস কমান্ড: জরুরি অবস্থা, সাহায্য, নিরাপদ, বাড়ি, অবস্থান, মানচিত্র, অবস্থা, ব্যাটারি, গাইড',
        'ta-IN': 'கிடைக்கும் குரல் கட்டளைகள்: அவசரநிலை, உதவி, பாதுகாப்பு, வீடு, இடம், வரைபடம், நிலை, பேட்டரி, வழிகாட்டி'
    };
    
    showNotification(helpMessages[langCode] || helpMessages['en-US'], 'info', 8000);
}
// Start voice recognition with language check
function startVoiceRecognition() {
    if (window.demoVoiceMode) {
        showNotification('Demo Mode: Click to simulate voice commands', 'info');
        const demoCommands = ['emergency', 'help', 'safe', 'location', 'status'];
        const randomCommand = demoCommands[Math.floor(Math.random() * demoCommands.length)];
        setTimeout(() => {
            showNotification(`Demo: Simulating "${randomCommand}" command`, 'info');
            processVoiceCommand(randomCommand);
        }, 1000);
        return;
    }
    
    if (voiceRecognition) {
        try {
            const currentLang = localStorage.getItem('selectedLanguage') || 'en-US';
            voiceRecognition.lang = currentLang;
            
            const supportedLanguages = [
                'en-US', 'hi-IN', 'ur-PK', 'bn-BD', 'mr-IN', 
                'ta-IN', 'te-IN', 'gu-IN', 'kn-IN', 'ml-IN', 
                'pa-IN', 'as-IN'
            ];
            
            if (!supportedLanguages.includes(currentLang)) {
                voiceRecognition.lang = 'en-US';
                showNotification('Using English for voice recognition as selected language may not be fully supported', 'info');
            }
            
            voiceRecognition.start();
        } catch (error) {
            console.error('Voice recognition start error:', error);
            showNotification('Voice recognition not available.', 'warning');
        }
    } else {
        showNotification('Voice recognition not initialized. Please refresh the page.', 'warning');
    }
}

// Show notification function
function showNotification(message, type = 'info', duration = 4000) {
    const container = document.getElementById('notificationContainer') || createNotificationContainer();
    
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show notification-toast`;
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${getNotificationIcon(type)} me-2"></i>
            <span>${message}</span>
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    container.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, duration);
}

function createNotificationContainer() {
    const container = document.createElement('div');
    container.id = 'notificationContainer';
    container.className = 'position-fixed top-0 end-0 p-3';
    container.style.zIndex = '9999';
    document.body.appendChild(container);
    return container;
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'danger': 'exclamation-triangle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// Populate tracking list
function populateTrackingList() {
    const trackingList = document.getElementById('trackingList');
    if (!trackingList) return;
    
    const trackingData = [
        { name: 'John Doe', status: 'safe', location: 'Central Park', time: '2 min ago' },
        { name: 'Sarah Smith', status: 'warning', location: 'Times Square', time: '5 min ago' },
        { name: 'Mike Johnson', status: 'safe', location: 'Brooklyn Bridge', time: '8 min ago' }
    ];
    
    trackingList.innerHTML = trackingData.map(item => `
        <div class="tracking-item d-flex justify-content-between align-items-center p-2 mb-2 rounded">
            <div>
                <div class="fw-bold">${item.name}</div>
                <small class="text-muted">${item.location} • ${item.time}</small>
            </div>
            <span class="badge bg-${item.status === 'safe' ? 'success' : 'warning'}">${item.status}</span>
        </div>
    `).join('');
}

// Populate notifications
function populateNotifications() {
    const notificationsList = document.getElementById('notificationsList');
    if (!notificationsList) return;
    
    const notifications = [
        { message: 'Safety check completed', type: 'success', time: '1 min ago' },
        { message: 'Weather alert: Rain expected', type: 'warning', time: '15 min ago' },
        { message: 'New guide available nearby', type: 'info', time: '30 min ago' }
    ];
    
    notificationsList.innerHTML = notifications.map(notif => `
        <div class="notification-item p-2 mb-2 rounded">
            <div class="d-flex align-items-center">
                <i class="fas fa-${getNotificationIcon(notif.type)} me-2 text-${notif.type}"></i>
                <div class="flex-grow-1">
                    <div>${notif.message}</div>
                    <small class="text-muted">${notif.time}</small>
                </div>
            </div>
        </div>
    `).join('');
}

// Update dashboard stats
function updateDashboardStats() {
    const stats = {
        totalTourists: 1247,
        activeTours: 23,
        safetyAlerts: 2,
        guidesOnline: 15
    };
    
    Object.keys(stats).forEach(key => {
        const element = document.getElementById(key);
        if (element) {
            animateCounter(element, stats[key], 1500);
        }
    });
}

// Update time display
function updateTime() {
    const timeElement = document.getElementById('currentTime');
    if (timeElement) {
        timeElement.textContent = new Date().toLocaleTimeString();
    }
}

// Initialize geofence waves
function initializeGeofenceWaves() {
    setTimeout(() => {
        showGeofenceToast('warning', 'Zone Alert', 'You are approaching a monitored area. Stay alert.');
    }, 5000);
}

// Check geofencing
function checkGeofencing(location) {
    const unsafeZones = [
        { center: [40.7589, -73.9851], radius: 500, name: "Construction Zone" },
        { center: [40.7505, -73.9934], radius: 300, name: "High Crime Area" }
    ];
    
    unsafeZones.forEach(zone => {
        const distance = calculateDistance(location, { latitude: zone.center[0], longitude: zone.center[1] });
        if (distance < zone.radius) {
            showGeofenceAlert({ zone: zone.name, type: 'warning' });
        }
    });
}

// Calculate distance between two points
function calculateDistance(pos1, pos2) {
    const R = 6371e3;
    const φ1 = pos1.latitude * Math.PI/180;
    const φ2 = pos2.latitude * Math.PI/180;
    const Δφ = (pos2.latitude-pos1.latitude) * Math.PI/180;
    const Δλ = (pos2.longitude-pos1.longitude) * Math.PI/180;
    
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    
    return R * c;
}

// Show geofence alert
function showGeofenceAlert(data) {
    showNotification(`Geofence Alert: ${data.zone}`, 'warning', 6000);
    addRecentAlert(`Entered ${data.zone}`, 'warning');
}

// Add recent alert
function addRecentAlert(message, type) {
    const alertsList = document.getElementById('recentAlerts');
    if (!alertsList) return;
    
    const alertItem = document.createElement('div');
    alertItem.className = `alert-item p-2 mb-2 rounded bg-${type} bg-opacity-10`;
    alertItem.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${getNotificationIcon(type)} me-2 text-${type}"></i>
            <div class="flex-grow-1">
                <div>${message}</div>
                <small class="text-muted">${new Date().toLocaleTimeString()}</small>
            </div>
        </div>
    `;
    
    alertsList.insertBefore(alertItem, alertsList.firstChild);
    
    while (alertsList.children.length > 5) {
        alertsList.removeChild(alertsList.lastChild);
    }
}

// Safety check-in
function safetyCheckIn() {
    showNotification('Safety check-in recorded. You are marked as safe.', 'success');
    addRecentAlert('Safety check-in completed', 'success');
    
    safetyScore = Math.min(100, safetyScore + 5);
    updateSafetyScore(safetyScore);
}

// Command functions
function triggerEmergency() {
    showNotification('🚨 EMERGENCY ALERT ACTIVATED', 'danger');
    sendSOS();
}

function triggerHelp() {
    const currentLang = localStorage.getItem('selectedLanguage') || 'en-US';
    showVoiceCommandsHelp(currentLang);
}

function goHome() {
    showNotification('🏠 Navigating to home location', 'info');
}

function showLocation() {
    showNotification('📍 Current location shared', 'info');
}

function centerMap() {
    showNotification('🗺️ Map centered on your location', 'info');
    if (window.map && currentLocation) {
        map.setView([currentLocation.latitude, currentLocation.longitude], 15);
    }
}

function showStatus() {
    showNotification('✅ Status: Safe - All systems operational', 'success');
}

function showBattery() {
    showNotification('🔋 Battery: 78% - Good condition', 'info');
}

function findGuide() {
    showNotification('👥 Finding nearby guides...', 'info');
}

function bookGuide(guideName) {
    showNotification(`Booking request sent to ${guideName}`, 'success');
}

function contactGuide(guideName) {
    showNotification(`Calling ${guideName}... (Demo)`, 'info');
}

function showGeofenceToast(type = 'warning', title = 'Zone Alert', message = 'You are entering a monitored area.') {
    const toast = document.getElementById('geofenceToast');
    if (!toast) return;
    
    const titleEl = toast.querySelector('.geofence-toast-title');
    const messageEl = toast.querySelector('.geofence-toast-message');
    
    if (titleEl) titleEl.textContent = title;
    if (messageEl) messageEl.textContent = message;
    
    toast.className = `geofence-toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 8000);
}

function addTimelineItem(type, title, description, time) {
    const timeline = document.querySelector('.alert-timeline');
    if (!timeline) return;
    
    const timelineItem = document.createElement('div');
    timelineItem.className = `timeline-item ${type}`;
    timelineItem.innerHTML = `
        <div class="timeline-content">
            <div class="timeline-time">${time}</div>
            <div class="timeline-title">${title}</div>
            <div class="timeline-description">${description}</div>
        </div>
    `;
    
    timeline.insertBefore(timelineItem, timeline.firstChild);
    
    const items = timeline.querySelectorAll('.timeline-item');
    if (items.length > 5) {
        timeline.removeChild(items[items.length - 1]);
    }
}

// Speak in selected language
function speakInLanguage(text, langCode) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = langCode;
        utterance.rate = 0.9;
        speechSynthesis.speak(utterance);
    }
}