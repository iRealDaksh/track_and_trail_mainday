// ========================================
// SERVER-SIDE LANGUAGE INTEGRATION
// Node.js + EJS multilingual support
// ========================================

class ServerLanguageIntegration {
    constructor() {
        this.translations = {};
        this.currentLanguage = 'en';
        this.supportedLanguages = [];
        this.fallbackLanguage = 'en';
        this.init();
    }

    async init() {
        console.log('🌐 Initializing Server Language Integration...');
        
        // Load language configuration
        await this.loadLanguageConfig();
        
        // Load current language
        await this.loadCurrentLanguage();
        
        // Setup server-side helpers
        this.setupServerHelpers();
        
        console.log('✅ Server Language Integration initialized');
    }

    async loadLanguageConfig() {
        try {
            const response = await fetch('/js/languages/config.json');
            const config = await response.json();
            this.supportedLanguages = Object.keys(config.supportedLanguages);
            this.fallbackLanguage = config.defaultLanguage;
        } catch (error) {
            console.error('Failed to load language config:', error);
            this.supportedLanguages = ['en'];
            this.fallbackLanguage = 'en';
        }
    }

    async loadCurrentLanguage() {
        // Get language from localStorage or detect from browser
        const savedLanguage = localStorage.getItem('sttse-language');
        const browserLanguage = this.detectBrowserLanguage();
        const language = savedLanguage || browserLanguage || this.fallbackLanguage;
        
        await this.loadLanguage(language);
    }

    detectBrowserLanguage() {
        const browserLang = navigator.language || navigator.userLanguage;
        const langCode = browserLang.split('-')[0];
        
        if (this.supportedLanguages.includes(langCode)) {
            return langCode;
        }
        
        return null;
    }

    async loadLanguage(langCode) {
        try {
            const response = await fetch(`/js/languages/${langCode}.json`);
            if (!response.ok) {
                throw new Error(`Failed to load ${langCode}.json`);
            }
            
            this.translations = await response.json();
            this.currentLanguage = langCode;
            
            // Save to localStorage
            localStorage.setItem('sttse-language', langCode);
            
            console.log(`✅ Server language loaded: ${langCode}`);
            
        } catch (error) {
            console.error(`❌ Failed to load language ${langCode}:`, error);
            // Fallback to English
            if (langCode !== 'en') {
                await this.loadLanguage('en');
            }
        }
    }

    setupServerHelpers() {
        // Make translation function globally available
        window.t = (key, fallback = null) => this.getTranslation(key, fallback);
        
        // Make language detection available
        window.getCurrentLanguage = () => this.currentLanguage;
        
        // Make language changing available
        window.changeServerLanguage = (langCode) => this.changeLanguage(langCode);
    }

    getTranslation(key, fallback = null) {
        if (!key) return '';
        
        // Navigate through nested object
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

    async changeLanguage(langCode) {
        if (langCode === this.currentLanguage) return;
        
        console.log(`🌐 Changing server language to: ${langCode}`);
        
        try {
            await this.loadLanguage(langCode);
            
            // Dispatch language change event
            this.dispatchLanguageChangeEvent();
            
            // Update all server-rendered content
            this.updateServerRenderedContent();
            
        } catch (error) {
            console.error('Failed to change language:', error);
        }
    }

    updateServerRenderedContent() {
        // Update all elements with server translations
        const elements = document.querySelectorAll('[data-server-translate]');
        elements.forEach(element => {
            const key = element.getAttribute('data-server-translate');
            const translation = this.getTranslation(key);
            if (translation && translation !== key) {
                element.textContent = translation;
            }
        });

        // Update all elements with server attribute translations
        const attrElements = document.querySelectorAll('[data-server-translate-attr]');
        attrElements.forEach(element => {
            const attrString = element.getAttribute('data-server-translate-attr');
            if (attrString) {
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
        });
    }

    dispatchLanguageChangeEvent() {
        const event = new CustomEvent('serverLanguageChanged', {
            detail: {
                language: this.currentLanguage,
                translations: this.translations
            }
        });
        document.dispatchEvent(event);
    }

    // ========================================
    // EJS TEMPLATE HELPERS
    // ========================================

    // Helper for EJS templates to get translated text
    getEJSTranslation(key, fallback = null) {
        return this.getTranslation(key, fallback);
    }

    // Helper for EJS templates to check if translation exists
    hasEJSTranslation(key) {
        const translation = this.getTranslation(key);
        return translation && translation !== key;
    }

    // Helper for EJS templates to get current language
    getEJSCurrentLanguage() {
        return this.currentLanguage;
    }

    // Helper for EJS templates to get all supported languages
    getEJSSupportedLanguages() {
        return this.supportedLanguages;
    }

    // Helper for EJS templates to get language info
    getEJSLanguageInfo(langCode) {
        // This would typically come from your server-side language config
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

    // ========================================
    // META TAG INTEGRATION
    // ========================================

    updateMetaTags() {
        // Update current language meta tag
        let languageMeta = document.querySelector('meta[name="current-language"]');
        if (!languageMeta) {
            languageMeta = document.createElement('meta');
            languageMeta.name = 'current-language';
            document.head.appendChild(languageMeta);
        }
        languageMeta.content = this.currentLanguage;

        // Update server translations meta tag
        let translationsMeta = document.querySelector('meta[name="server-translations"]');
        if (!translationsMeta) {
            translationsMeta = document.createElement('meta');
            translationsMeta.name = 'server-translations';
            document.head.appendChild(translationsMeta);
        }
        translationsMeta.content = JSON.stringify(this.translations);

        // Update page direction
        document.documentElement.dir = this.getEJSLanguageInfo(this.currentLanguage).direction;
        document.documentElement.lang = this.currentLanguage;
    }

    // ========================================
    // API INTEGRATION
    // ========================================

    // Method to send language preference to server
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
            } else {
                console.warn('⚠️ Failed to update server language preference');
            }
        } catch (error) {
            console.error('❌ Error updating server language preference:', error);
        }
    }

    // Method to get server-side language preference
    async getServerLanguagePreference() {
        try {
            const response = await fetch('/api/language-preference');
            if (response.ok) {
                const data = await response.json();
                return data.language;
            }
        } catch (error) {
            console.error('❌ Error getting server language preference:', error);
        }
        return null;
    }
}

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    window.serverLanguageIntegration = new ServerLanguageIntegration();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ServerLanguageIntegration;
}
