// Language Debug Script
// This script helps debug language switching issues

document.addEventListener('DOMContentLoaded', () => {
    console.log('🔍 Language Debug Script Loaded');
    
    // Check if universal language switcher is available
    if (window.universalLanguageSwitcher) {
        console.log('✅ Universal Language Switcher is available');
        console.log('Current language:', window.universalLanguageSwitcher.getCurrentLanguage());
        
        // Test translation function
        const testTranslation = window.universalLanguageSwitcher.getTranslation('hero.accessibilityDemo');
        console.log('Test translation for hero.accessibilityDemo:', testTranslation);
        
        // Check if buttons have data-translate attributes
        const startJourneyButton = document.querySelector('a[href="/tourist"] span[data-translate]');
        const emergencyButton = document.querySelector('button[id="sosDemo"] span[data-translate]');
        const accessibilityButton = document.querySelector('a[href="/accessibility-demo"] span[data-translate]');
        const policeButton = document.querySelector('a[href="/police/login"] span[data-translate]');
        
        console.log('Start Journey button found:', !!startJourneyButton);
        console.log('Emergency button found:', !!emergencyButton);
        console.log('Accessibility button found:', !!accessibilityButton);
        console.log('Police button found:', !!policeButton);
        
        if (startJourneyButton) {
            console.log('Start Journey button data-translate:', startJourneyButton.getAttribute('data-translate'));
            console.log('Start Journey button text:', startJourneyButton.textContent);
        }
        
        if (emergencyButton) {
            console.log('Emergency button data-translate:', emergencyButton.getAttribute('data-translate'));
            console.log('Emergency button text:', emergencyButton.textContent);
        }
        
        if (accessibilityButton) {
            console.log('Accessibility button data-translate:', accessibilityButton.getAttribute('data-translate'));
            console.log('Accessibility button text:', accessibilityButton.textContent);
        }
        
        if (policeButton) {
            console.log('Police button data-translate:', policeButton.getAttribute('data-translate'));
            console.log('Police button text:', policeButton.textContent);
        }
        
        // Test language change
        window.testLanguageChange = () => {
            console.log('🔄 Testing language change...');
            const currentLang = window.universalLanguageSwitcher.getCurrentLanguage();
            const newLang = currentLang === 'en' ? 'hi' : 'en';
            console.log(`Changing from ${currentLang} to ${newLang}`);
            window.universalLanguageSwitcher.changeLanguage(newLang);
        };
        
        console.log('💡 Run testLanguageChange() to test language switching');
        
    } else {
        console.error('❌ Universal Language Switcher is not available');
    }
    
    // Monitor for language change events
    document.addEventListener('languageChanged', (event) => {
        console.log('🌐 Language changed event received:', event.detail);
        
        // Check if buttons are updated
        const startJourneyButton = document.querySelector('a[href="/tourist"] span[data-translate]');
        const emergencyButton = document.querySelector('button[id="sosDemo"] span[data-translate]');
        const accessibilityButton = document.querySelector('a[href="/accessibility-demo"] span[data-translate]');
        const policeButton = document.querySelector('a[href="/police/login"] span[data-translate]');
        
        console.log('After language change:');
        console.log('Start Journey button text:', startJourneyButton?.textContent);
        console.log('Emergency button text:', emergencyButton?.textContent);
        console.log('Accessibility button text:', accessibilityButton?.textContent);
        console.log('Police button text:', policeButton?.textContent);
    });
    
    // Check for language toggle button
    const langToggle = document.getElementById('langToggle');
    if (langToggle) {
        console.log('✅ Language toggle button found');
        langToggle.addEventListener('click', () => {
            console.log('🖱️ Language toggle button clicked');
        });
    } else {
        console.error('❌ Language toggle button not found');
    }
});
