// ========================================
// ACCESSIBILITY EMERGENCY SYSTEM
// Voice/Text Emergency for Elderly & Disabled Travelers
// ========================================

class AccessibilityEmergencySystem {
    constructor() {
        this.isListening = false;
        this.recognition = null;
        this.synthesis = null;
        this.emergencyContacts = [];
        this.voiceCommands = {
            'help': 'sos',
            'emergency': 'sos',
            'sos': 'sos',
            'medical': 'medical',
            'police': 'police',
            'fire': 'fire',
            'panic': 'panic',
            'stop': 'stop',
            'cancel': 'cancel'
        };
        this.emergencyTypes = {
            'sos': { severity: 'critical', message: 'General Emergency - Help Needed' },
            'medical': { severity: 'high', message: 'Medical Emergency - Medical Assistance Required' },
            'police': { severity: 'high', message: 'Police Emergency - Law Enforcement Required' },
            'fire': { severity: 'critical', message: 'Fire Emergency - Fire Department Required' },
            'panic': { severity: 'high', message: 'Panic Alert - Immediate Assistance Required' }
        };
        
        this.init();
    }

    init() {
        this.setupVoiceRecognition();
        this.setupTextToSpeech();
        this.setupAccessibilityUI();
        this.setupEmergencyContacts();
        this.setupKeyboardShortcuts();
        this.setupGestureControls();
        this.loadUserPreferences();
    }

    // ========================================
    // VOICE RECOGNITION SETUP
    // ========================================

    setupVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.lang = this.getUserLanguage();
            
            this.recognition.onstart = () => {
                this.isListening = true;
                this.updateListeningStatus(true);
                this.speak("Voice recognition started. Say 'help', 'emergency', or 'SOS' for assistance.");
            };

            this.recognition.onresult = (event) => {
                const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
                this.processVoiceCommand(transcript);
            };

            this.recognition.onerror = (event) => {
                console.error('Voice recognition error:', event.error);
                this.speak("Voice recognition error. Please try again or use the emergency button.");
                this.isListening = false;
                this.updateListeningStatus(false);
            };

