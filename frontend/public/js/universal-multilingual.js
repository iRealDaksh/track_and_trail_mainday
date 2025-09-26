// ========================================
// UNIVERSAL MULTILINGUAL SYSTEM
// Complete EJS + Node.js + Client-side integration
// ========================================

class UniversalMultilingualSystem {
    constructor() {
        this.globalManager = null;
        this.ejsIntegration = null;
        this.serverIntegration = null;
        this.isInitialized = false;
        this.currentLanguage = 'en';
        this.translations = {};
        this.supportedLanguages = [];
        
        this.init();
    }

    async init() {
        console.log('🌐 Initializing Universal Multilingual System...');
        
        try {
            // Initialize all components
            await this.initializeComponents();
            
            // Setup universal event system
            this.setupUniversalEventSystem();
            
            // Setup persistence
            this.setupPersistence();
            
            // Setup EJS integration
            this.setupEJSIntegration();
            
            // Apply initial translations
            this.applyInitialTranslations();
            
            this.isInitialized = true;
            console.log('✅ Universal Multilingual System initialized successfully');
            
        } catch (error) {
            console.error('❌ Failed to initialize Universal Multilingual System:', error);
        }
    }

    async initializeComponents() {
        // Initialize Global Language Manager
        if (typeof GlobalLanguageManager !== 'undefined') {
            this.globalManager = new GlobalLanguageManager();
            await this.waitForGlobalManager();
        }

        // Initialize EJS Integration
        if (typeof EJSLanguageIntegration !== 'undefined') {
            this.ejsIntegration = new EJSLanguageIntegration();
        }

        // Initialize Server Integration
        if (typeof ServerLanguageIntegration !== 'undefined') {
            this.serverIntegration = new ServerLanguageIntegration();
        }
    }

    async waitForGlobalManager() {
        return new Promise((resolve) => {
            const checkManager = () => {
                if (window.globalLanguageManager) {
                    this.globalManager = window.globalLanguageManager;
                    resolve();
                } else {
                    setTimeout(checkManager, 100);
                }
            };
            checkManager();
        });
    }

    setupUniversalEventSystem() {
        // Listen for language changes from any component
        document.addEventListener('languageChanged', (event) => {
            this.handleLanguageChange(event.detail);
        });

        document.addEventListener('serverLanguageChanged', (event) => {
            this.handleLanguageChange(event.detail);
        });

        // Listen for dynamic content
        document.addEventListener('DOMContentLoaded', () => {
            this.processAllContent();
        });

        // Listen for modal and tab events
        document.addEventListener('shown.bs.modal', () => {
            this.translateModalContent();
        });

        document.addEventListener('shown.bs.tab', () => {
            this.translateTabContent();
        });
    }

    setupPersistence() {
        // Load saved language preference
        const savedLanguage = localStorage.getItem('sttse-language');
        if (savedLanguage) {
            this.currentLanguage = savedLanguage;
        }

        // Save language preference on change
        document.addEventListener('languageChanged', (event) => {
            localStorage.setItem('sttse-language', event.detail.language);
        });
    }

    setupEJSIntegration() {
        // Setup EJS template helpers
        window.EJSHelpers = {
            t: (key, fallback = null) => this.getTranslation(key, fallback),
            getCurrentLanguage: () => this.currentLanguage,
            hasTranslation: (key) => this.hasTranslation(key),
            getSupportedLanguages: () => this.supportedLanguages,
            changeLanguage: (langCode) => this.changeLanguage(langCode)
        };

        // Make translation function globally available
        window.t = (key, fallback = null) => this.getTranslation(key, fallback);
        window.changeLanguage = (langCode) => this.changeLanguage(langCode);
        window.getCurrentLanguage = () => this.currentLanguage;
    }

    handleLanguageChange(detail) {
        this.currentLanguage = detail.language;
        this.translations = detail.translations;
        
        console.log(`🌐 Universal language changed to: ${this.currentLanguage}`);
        
        // Update all components
        this.updateAllComponents();
        
        // Update meta tags
        this.updateMetaTags();
        
        // Update page direction
        this.updatePageDirection();
    }

    updateAllComponents() {
        // Update global manager if available
        if (this.globalManager) {
            this.globalManager.currentLanguage = this.currentLanguage;
            this.globalManager.translations = this.translations;
        }

        // Update EJS integration if available
        if (this.ejsIntegration) {
            this.ejsIntegration.currentLanguage = this.currentLanguage;
            this.ejsIntegration.clientTranslations = this.translations;
        }

        // Update server integration if available
        if (this.serverIntegration) {
            this.serverIntegration.currentLanguage = this.currentLanguage;
            this.serverIntegration.translations = this.translations;
        }
    }

