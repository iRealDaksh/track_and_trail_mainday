// ========================================
// UNIVERSAL LANGUAGE SWITCHER
// Complete multilingual support for all pages
// ========================================

class UniversalLanguageSwitcher {
    constructor() {
        this.currentLanguage = 'en';
        this.translations = {};
        this.config = null;
        this.isLoading = false;
        this.observers = new Map();
        this.mutationObserver = null;
        this.translationCache = new Map();
        this.globalEventListeners = new Map();
        
        this.init();
    }

    // ========================================
    // INITIALIZATION
    // ========================================

    async init() {
        try {
            console.log('🌐 Initializing Universal Language Switcher...');
            
            // Load configuration
            await this.loadConfig();
            
            // Get saved language from localStorage
            const savedLanguage = localStorage.getItem('sttse-language') || 
                                 this.detectBrowserLanguage() || 
                                 this.config.defaultLanguage;
            
            // Load the language
            await this.loadLanguage(savedLanguage);
            
            // Setup universal event listeners
            this.setupUniversalEventListeners();
            
            // Setup mutation observer for dynamic content
            this.setupMutationObserver();
            
            // Setup global language selector
            this.setupGlobalLanguageSelector();
            
            // Apply translations to existing content
            this.applyTranslations();
            
            console.log('✅ Universal Language Switcher initialized successfully');
            
        } catch (error) {
            console.error('❌ Failed to initialize Universal Language Switcher:', error);
        }
    }

    // ========================================
    // CONFIGURATION & LANGUAGE LOADING
    // ========================================

    async loadConfig() {
        try {
            const response = await fetch('/js/languages/config.json');
            this.config = await response.json();
        } catch (error) {
            console.error('Failed to load language config:', error);
            // Fallback config
            this.config = {
                defaultLanguage: 'en',
                supportedLanguages: {
                    'en': { name: 'English', nativeName: 'English', file: 'en.json', flag: '🇺🇸', direction: 'ltr' }
                }
            };
        }
    }

    detectBrowserLanguage() {
        const browserLang = navigator.language || navigator.userLanguage;
        const langCode = browserLang.split('-')[0];
        
        // Check if we support this language
        if (this.config && this.config.supportedLanguages[langCode]) {
            return langCode;
        }
        
        return null;
    }

    async loadLanguage(langCode) {
        if (this.isLoading) return;
        
        try {
            this.isLoading = true;
            console.log(`🌐 Loading language: ${langCode}`);
            
            // Load translation file
            const response = await fetch(`/js/languages/${langCode}.json`);
            if (!response.ok) {
                throw new Error(`Failed to load ${langCode}.json`);
            }
            
            this.translations = await response.json();
            this.currentLanguage = langCode;
            
            // Save to localStorage
            localStorage.setItem('sttse-language', langCode);
            
            // Clear cache
            this.translationCache.clear();
            
            // Dispatch language change event
            this.dispatchLanguageChangeEvent();
            
            console.log(`✅ Language loaded: ${langCode}`);
            
        } catch (error) {
            console.error(`❌ Failed to load language ${langCode}:`, error);
            // Fallback to English
            if (langCode !== 'en') {
                await this.loadLanguage('en');
            }
        } finally {
            this.isLoading = false;
        }
    }

    // ========================================
    // TRANSLATION METHODS
    // ========================================

    getTranslation(key, fallback = null) {
        if (!key) return '';
        
        // Check cache first
        const cacheKey = `${this.currentLanguage}:${key}`;
        if (this.translationCache.has(cacheKey)) {
            return this.translationCache.get(cacheKey);
        }
        
        // Get translation from nested object
        const keys = key.split('.');
        let value = this.translations;
        
        for (const k of keys) {
            if (value && typeof value === 'object' && k in value) {
                value = value[k];
            } else {
                value = fallback || key;
                break;
            }
        }
        
        // Cache the result
        this.translationCache.set(cacheKey, value);
        
        return value;
    }

    translate(key, fallback = null) {
        return this.getTranslation(key, fallback);
    }

    // ========================================
    // UNIVERSAL TRANSLATION APPLICATION
    // ========================================