            this.recognition.onend = () => {
                this.isListening = false;
                this.updateListeningStatus(false);
            };
        } else {
            console.warn('Speech recognition not supported');
            this.showVoiceNotSupported();
        }
    }

    // ========================================
    // TEXT TO SPEECH SETUP
    // ========================================

    setupTextToSpeech() {
        if ('speechSynthesis' in window) {
            this.synthesis = window.speechSynthesis;
        } else {
            console.warn('Text-to-speech not supported');
        }
    }

    speak(text, options = {}) {
        if (!this.synthesis) return;

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = options.rate || 0.9;
        utterance.pitch = options.pitch || 1;
        utterance.volume = options.volume || 1;
        utterance.lang = this.getUserLanguage();

        // Use a more natural voice if available
        const voices = this.synthesis.getVoices();
        const preferredVoice = voices.find(voice => 
            voice.lang.startsWith(this.getUserLanguage().split('-')[0]) && 
            voice.name.includes('Female')
        ) || voices.find(voice => 
            voice.lang.startsWith(this.getUserLanguage().split('-')[0])
        );
        
        if (preferredVoice) {
            utterance.voice = preferredVoice;
        }

        this.synthesis.speak(utterance);
    }

    // ========================================
    // VOICE COMMAND PROCESSING
    // ========================================

    processVoiceCommand(transcript) {
        console.log('Voice command received:', transcript);
        
        // Check for emergency keywords
        for (const [keyword, action] of Object.entries(this.voiceCommands)) {
            if (transcript.includes(keyword)) {
                this.handleVoiceEmergency(action, transcript);
                return;
            }
        }

        // Check for location-based commands
        if (transcript.includes('where am i') || transcript.includes('location')) {
            this.speakLocation();
        } else if (transcript.includes('contacts') || transcript.includes('emergency contacts')) {
            this.speakEmergencyContacts();
        } else if (transcript.includes('help') || transcript.includes('what can you do')) {
            this.speakHelpCommands();
        }
    }

    handleVoiceEmergency(action, transcript) {
        if (action === 'stop' || action === 'cancel') {
            this.cancelEmergency();
            return;
        }

        const emergencyType = this.emergencyTypes[action];
        if (emergencyType) {
            this.triggerVoiceEmergency(action, transcript);
        }
    }

    triggerVoiceEmergency(type, voiceTranscript) {
        this.speak(`Emergency ${type} activated. Getting your location and sending alerts.`);
        
        // Get current location
        this.getCurrentLocation().then(location => {
            const emergencyData = {
                type: type,
                severity: this.emergencyTypes[type].severity,
                message: `${this.emergencyTypes[type].message} - Voice Command: "${voiceTranscript}"`,
                location: location,
                voiceActivated: true,
                timestamp: new Date().toISOString()
            };

            this.sendEmergencyAlert(emergencyData);
        }).catch(error => {
            console.error('Location error:', error);
            this.speak("Unable to get location. Sending emergency alert with last known position.");
            this.sendEmergencyAlert({
                type: type,
                severity: this.emergencyTypes[type].severity,
                message: `${this.emergencyTypes[type].message} - Voice Command: "${voiceTranscript}"`,
                voiceActivated: true,
                timestamp: new Date().toISOString()
            });
        });
    }

    // ========================================
    // ACCESSIBILITY UI SETUP
    // ========================================

    setupAccessibilityUI() {
        this.createAccessibilityPanel();
        this.createVoiceControls();
        this.createEmergencyButtons();
        this.setupHighContrastMode();
        this.setupLargeTextMode();
    }

    createAccessibilityPanel() {
        const panel = document.createElement('div');
        panel.id = 'accessibility-panel';
        panel.className = 'accessibility-panel';
        panel.innerHTML = `
            <div class="accessibility-header">
                <h3><i class="fas fa-universal-access"></i> Accessibility Emergency</h3>
                <button class="btn-close" id="closeAccessibilityPanel">&times;</button>
            </div>
            <div class="accessibility-content">
                <div class="voice-controls">
                    <button id="voiceToggle" class="btn btn-primary btn-lg">
                        <i class="fas fa-microphone"></i>
                        <span id="voiceStatus">Start Voice Control</span>
                    </button>
                    <div class="voice-feedback" id="voiceFeedback"></div>
                </div>
                
                <div class="emergency-grid">
                    <button class="emergency-btn sos" data-type="sos">
                        <i class="fas fa-exclamation-triangle"></i>
                        <span>SOS</span>
                        <small>General Emergency</small>
                    </button>
                    <button class="emergency-btn medical" data-type="medical">
                        <i class="fas fa-ambulance"></i>
                        <span>Medical</span>
                        <small>Medical Help</small>
                    </button>
                    <button class="emergency-btn police" data-type="police">
                        <i class="fas fa-shield-alt"></i>
                        <span>Police</span>
                        <small>Law Enforcement</small>
                    </button>
                    <button class="emergency-btn fire" data-type="fire">
                        <i class="fas fa-fire"></i>
                        <span>Fire</span>
                        <small>Fire Department</small>
                    </button>
                </div>

                <div class="accessibility-options">
                    <button id="speakLocation" class="btn btn-outline-primary">
                        <i class="fas fa-map-marker-alt"></i> Speak Location
                    </button>
                    <button id="speakContacts" class="btn btn-outline-primary">
                        <i class="fas fa-phone"></i> Emergency Contacts
                    </button>
                    <button id="speakHelp" class="btn btn-outline-primary">
                        <i class="fas fa-question-circle"></i> Voice Commands
                    </button>
                </div>

                <div class="accessibility-settings">
                    <div class="setting-item">
                        <label>
                            <input type="checkbox" id="highContrast"> High Contrast Mode
                        </label>
                    </div>
                    <div class="setting-item">
                        <label>
                            <input type="checkbox" id="largeText"> Large Text Mode
                        </label>
                    </div>
                    <div class="setting-item">
                        <label>
                            <input type="checkbox" id="autoSpeak"> Auto-speak Alerts
                        </label>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(panel);
        this.setupAccessibilityEventListeners();
    }

    createVoiceControls() {
        // Voice control overlay
        const voiceOverlay = document.createElement('div');
        voiceOverlay.id = 'voice-overlay';
        voiceOverlay.className = 'voice-overlay';
        voiceOverlay.innerHTML = `
            <div class="voice-indicator">
                <div class="pulse-ring"></div>
                <div class="pulse-ring-2"></div>
                <i class="fas fa-microphone"></i>
            </div>
            <p>Listening for voice commands...</p>
            <p class="voice-commands-hint">Say "help", "emergency", "medical", "police", or "fire"</p>
        `;

        document.body.appendChild(voiceOverlay);
    }

    createEmergencyButtons() {
        // Large, accessible emergency buttons
        const emergencyContainer = document.createElement('div');
        emergencyContainer.id = 'emergency-buttons-container';
        emergencyContainer.className = 'emergency-buttons-container';
        
        document.body.appendChild(emergencyContainer);
    }

    // ========================================
    // EMERGENCY CONTACTS MANAGEMENT
    // ========================================

    setupEmergencyContacts() {
        // Load emergency contacts from localStorage or user profile
        const savedContacts = localStorage.getItem('emergencyContacts');
        if (savedContacts) {
            this.emergencyContacts = JSON.parse(savedContacts);
        } else {
            // Default emergency contacts
            this.emergencyContacts = [
                { name: 'Emergency Services', phone: '911', type: 'emergency' },
                { name: 'Local Police', phone: '100', type: 'police' },
                { name: 'Medical Emergency', phone: '108', type: 'medical' }
            ];
        }
    }

    speakEmergencyContacts() {
        if (this.emergencyContacts.length === 0) {
            this.speak("No emergency contacts configured. Please add contacts in your profile.");
            return;
        }

        let contactList = "Your emergency contacts are: ";
        this.emergencyContacts.forEach((contact, index) => {
            contactList += `${index + 1}. ${contact.name} at ${contact.phone}. `;
        });
        
        this.speak(contactList);
    }

    // ========================================
    // LOCATION SERVICES
    // ========================================

    getCurrentLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation not supported'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy,
                        timestamp: position.timestamp
                    });
                },
                (error) => {
                    reject(error);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000 // 5 minutes
                }
            );
        });
    }

    speakLocation() {
        this.getCurrentLocation().then(location => {
            // Convert coordinates to readable address (simplified)
            const lat = location.latitude.toFixed(4);
            const lng = location.longitude.toFixed(4);
            this.speak(`Your current location is approximately ${lat} degrees north, ${lng} degrees east.`);
        }).catch(error => {
            this.speak("Unable to determine your current location. Please check your location settings.");
        });
    }

    // ========================================
    // EMERGENCY ALERT SYSTEM
    // ========================================

    sendEmergencyAlert(emergencyData) {
        // Show visual confirmation
        this.showEmergencyConfirmation(emergencyData);
        
        // Speak confirmation
        this.speak(`Emergency ${emergencyData.type} alert sent. Help is on the way.`);

        // Send to backend
        fetch('/api/emergency/alert', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.getAuthToken()}`
            },
            body: JSON.stringify({
                latitude: emergencyData.location?.latitude,
                longitude: emergencyData.location?.longitude,
                alertType: emergencyData.type,
                message: emergencyData.message,
                severity: emergencyData.severity,
                voiceActivated: emergencyData.voiceActivated,
                additionalData: {
                    voiceTranscript: emergencyData.voiceTranscript,
                    timestamp: emergencyData.timestamp
                }
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                this.speak("Emergency alert successfully sent to authorities and your emergency contacts.");
                this.notifyEmergencyContacts(emergencyData);
            } else {
                this.speak("There was an error sending the emergency alert. Please try again or call emergency services directly.");
            }
        })
        .catch(error => {
            console.error('Emergency alert error:', error);
            this.speak("Emergency alert failed to send. Please call emergency services directly.");
        });
    }

    notifyEmergencyContacts(emergencyData) {
        // Send notifications to emergency contacts
        this.emergencyContacts.forEach(contact => {
            if (contact.phone) {
                // In a real implementation, this would send SMS/email
                console.log(`Notifying ${contact.name} at ${contact.phone} about ${emergencyData.type} emergency`);
            }
        });
    }

    // ========================================
    // ACCESSIBILITY FEATURES
    // ========================================

    setupHighContrastMode() {
        const highContrastToggle = document.getElementById('highContrast');
        if (highContrastToggle) {
            highContrastToggle.addEventListener('change', (e) => {
                document.body.classList.toggle('high-contrast', e.target.checked);
                localStorage.setItem('highContrast', e.target.checked);
            });

            // Load saved preference
            const savedHighContrast = localStorage.getItem('highContrast') === 'true';
            highContrastToggle.checked = savedHighContrast;
            if (savedHighContrast) {
                document.body.classList.add('high-contrast');
            }
        }
    }

    setupLargeTextMode() {
        const largeTextToggle = document.getElementById('largeText');
        if (largeTextToggle) {
            largeTextToggle.addEventListener('change', (e) => {
                document.body.classList.toggle('large-text', e.target.checked);
                localStorage.setItem('largeText', e.target.checked);
            });

            // Load saved preference
            const savedLargeText = localStorage.getItem('largeText') === 'true';
            largeTextToggle.checked = savedLargeText;
            if (savedLargeText) {
                document.body.classList.add('large-text');
            }
        }
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Alt + E for emergency panel
            if (e.altKey && e.key === 'e') {
                e.preventDefault();
                this.toggleAccessibilityPanel();
            }
            
            // Alt + V for voice toggle
            if (e.altKey && e.key === 'v') {
                e.preventDefault();
                this.toggleVoiceControl();
            }
            
            // Alt + S for SOS
            if (e.altKey && e.key === 's') {
                e.preventDefault();
                this.triggerVoiceEmergency('sos', 'keyboard shortcut');
            }
        });
    }

    setupGestureControls() {
        // Simple gesture recognition for touch devices
        let touchStartX, touchStartY, touchEndX, touchEndY;
        
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        });
        
        document.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].clientX;
            touchEndY = e.changedTouches[0].clientY;
            
            this.handleGesture();
        });
    }

    handleGesture() {
        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;
        
        // Swipe up for emergency
        if (deltaY < -50 && Math.abs(deltaX) < 50) {
            this.triggerVoiceEmergency('sos', 'swipe gesture');
        }
    }

    // ========================================
    // UI CONTROL METHODS
    // ========================================

    toggleAccessibilityPanel() {
        const panel = document.getElementById('accessibility-panel');
        if (panel) {
            panel.classList.toggle('active');
        }
    }

    toggleVoiceControl() {
        if (this.isListening) {
            this.stopVoiceRecognition();
        } else {
            this.startVoiceRecognition();
        }
    }

    startVoiceRecognition() {
        if (this.recognition && !this.isListening) {
            this.recognition.start();
            this.showVoiceOverlay(true);
        }
    }

    stopVoiceRecognition() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.showVoiceOverlay(false);
        }
    }

    showVoiceOverlay(show) {
        const overlay = document.getElementById('voice-overlay');
        if (overlay) {
            overlay.style.display = show ? 'flex' : 'none';
        }
    }

    updateListeningStatus(listening) {
        const statusElement = document.getElementById('voiceStatus');
        if (statusElement) {
            statusElement.textContent = listening ? 'Stop Voice Control' : 'Start Voice Control';
        }
    }

    showEmergencyConfirmation(emergencyData) {
        const confirmation = document.createElement('div');
        confirmation.className = 'emergency-confirmation';
        confirmation.innerHTML = `
            <div class="emergency-alert">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Emergency Alert Sent</h3>
                <p>Type: ${emergencyData.type.toUpperCase()}</p>
                <p>Severity: ${emergencyData.severity}</p>
                <p>Time: ${new Date().toLocaleTimeString()}</p>
            </div>
        `;
        
        document.body.appendChild(confirmation);
        
        setTimeout(() => {
            confirmation.remove();
        }, 5000);
    }

    // ========================================
    // UTILITY METHODS
    // ========================================

    getUserLanguage() {
        return localStorage.getItem('language') || navigator.language || 'en-US';
    }

    getAuthToken() {
        return localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    }

    loadUserPreferences() {
        // Load all accessibility preferences
        const preferences = {
            highContrast: localStorage.getItem('highContrast') === 'true',
            largeText: localStorage.getItem('largeText') === 'true',
            autoSpeak: localStorage.getItem('autoSpeak') === 'true'
        };

        if (preferences.highContrast) {
            document.body.classList.add('high-contrast');
        }
        if (preferences.largeText) {
            document.body.classList.add('large-text');
        }
    }

    speakHelpCommands() {
        const commands = [
            "Say 'help' or 'emergency' for general assistance",
            "Say 'medical' for medical emergencies",
            "Say 'police' for law enforcement",
            "Say 'fire' for fire department",
            "Say 'where am i' to hear your location",
            "Say 'contacts' to hear emergency contacts",
            "Say 'stop' or 'cancel' to cancel emergency"
        ];
        
        this.speak("Available voice commands: " + commands.join(". "));
    }

    cancelEmergency() {
        this.speak("Emergency cancelled. You are safe.");
        // In a real implementation, this would cancel the emergency alert
    }

    showVoiceNotSupported() {
        const notification = document.createElement('div');
        notification.className = 'voice-not-supported';
        notification.innerHTML = `
            <div class="alert alert-warning">
                <i class="fas fa-exclamation-triangle"></i>
                Voice recognition is not supported in your browser. Please use the emergency buttons instead.
            </div>
        `;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    setupAccessibilityEventListeners() {
        // Voice toggle
        const voiceToggle = document.getElementById('voiceToggle');
        if (voiceToggle) {
            voiceToggle.addEventListener('click', () => this.toggleVoiceControl());
        }

        // Emergency buttons
        document.querySelectorAll('.emergency-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = e.currentTarget.dataset.type;
                this.triggerVoiceEmergency(type, 'button click');
            });
        });

        // Accessibility buttons
        document.getElementById('speakLocation')?.addEventListener('click', () => this.speakLocation());
        document.getElementById('speakContacts')?.addEventListener('click', () => this.speakEmergencyContacts());
        document.getElementById('speakHelp')?.addEventListener('click', () => this.speakHelpCommands());

        // Close panel
        document.getElementById('closeAccessibilityPanel')?.addEventListener('click', () => {
            this.toggleAccessibilityPanel();
        });
    }
}