    updateMetaTags() {
        // Update current language meta tag
        let languageMeta = document.querySelector('meta[name="current-language"]');
        if (!languageMeta) {
            languageMeta = document.createElement('meta');
            languageMeta.name = 'current-language';
            document.head.appendChild(languageMeta);
        }
        languageMeta.content = this.currentLanguage;

        // Update translations meta tag
        let translationsMeta = document.querySelector('meta[name="universal-translations"]');
        if (!translationsMeta) {
            translationsMeta = document.createElement('meta');
            translationsMeta.name = 'universal-translations';
            document.head.appendChild(translationsMeta);
        }
        translationsMeta.content = JSON.stringify(this.translations);
    }

    updatePageDirection() {
        const languageInfo = this.getLanguageInfo(this.currentLanguage);
        document.documentElement.dir = languageInfo.direction;
        document.documentElement.lang = this.currentLanguage;
    }

    getLanguageInfo(langCode) {
        const languageInfo = {
            'en': { name: 'English', nativeName: 'English', flag: '🇺🇸', direction: 'ltr' },
            'hi': { name: 'Hindi', nativeName: 'हिंदी', flag: '🇮🇳', direction: 'ltr' },
            'as': { name: 'Assamese', nativeName: 'অসমীয়া', flag: '🇮🇳', direction: 'ltr' },
            'mni': { name: 'Manipuri', nativeName: 'মৈতৈলোন্', flag: '🇮🇳', direction: 'ltr' },
            'brx': { name: 'Bodo', nativeName: 'बड़ो', flag: '🇮🇳', direction: 'ltr' },
            'kha': { name: 'Khasi', nativeName: 'Ka Ktien Khasi', flag: '🇮🇳', direction: 'ltr' },
            'lus': { name: 'Mizo', nativeName: 'Mizo ṭawng', flag: '🇮🇳', direction: 'ltr' },
            'trp': { name: 'Kokborok', nativeName: 'Kokborok', flag: '🇮🇳', direction: 'ltr' },
            'nag': { name: 'Nagamese', nativeName: 'Nagamese', flag: '🇮🇳', direction: 'ltr' },
            'bn': { name: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩', direction: 'ltr' },
            'ta': { name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳', direction: 'ltr' },
            'te': { name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳', direction: 'ltr' },
            'mr': { name: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳', direction: 'ltr' },
            'ml': { name: 'Malayalam', nativeName: 'മലയാളം', flag: '🇮🇳', direction: 'ltr' },
            'ur': { name: 'Urdu', nativeName: 'اردو', flag: '🇵🇰', direction: 'rtl' }
        };
        
        return languageInfo[langCode] || languageInfo['en'];
    }

    applyInitialTranslations() {
        console.log('🔄 Applying initial translations...');
        
        // Process all content
        this.processAllContent();
        
        // Update language selector
        this.updateLanguageSelector();
    }

    processAllContent() {
        // Process client-side translations
        this.processClientContent();
        
        // Process server-side translations
        this.processServerContent();
        
        // Process EJS content
        this.processEJSContent();
    }

    processClientContent() {
        const elements = document.querySelectorAll('[data-translate]');
        elements.forEach(element => {
            this.translateElement(element);
        });

        const attrElements = document.querySelectorAll('[data-translate-attr]');
        attrElements.forEach(element => {
            this.translateElementAttributes(element);
        });
    }

    processServerContent() {
        const elements = document.querySelectorAll('[data-server-translate]');
        elements.forEach(element => {
            this.translateServerElement(element);
        });

        const attrElements = document.querySelectorAll('[data-server-translate-attr]');
        attrElements.forEach(element => {
            this.translateServerElementAttributes(element);
        });
    }

    processEJSContent() {
        const elements = document.querySelectorAll('[data-ejs-translate]');
        elements.forEach(element => {
            this.translateEJSElement(element);
        });

        const attrElements = document.querySelectorAll('[data-ejs-translate-attr]');
        attrElements.forEach(element => {
            this.translateEJSElementAttributes(element);
        });
    }

    translateElement(element) {
        const key = element.getAttribute('data-translate');
        if (!key) return;

        const translation = this.getTranslation(key);
        if (translation && translation !== key) {
            this.fadeOutElement(element, () => {
                element.textContent = translation;
                this.fadeInElement(element);
            });
        }
    }

    translateElementAttributes(element) {
        const attrString = element.getAttribute('data-translate-attr');
        if (!attrString) return;

        const attributes = attrString.split(',');
        attributes.forEach(attr => {
            const [attribute, key] = attr.split(':').map(s => s.trim());
            if (attribute && key) {
                const translation = this.getTranslation(key);
                if (translation && translation !== key) {
                    element.setAttribute(attribute, translation);
                }
            }
        });
    }

    translateServerElement(element) {
        const key = element.getAttribute('data-server-translate');
        if (!key) return;

        const translation = this.getTranslation(key);
        if (translation && translation !== key) {
            element.textContent = translation;
        }
    }

    translateServerElementAttributes(element) {
        const attrString = element.getAttribute('data-server-translate-attr');
        if (!attrString) return;

        const attributes = attrString.split(',');
        attributes.forEach(attr => {
            const [attribute, key] = attr.split(':').map(s => s.trim());
            if (attribute && key) {
                const translation = this.getTranslation(key);
                if (translation && translation !== key) {
                    element.setAttribute(attribute, translation);
                }
            }
        });
    }

    translateEJSElement(element) {
        const key = element.getAttribute('data-ejs-translate');
        if (!key) return;

        const translation = this.getTranslation(key);
        if (translation && translation !== key) {
            element.textContent = translation;
        }
    }

    translateEJSElementAttributes(element) {
        const attrString = element.getAttribute('data-ejs-translate-attr');
        if (!attrString) return;

        const attributes = attrString.split(',');
        attributes.forEach(attr => {
            const [attribute, key] = attr.split(':').map(s => s.trim());
            if (attribute && key) {
                const translation = this.getTranslation(key);
                if (translation && translation !== key) {
                    element.setAttribute(attribute, translation);
                }
            }
        });
    }

    translateModalContent() {
        const modal = document.querySelector('.modal.show');
        if (modal) {
            this.processAllContent();
        }
    }

    translateTabContent() {
        const activeTab = document.querySelector('.tab-pane.active');
        if (activeTab) {
            this.processAllContent();
        }
    }

    getTranslation(key, fallback = null) {
        if (!key) return '';
        
        // Try to get translation from current translations
        const keys = key.split('.');
        let value = this.translations;
        
        for (const k of keys) {
            if (value && typeof value === 'object' && k in value) {
                value = value[k];
            } else {
                return fallback || key;
            }
        }
        
        return value;
    }

    hasTranslation(key) {
        const translation = this.getTranslation(key);
        return translation && translation !== key;
    }

    async changeLanguage(langCode) {
        if (langCode === this.currentLanguage) return;
        
        console.log(`🌐 Universal language change to: ${langCode}`);
        
        try {
            // Change language in global manager
            if (this.globalManager) {
                await this.globalManager.changeLanguage(langCode);
            }
            
            // Change language in server integration
            if (this.serverIntegration) {
                await this.serverIntegration.changeLanguage(langCode);
            }
            
            // Update current language
            this.currentLanguage = langCode;
            
            // Save to localStorage
            localStorage.setItem('sttse-language', langCode);
            
            // Update all content
            this.processAllContent();
            
            // Update meta tags
            this.updateMetaTags();
            
            // Update page direction
            this.updatePageDirection();
            
            console.log(`✅ Universal language changed to: ${langCode}`);
            
        } catch (error) {
            console.error('❌ Failed to change universal language:', error);
        }
    }

    updateLanguageSelector() {
        const langToggle = document.getElementById('langToggle');
        if (langToggle) {
            const span = langToggle.querySelector('span[data-translate]');
            if (span) {
                span.textContent = this.getTranslation('nav.language');
            }
        }
    }

    // ========================================
    // VISUAL EFFECTS
    // ========================================

    fadeOutElement(element, callback) {
        element.style.transition = 'opacity 0.3s ease';
        element.style.opacity = '0';
        setTimeout(callback, 300);
    }

    fadeInElement(element) {
        element.style.opacity = '1';
    }

    // ========================================
    // API INTEGRATION
    // ========================================

    async updateServerLanguagePreference(langCode) {
        try {
            const response = await fetch('/api/language-preference', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    language: langCode,
                    timestamp: new Date().toISOString()
                })
            });

            if (response.ok) {
                console.log('✅ Server language preference updated');
            }
        } catch (error) {
            console.error('❌ Error updating server language preference:', error);
        }
    }

    // ========================================
    // DEBUGGING
    // ========================================

    getSystemStatus() {
        return {
            isInitialized: this.isInitialized,
            currentLanguage: this.currentLanguage,
            hasGlobalManager: !!this.globalManager,
            hasEJSIntegration: !!this.ejsIntegration,
            hasServerIntegration: !!this.serverIntegration,
            supportedLanguages: this.supportedLanguages,
            translationKeys: Object.keys(this.translations)
        };
    }

    debugTranslations() {
        console.log('🔍 Translation Debug Info:');
        console.log('Current Language:', this.currentLanguage);
        console.log('Available Translations:', Object.keys(this.translations));
        console.log('System Status:', this.getSystemStatus());
    }
}

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    window.universalMultilingualSystem = new UniversalMultilingualSystem();
    
    // Make it globally accessible
    window.t = (key, fallback) => window.universalMultilingualSystem.getTranslation(key, fallback);
    window.changeLanguage = (langCode) => window.universalMultilingualSystem.changeLanguage(langCode);
    window.getCurrentLanguage = () => window.universalMultilingualSystem.getCurrentLanguage();
    window.getSystemStatus = () => window.universalMultilingualSystem.getSystemStatus();
    window.debugTranslations = () => window.universalMultilingualSystem.debugTranslations();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UniversalMultilingualSystem;
}
