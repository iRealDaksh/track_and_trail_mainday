# STTSE Multilingual Integration Guide

## Overview
The STTSE travel safety website now supports 15 languages with a comprehensive multilingual system featuring smooth transitions, localStorage persistence, and instant DOM updates.

## Supported Languages
- **English** (en) - Default
- **Hindi** (hi) - हिंदी
- **Assamese** (as) - অসমীয়া
- **Manipuri** (mni) - মৈতৈলোন্
- **Bodo** (brx) - बड़ो
- **Khasi** (kha) - Ka Ktien Khasi
- **Mizo** (lus) - Mizo ṭawng
- **Kokborok** (trp) - Kokborok
- **Nagamese** (nag) - Nagamese
- **Bengali** (bn) - বাংলা
- **Tamil** (ta) - தமிழ்
- **Telugu** (te) - తెలుగు
- **Marathi** (mr) - मराठी
- **Malayalam** (ml) - മലയാളം
- **Urdu** (ur) - اردو

## File Structure
```
frontend/public/js/languages/
├── config.json          # Language configuration
├── en.json             # English translations
├── hi.json             # Hindi translations
├── as.json             # Assamese translations
├── bn.json             # Bengali translations
├── ta.json             # Tamil translations
├── te.json             # Telugu translations
├── ur.json             # Urdu translations
└── [other language files]

frontend/public/js/
├── language-manager.js      # Core language management system
└── language-integration.js  # Integration with existing code
```

## Features

### 🌐 Language Selector Dropdown
- Replaces simple toggle with comprehensive dropdown
- Shows native language names with English translations
- Flag emojis for visual identification
- Active language highlighting

### 🎨 Smooth Transitions
- Fade-out/fade-in animations during language changes
- Staggered element animations for smooth visual flow
- Loading indicators for language switching
- Ripple effects on selector interactions

### 💾 Persistence
- User language preference saved in localStorage
- Automatic browser language detection
- Persistent across page reloads and sessions

### ⚡ Instant Updates
- Real-time DOM updates using data-translate attributes
- Updates all sections, buttons, modals, and notifications
- No page refresh required
- Custom event system for dynamic content

## Implementation Details

### HTML Integration
Add `data-translate` attributes to all translatable elements:
```html
<h1 data-translate="hero.title">Travel Smarter.</h1>
<p data-translate="hero.subtitle">Experience the future...</p>
<button data-translate="hero.startJourney">Start Your Journey</button>
```

### JavaScript API
```javascript
// Access language manager
const langManager = window.languageManager;

// Get current language
const currentLang = langManager.getCurrentLanguage();

// Change language programmatically
langManager.changeLanguage('hi');

// Get translation
const translation = langManager.translate('hero.title');

// Listen for language changes
document.addEventListener('languageChanged', (event) => {
    const { language, translations } = event.detail;
    console.log('Language changed to:', language);
});
```

### Translation Structure
```json
{
  "nav": {
    "brand": "STTSE",
    "home": "Home",
    "guides": "Guides"
  },
  "hero": {
    "title": "Travel Smarter.",
    "subtitle": "Experience the future..."
  }
}
```

## Setup Instructions

### 1. Include Scripts
Add to your HTML before closing `</body>` tag:
```html
<script src="/js/language-manager.js"></script>
<script src="/js/language-integration.js"></script>
```

### 2. Add Translation Attributes
Update your HTML elements with `data-translate` attributes pointing to translation keys.

### 3. Create Language Files
Follow the existing JSON structure in `/js/languages/` directory.

### 4. Update Configuration
Modify `config.json` to add new languages or change settings.

## Keyboard Shortcuts
- **Ctrl+Shift+L**: Open language selector dropdown

## Browser Support
- Modern browsers with ES6+ support
- localStorage support required
- CSS transitions and animations

## RTL Language Support
- Automatic text direction detection
- RTL layout adjustments for Arabic/Urdu
- Proper dropdown positioning

## Performance
- Lazy loading of translation files
- Cached translations in memory
- Smooth 60fps animations
- Minimal DOM manipulation

## Troubleshooting

### Language not switching
1. Check browser console for errors
2. Verify translation file exists
3. Ensure data-translate attributes are correct

### Missing translations
1. Check JSON file structure
2. Verify translation keys match HTML attributes
3. Add fallback to English if key not found

### Styling issues
1. Check CSS for language-specific styles
2. Verify RTL support for Arabic/Urdu
3. Test responsive behavior

## Future Enhancements
- [ ] Voice-over support for accessibility
- [ ] Automatic translation API integration
- [ ] Language-specific number/date formatting
- [ ] Regional dialect support
- [ ] Translation management dashboard

## Contributing
To add a new language:
1. Create new JSON file in `/js/languages/`
2. Update `config.json` with language details
3. Test all UI elements
4. Submit pull request

---
**Built with ❤️ for safer travels across all languages**
