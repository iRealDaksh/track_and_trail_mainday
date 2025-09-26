// ========================================
// EJS LANGUAGE INTEGRATION SYSTEM
// Server-side and client-side multilingual support
// ========================================

class EJSLanguageIntegration {
    constructor() {
        this.serverTranslations = {};
        this.clientTranslations = {};
        this.currentLanguage = 'en';
        this.isServerRendered = false;
        this.init();
    }

    async init() {
        console.log('🌐 Initializing EJS Language Integration...');
        
        // Check if we have server-side translations
        this.checkServerTranslations();
        
        // Setup client-side integration
        this.setupClientIntegration();
        
        // Setup universal event listeners
        this.setupEventListeners();
        
        console.log('✅ EJS Language Integration initialized');
    }

    checkServerTranslations() {
        // Check for server-rendered translations in meta tags
        const translationMeta = document.querySelector('meta[name="server-translations"]');
        if (translationMeta) {
            try {
                this.serverTranslations = JSON.parse(translationMeta.getAttribute('content'));
                this.isServerRendered = true;
                console.log('✅ Server-side translations detected');
            } catch (error) {
                console.warn('⚠️ Failed to parse server translations:', error);
            }
        }

        // Check for current language in meta tag
        const languageMeta = document.querySelector('meta[name="current-language"]');
        if (languageMeta) {
            this.currentLanguage = languageMeta.getAttribute('content');
            console.log(`🌐 Current language from server: ${this.currentLanguage}`);
        }
    }

    setupClientIntegration() {
        // Wait for global language manager to be available
        const checkLanguageManager = () => {
            if (window.globalLanguageManager) {
                this.integrateWithGlobalManager();
            } else {
                setTimeout(checkLanguageManager, 100);
            }
        };
        checkLanguageManager();
    }

    integrateWithGlobalManager() {
        const globalManager = window.globalLanguageManager;
        
        // Sync current language
        if (this.currentLanguage && this.currentLanguage !== globalManager.getCurrentLanguage()) {
            globalManager.changeLanguage(this.currentLanguage);
        }

        // Listen for language changes from global manager
        document.addEventListener('languageChanged', (event) => {
            this.currentLanguage = event.detail.language;
            this.clientTranslations = event.detail.translations;
            this.updateServerRenderedContent();
        });
    }

