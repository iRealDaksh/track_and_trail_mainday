// Language Manager Integration
document.addEventListener('DOMContentLoaded', () => {
    // Listen for language changes
    document.addEventListener('languageChanged', (event) => {
        const { language, translations } = event.detail;
        console.log(`🌐 Language changed to: ${language}`);

        // Update any dynamic content that needs special handling
        updateDynamicContent(language, translations);
    });

    // Bootstrap modal events - retranslate content when a modal opens
    document.addEventListener('shown.bs.modal', () => {
        if (window.languageManager) {
            window.languageManager.translateDynamicContent();
        }
    });
});

function updateDynamicContent(language, translations) {
    // Update SOS modal time when language changes
    const sosTime = document.getElementById('sosTime');
    if (sosTime && sosTime.textContent) {
        // Keep the time but ensure it's formatted correctly for the language
        const currentTime = new Date().toLocaleTimeString();
        sosTime.textContent = currentTime;
    }

    // Update any other dynamic elements as needed
    console.log('Dynamic content updated for language:', language);
}

// Global helper for templates and scripts
window.t = function(key) {
    try {
        if (window.languageManager) {
            const value = window.languageManager.getTranslation(key);
            return value || key;
        }
    } catch (e) {}
    return key;
}