    applyTranslations() {
        console.log('🔄 Applying translations to all content...');
        
        // Translate all elements with data-translate attribute
        const elements = document.querySelectorAll('[data-translate]');
        elements.forEach(element => {
            this.translateElement(element);
        });
        
        // Translate all elements with data-translate-attr attribute
        const attrElements = document.querySelectorAll('[data-translate-attr]');
        attrElements.forEach(element => {
            this.translateElementAttributes(element);
        });
        
        // Specifically target the accessibility and police buttons
        this.translateSpecificButtons();
        
        // Update page title
        this.updatePageTitle();
        
        // Update meta tags
        this.updateMetaTags();
        
        console.log(`✅ Applied translations to ${elements.length + attrElements.length} elements`);
    }

    translateSpecificButtons() {
        console.log('🎯 Translating specific buttons...');
        
        // Start Your Journey button
        const startJourneyButton = document.querySelector('a[href="/tourist"] span[data-translate="hero.startJourney"]');
        if (startJourneyButton) {
            const translation = this.getTranslation('hero.startJourney');
            if (translation && translation !== 'hero.startJourney') {
                startJourneyButton.textContent = translation;
                console.log('✅ Start Journey button translated:', translation);
            }
        }
        
        // Emergency Demo button
        const emergencyButton = document.querySelector('button[id="sosDemo"] span[data-translate="hero.emergencyDemo"]');
        if (emergencyButton) {
            const translation = this.getTranslation('hero.emergencyDemo');
            if (translation && translation !== 'hero.emergencyDemo') {
                emergencyButton.textContent = translation;
                console.log('✅ Emergency button translated:', translation);
            }
        }
        
        // Accessibility Demo button
        const accessibilityButton = document.querySelector('a[href="/accessibility-demo"] span[data-translate="hero.accessibilityDemo"]');
        if (accessibilityButton) {
            const translation = this.getTranslation('hero.accessibilityDemo');
            if (translation && translation !== 'hero.accessibilityDemo') {
                accessibilityButton.textContent = translation;
                console.log('✅ Accessibility button translated:', translation);
            }
        }
        
        // Police Portal button
        const policeButton = document.querySelector('a[href="/police/login"] span[data-translate="hero.policePortal"]');
        if (policeButton) {
            const translation = this.getTranslation('hero.policePortal');
            if (translation && translation !== 'hero.policePortal') {
                policeButton.textContent = translation;
                console.log('✅ Police button translated:', translation);
            }
        }
    }