    setupEventListeners() {
        // Listen for dynamic content changes
        document.addEventListener('DOMContentLoaded', () => {
            this.processServerRenderedContent();
        });

        // Listen for modal events
        document.addEventListener('shown.bs.modal', () => {
            this.translateModalContent();
        });

        // Listen for tab changes
        document.addEventListener('shown.bs.tab', () => {
            this.translateTabContent();
        });

        // Listen for dynamic content injection
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            this.processNewContent(node);
                        }
                    });
                }
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    processServerRenderedContent() {
        console.log('🔄 Processing server-rendered content...');
        
        // Process all elements with server-rendered text
        const elements = document.querySelectorAll('[data-server-translate]');
        elements.forEach(element => {
            this.translateServerElement(element);
        });

        // Process elements with server-rendered attributes
        const attrElements = document.querySelectorAll('[data-server-translate-attr]');
        attrElements.forEach(element => {
            this.translateServerElementAttributes(element);
        });
    }

    translateServerElement(element) {
        const key = element.getAttribute('data-server-translate');
        if (!key) return;

        // Get translation from client or server
        const translation = this.getTranslation(key);
        if (translation && translation !== key) {
            // Store original text if not already stored
            if (!element.hasAttribute('data-original-text')) {
                element.setAttribute('data-original-text', element.textContent);
            }

            // Apply translation with smooth transition
            this.fadeOutElement(element, () => {
                element.textContent = translation;
                this.fadeInElement(element);
            });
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
                    // Store original attribute if not already stored
                    const originalAttr = `data-original-${attribute}`;
                    if (!element.hasAttribute(originalAttr)) {
                        element.setAttribute(originalAttr, element.getAttribute(attribute) || '');
                    }

                    element.setAttribute(attribute, translation);
                }
            }
        });
    }

    processNewContent(element) {
        // Process new elements with server translations
        const serverElements = element.querySelectorAll ? 
            element.querySelectorAll('[data-server-translate]') : 
            (element.hasAttribute('data-server-translate') ? [element] : []);
        
        serverElements.forEach(el => this.translateServerElement(el));

        // Process new elements with server attribute translations
        const serverAttrElements = element.querySelectorAll ? 
            element.querySelectorAll('[data-server-translate-attr]') : 
            (element.hasAttribute('data-server-translate-attr') ? [element] : []);
        
        serverAttrElements.forEach(el => this.translateServerElementAttributes(el));
    }

    translateModalContent() {
        const modal = document.querySelector('.modal.show');
        if (modal) {
            this.processNewContent(modal);
        }
    }

    translateTabContent() {
        const activeTab = document.querySelector('.tab-pane.active');
        if (activeTab) {
            this.processNewContent(activeTab);
        }
    }

    updateServerRenderedContent() {
        console.log('🔄 Updating server-rendered content...');
        this.processServerRenderedContent();
    }

    getTranslation(key) {
        // Try client translations first
        if (window.globalLanguageManager) {
            const clientTranslation = window.globalLanguageManager.getTranslation(key);
            if (clientTranslation && clientTranslation !== key) {
                return clientTranslation;
            }
        }

        // Fallback to server translations
        if (this.serverTranslations && this.serverTranslations[key]) {
            return this.serverTranslations[key];
        }

        // Fallback to key itself
        return key;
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
    // SERVER INTEGRATION HELPERS
    // ========================================

    // Method to get current language for server-side rendering
    getCurrentLanguageForServer() {
        return this.currentLanguage;
    }

    // Method to get all translations for server-side rendering
    getAllTranslationsForServer() {
        return {
            server: this.serverTranslations,
            client: this.clientTranslations,
            current: this.currentLanguage
        };
    }

    // Method to restore original content (useful for debugging)
    restoreOriginalContent() {
        const elements = document.querySelectorAll('[data-original-text]');
        elements.forEach(element => {
            const originalText = element.getAttribute('data-original-text');
            if (originalText) {
                element.textContent = originalText;
            }
        });

        const attrElements = document.querySelectorAll('[data-original-]');
        attrElements.forEach(element => {
            const attributes = element.attributes;
            for (let attr of attributes) {
                if (attr.name.startsWith('data-original-')) {
                    const originalAttr = attr.name.replace('data-original-', '');
                    element.setAttribute(originalAttr, attr.value);
                }
            }
        });
    }
}

// ========================================
// SERVER-SIDE EJS HELPER FUNCTIONS
// ========================================

// These functions should be available in your EJS templates
window.EJSHelpers = {
    // Function to get translation in EJS templates
    t: function(key, fallback = null) {
        if (window.ejsLanguageIntegration) {
            return window.ejsLanguageIntegration.getTranslation(key, fallback);
        }
        return fallback || key;
    },

    // Function to get current language in EJS templates
    getCurrentLanguage: function() {
        if (window.ejsLanguageIntegration) {
            return window.ejsLanguageIntegration.getCurrentLanguageForServer();
        }
        return 'en';
    },

    // Function to check if translation exists
    hasTranslation: function(key) {
        if (window.ejsLanguageIntegration) {
            const translation = window.ejsLanguageIntegration.getTranslation(key);
            return translation && translation !== key;
        }
        return false;
    },

    // Function to get all available translations for a key
    getAllTranslations: function(key) {
        if (window.ejsLanguageIntegration) {
            const allTranslations = window.ejsLanguageIntegration.getAllTranslationsForServer();
            return {
                server: allTranslations.server[key],
                client: allTranslations.client[key],
                current: allTranslations.current
            };
        }
        return null;
    }
};

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    window.ejsLanguageIntegration = new EJSLanguageIntegration();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EJSLanguageIntegration;
}