// ========================================
// ACCESSIBILITY STYLES
// ========================================

const accessibilityStyles = `
    .accessibility-panel {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        border-radius: 15px;
        box-shadow: 0 20px 40px rgba(0,0,0,0.3);
        z-index: 10000;
        max-width: 500px;
        width: 90%;
        display: none;
    }

    .accessibility-panel.active {
        display: block;
    }

    .accessibility-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px;
        border-bottom: 1px solid #eee;
        background: #f8f9fa;
        border-radius: 15px 15px 0 0;
    }

    .accessibility-content {
        padding: 20px;
    }

    .voice-controls {
        text-align: center;
        margin-bottom: 30px;
    }

    .voice-feedback {
        margin-top: 10px;
        font-size: 14px;
        color: #666;
    }

    .emergency-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 15px;
        margin-bottom: 30px;
    }

    .emergency-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 20px;
        border: 2px solid #ddd;
        border-radius: 10px;
        background: white;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 16px;
        font-weight: bold;
    }

    .emergency-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    }

    .emergency-btn.sos {
        border-color: #dc3545;
        color: #dc3545;
    }

    .emergency-btn.medical {
        border-color: #28a745;
        color: #28a745;
    }

    .emergency-btn.police {
        border-color: #007bff;
        color: #007bff;
    }

    .emergency-btn.fire {
        border-color: #fd7e14;
        color: #fd7e14;
    }

    .emergency-btn small {
        font-size: 12px;
        font-weight: normal;
        margin-top: 5px;
    }

    .accessibility-options {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 20px;
    }

    .accessibility-settings {
        border-top: 1px solid #eee;
        padding-top: 20px;
    }

    .setting-item {
        margin-bottom: 15px;
    }

    .setting-item label {
        display: flex;
        align-items: center;
        cursor: pointer;
        font-size: 16px;
    }

    .setting-item input[type="checkbox"] {
        margin-right: 10px;
        transform: scale(1.2);
    }

    .voice-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: none;
        align-items: center;
        justify-content: center;
        z-index: 10001;
        color: white;
        text-align: center;
    }

    .voice-indicator {
        position: relative;
        width: 100px;
        height: 100px;
        margin: 0 auto 20px;
    }

    .voice-indicator i {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 40px;
        z-index: 2;
    }

    .pulse-ring {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        border: 3px solid #fff;
        border-radius: 50%;
        animation: pulse 2s infinite;
    }

    .pulse-ring-2 {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        border: 3px solid #fff;
        border-radius: 50%;
        animation: pulse 2s infinite 0.5s;
    }

    @keyframes pulse {
        0% {
            transform: scale(0.8);
            opacity: 1;
        }
        100% {
            transform: scale(1.2);
            opacity: 0;
        }
    }

    .emergency-confirmation {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10002;
        animation: slideIn 0.3s ease;
    }

    .emergency-alert {
        background: #dc3545;
        color: white;
        padding: 20px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
    }

    @keyframes slideIn {
        from {
            transform: translateX(100%);
        }
        to {
            transform: translateX(0);
        }
    }

    /* High Contrast Mode */
    .high-contrast {
        filter: contrast(150%) brightness(120%);
    }

    .high-contrast .emergency-btn {
        border-width: 3px;
        font-weight: bold;
    }

    /* Large Text Mode */
    .large-text {
        font-size: 18px;
    }

    .large-text .emergency-btn {
        font-size: 20px;
        padding: 25px;
    }

    .large-text .setting-item label {
        font-size: 18px;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
        .accessibility-panel {
            width: 95%;
            max-width: none;
        }
        
        .emergency-grid {
            grid-template-columns: 1fr;
        }
        
        .accessibility-options {
            flex-direction: column;
        }
    }
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = accessibilityStyles;
document.head.appendChild(styleSheet);

// Initialize accessibility emergency system
document.addEventListener('DOMContentLoaded', () => {
    window.accessibilityEmergency = new AccessibilityEmergencySystem();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AccessibilityEmergencySystem;
}