    translateElement(element) {
        const key = element.getAttribute('data-translate');
        if (!key) return;
        
        const translation = this.getTranslation(key);
        if (translation && translation !== key) {
            // Smooth transition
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

    // ========================================
    // DYNAMIC CONTENT HANDLING
    // ========================================

    setupMutationObserver() {
        this.mutationObserver = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            this.handleNewElement(node);
                        }
                    });
                }
            });
        });
        
        this.mutationObserver.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    handleNewElement(element) {
        // Translate new elements with data-translate
        const translateElements = element.querySelectorAll ? 
            element.querySelectorAll('[data-translate]') : 
            (element.hasAttribute('data-translate') ? [element] : []);
        
        translateElements.forEach(el => this.translateElement(el));
        
        // Translate new elements with data-translate-attr
        const attrElements = element.querySelectorAll ? 
            element.querySelectorAll('[data-translate-attr]') : 
            (element.hasAttribute('data-translate-attr') ? [element] : []);
        
        attrElements.forEach(el => this.translateElementAttributes(el));
    }

    translateDynamicContent() {
        console.log('🔄 Translating dynamic content...');
        this.applyTranslations();
    }

    // ========================================
    // LANGUAGE SELECTOR
    // ========================================

    setupGlobalLanguageSelector() {
        // Create global language selector if it doesn't exist
        let langToggle = document.getElementById('langToggle');
        if (!langToggle) {
            langToggle = this.createGlobalLanguageSelector();
        }
        
        // Add click handler
        if (langToggle) {
            langToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.openLanguageSelector();
            });
        }
    }

    createGlobalLanguageSelector() {
        const selector = document.createElement('button');
        selector.id = 'langToggle';
        selector.className = 'btn btn-sm btn-outline-light me-2';
        selector.innerHTML = `
            <i class="fas fa-language me-1"></i>
            <span data-translate="nav.language">Language</span>
        `;
        
        // Add to navbar if it exists
        const navbar = document.querySelector('.navbar-nav');
        if (navbar) {
            navbar.appendChild(selector);
        }
        
        return selector;
    }

    openLanguageSelector() {
        // Create language dropdown
        const dropdown = this.createLanguageDropdown();
        
        // Position it near the language button
        const langToggle = document.getElementById('langToggle');
        if (langToggle) {
            const rect = langToggle.getBoundingClientRect();
            dropdown.style.position = 'fixed';
            dropdown.style.top = (rect.bottom + 5) + 'px';
            dropdown.style.left = rect.left + 'px';
            dropdown.style.zIndex = '9999';
        }
        
        document.body.appendChild(dropdown);
        
        // Close on outside click
        const closeHandler = (e) => {
            if (!dropdown.contains(e.target) && e.target !== langToggle) {
                dropdown.remove();
                document.removeEventListener('click', closeHandler);
            }
        };
        
        setTimeout(() => {
            document.addEventListener('click', closeHandler);
        }, 100);
    }

    createLanguageDropdown() {
        const dropdown = document.createElement('div');
        dropdown.className = 'language-dropdown';
        dropdown.style.cssText = `
            background: rgba(0,0,0,0.9);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.2);
            border-radius: 8px;
            padding: 10px;
            min-width: 200px;
            max-height: 300px;
            overflow-y: auto;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        `;
        
        const languages = this.getSupportedLanguages();
        languages.forEach(lang => {
            const option = document.createElement('div');
            option.className = 'language-option';
            option.style.cssText = `
                padding: 8px 12px;
                cursor: pointer;
                border-radius: 4px;
                transition: background 0.2s;
                display: flex;
                align-items: center;
                gap: 8px;
            `;
            
            if (lang.code === this.currentLanguage) {
                option.style.background = 'rgba(79, 172, 254, 0.2)';
            }
            
            option.innerHTML = `
                <span>${lang.flag}</span>
                <span>${lang.nativeName}</span>
                ${lang.code === this.currentLanguage ? '<i class="fas fa-check text-success"></i>' : ''}
            `;
            
            option.addEventListener('click', () => {
                this.changeLanguage(lang.code);
                dropdown.remove();
            });
            
            option.addEventListener('mouseenter', () => {
                option.style.background = 'rgba(255,255,255,0.1)';
            });
            
            option.addEventListener('mouseleave', () => {
                option.style.background = lang.code === this.currentLanguage ? 
                    'rgba(79, 172, 254, 0.2)' : 'transparent';
            });
            
            dropdown.appendChild(option);
        });
        
        return dropdown;
    }

    // ========================================
    // LANGUAGE CHANGING
    // ========================================

    async changeLanguage(langCode) {
        if (langCode === this.currentLanguage) return;
        
        console.log(`🌐 Changing language to: ${langCode}`);
        
        // Show loading indicator
        this.showLoadingIndicator();
        
        try {
            await this.loadLanguage(langCode);
            
            // Apply translations with smooth transition
            this.applyTranslationsWithTransition();
            
            // Update language selector
            this.updateLanguageSelector();
            
            // Show success notification
            this.showNotification(`Language changed to ${this.getLanguageName(langCode)}`, 'success');
            
        } catch (error) {
            console.error('Failed to change language:', error);
            this.showNotification('Failed to change language', 'error');
        } finally {
            this.hideLoadingIndicator();
        }
    }

    applyTranslationsWithTransition() {
        const elements = document.querySelectorAll('[data-translate]');
        
        // Fade out all elements
        this.fadeOutElements(Array.from(elements), () => {
            // Apply translations
            this.applyTranslations();
            
            // Force refresh specific buttons
            this.forceRefreshButtons();
            
            // Fade in all elements
            this.fadeInElements(Array.from(elements));
        });
    }

    forceRefreshButtons() {
        console.log('🔄 Force refreshing buttons...');
        
        // Force refresh all button translations
        const allButtons = document.querySelectorAll('[data-translate]');
        allButtons.forEach(button => {
            const key = button.getAttribute('data-translate');
            if (key) {
                const translation = this.getTranslation(key);
                if (translation && translation !== key) {
                    button.textContent = translation;
                }
            }
        });
        
        console.log('✅ Buttons force refreshed');
    }

    // ========================================
    // UTILITY METHODS
    // ========================================

    getSupportedLanguages() {
        if (!this.config || !this.config.supportedLanguages) return [];
        
        return Object.entries(this.config.supportedLanguages).map(([code, info]) => ({
            code,
            name: info.name,
            nativeName: info.nativeName,
            flag: info.flag,
            direction: info.direction
        }));
    }

    getLanguageName(langCode) {
        const lang = this.getSupportedLanguages().find(l => l.code === langCode);
        return lang ? lang.nativeName : langCode;
    }

    getCurrentLanguage() {
        return this.currentLanguage;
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

    fadeOutElements(elements, callback) {
        elements.forEach(el => {
            el.style.transition = 'opacity 0.3s ease';
            el.style.opacity = '0';
        });
        setTimeout(callback, 300);
    }

    fadeInElements(elements) {
        elements.forEach(el => {
            el.style.opacity = '1';
        });
    }

    showLoadingIndicator() {
        // Create loading indicator
        const loader = document.createElement('div');
        loader.id = 'languageLoader';
        loader.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(0,0,0,0.8);
            color: white;
            padding: 10px 15px;
            border-radius: 5px;
            z-index: 9999;
            font-size: 14px;
        `;
        loader.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Changing language...';
        document.body.appendChild(loader);
    }

    hideLoadingIndicator() {
        const loader = document.getElementById('languageLoader');
        if (loader) {
            loader.remove();
        }
    }

    showNotification(message, type = 'info') {
        // Create notification
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
            color: white;
            padding: 10px 15px;
            border-radius: 5px;
            z-index: 9999;
            font-size: 14px;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    updatePageTitle() {
        const titleKey = document.querySelector('meta[name="title-key"]');
        if (titleKey) {
            const key = titleKey.getAttribute('content');
            const translation = this.getTranslation(key);
            if (translation) {
                document.title = translation;
            }
        }
    }

    updateMetaTags() {
        const metaTags = document.querySelectorAll('meta[name*="description"], meta[name*="keywords"]');
        metaTags.forEach(meta => {
            const key = meta.getAttribute('data-translate');
            if (key) {
                const translation = this.getTranslation(key);
                if (translation) {
                    meta.setAttribute('content', translation);
                }
            }
        });
    }

    // ========================================
    // EVENT SYSTEM
    // ========================================

    setupUniversalEventListeners() {
        // Listen for custom events
        document.addEventListener('languageChanged', (event) => {
            console.log('🌐 Language changed event received');
        });
        
        // Listen for modal events
        document.addEventListener('shown.bs.modal', () => {
            this.translateDynamicContent();
        });
        
        // Listen for tab changes
        document.addEventListener('shown.bs.tab', () => {
            this.translateDynamicContent();
        });
    }

    setupUniversalEventListeners() {
        console.log('🔧 Setting up universal event listeners...');
        
        // Listen for language change events
        document.addEventListener('languageChanged', (event) => {
            console.log('🌐 Language changed event received:', event.detail);
            this.applyTranslations();
        });
        
        // Listen for dynamic content updates
        document.addEventListener('contentUpdated', () => {
            this.translateDynamicContent();
        });
        
        // Listen for tab changes
        document.addEventListener('shown.bs.tab', () => {
            this.translateDynamicContent();
        });
        
        console.log('✅ Universal event listeners set up');
    }

    dispatchLanguageChangeEvent() {
        const event = new CustomEvent('languageChanged', {
            detail: {
                language: this.currentLanguage,
                translations: this.translations
            }
        });
        document.dispatchEvent(event);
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
    // CLEANUP
    // ========================================

    destroy() {
        if (this.mutationObserver) {
            this.mutationObserver.disconnect();
        }
        
        this.observers.clear();
        this.translationCache.clear();
        this.globalEventListeners.clear();
    }
}

// ========================================
// GLOBAL INITIALIZATION
// ========================================

// Initialize universal language switcher
document.addEventListener('DOMContentLoaded', () => {
    window.universalLanguageSwitcher = new UniversalLanguageSwitcher();
    
    // Make it globally accessible
    window.t = (key, fallback) => window.universalLanguageSwitcher.getTranslation(key, fallback);
    window.changeLanguage = (langCode) => window.universalLanguageSwitcher.changeLanguage(langCode);
    window.getCurrentLanguage = () => window.universalLanguageSwitcher.getCurrentLanguage();
});

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    .language-dropdown {
        animation: slideIn 0.2s ease;
    }
`;
document.head.appendChild(style);
