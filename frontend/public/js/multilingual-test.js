// ========================================
// MULTILINGUAL TESTING SCRIPT
// Comprehensive test for all languages across all pages
// ========================================

class MultilingualTester {
    constructor() {
        this.testResults = [];
        this.supportedLanguages = [];
        this.currentTestLanguage = null;
        this.testPages = [
            '/',
            '/tourist',
            '/guide', 
            '/admin',
            '/login',
            '/register'
        ];
    }

    async runFullTest() {
        console.log('🧪 Starting Comprehensive Multilingual Test...');
        
        try {
            // Load language configuration
            await this.loadLanguageConfig();
            
            // Test each language
            for (const lang of this.supportedLanguages) {
                await this.testLanguage(lang);
            }
            
            // Generate test report
            this.generateTestReport();
            
        } catch (error) {
            console.error('❌ Test failed:', error);
        }
    }

    async loadLanguageConfig() {
        try {
            const response = await fetch('/js/languages/config.json');
            const config = await response.json();
            this.supportedLanguages = Object.keys(config.supportedLanguages);
            console.log(`📋 Found ${this.supportedLanguages.length} supported languages:`, this.supportedLanguages);
        } catch (error) {
            console.error('Failed to load language config:', error);
            this.supportedLanguages = ['en', 'hi', 'as', 'bn', 'ta', 'te', 'mr', 'ml', 'ur'];
        }
    }

    async testLanguage(langCode) {
        console.log(`🌐 Testing language: ${langCode}`);
        this.currentTestLanguage = langCode;
        
        const testResult = {
            language: langCode,
            timestamp: new Date().toISOString(),
            tests: []
        };

        try {
            // Test language loading
            await this.testLanguageLoading(langCode, testResult);
            
            // Test translation coverage
            await this.testTranslationCoverage(langCode, testResult);
            
            // Test UI elements
            await this.testUIElements(langCode, testResult);
            
            // Test dynamic content
            await this.testDynamicContent(langCode, testResult);
            
        } catch (error) {
            testResult.error = error.message;
            console.error(`❌ Language ${langCode} test failed:`, error);
        }

        this.testResults.push(testResult);
        console.log(`✅ Language ${langCode} test completed`);
    }

    async testLanguageLoading(langCode, testResult) {
        const test = {
            name: 'Language Loading',
            status: 'pending'
        };

        try {
            // Test if language file exists
            const response = await fetch(`/js/languages/${langCode}.json`);
            if (!response.ok) {
                throw new Error(`Language file not found: ${langCode}.json`);
            }

            const translations = await response.json();
            if (!translations || Object.keys(translations).length === 0) {
                throw new Error(`Empty or invalid translation file: ${langCode}.json`);
            }

            test.status = 'passed';
            test.details = `Loaded ${Object.keys(translations).length} translation keys`;
            
        } catch (error) {
            test.status = 'failed';
            test.error = error.message;
        }

        testResult.tests.push(test);
    }

    async testTranslationCoverage(langCode, testResult) {
        const test = {
            name: 'Translation Coverage',
            status: 'pending'
        };

        try {
            // Load English as reference
            const enResponse = await fetch('/js/languages/en.json');
            const enTranslations = await enResponse.json();
            
            // Load target language
            const langResponse = await fetch(`/js/languages/${langCode}.json`);
            const langTranslations = await langResponse.json();

            // Compare coverage
            const enKeys = this.getAllTranslationKeys(enTranslations);
            const langKeys = this.getAllTranslationKeys(langTranslations);
            
            const missingKeys = enKeys.filter(key => !langKeys.includes(key));
            const coverage = ((enKeys.length - missingKeys.length) / enKeys.length) * 100;

            test.status = coverage >= 80 ? 'passed' : 'warning';
            test.details = `${coverage.toFixed(1)}% coverage (${missingKeys.length} missing keys)`;
            test.missingKeys = missingKeys.slice(0, 10); // Show first 10 missing keys

        } catch (error) {
            test.status = 'failed';
            test.error = error.message;
        }

        testResult.tests.push(test);
    }

    async testUIElements(langCode, testResult) {
        const test = {
            name: 'UI Elements Translation',
            status: 'pending'
        };

        try {
            // Test if universal language switcher is available
            if (typeof window.universalLanguageSwitcher === 'undefined') {
                throw new Error('Universal Language Switcher not loaded');
            }

            // Test language switching
            await window.universalLanguageSwitcher.changeLanguage(langCode);
            
            // Check if translations are applied
            const translatedElements = document.querySelectorAll('[data-translate]');
            let translatedCount = 0;
            
            translatedElements.forEach(element => {
                const key = element.getAttribute('data-translate');
                const translation = window.universalLanguageSwitcher.getTranslation(key);
                if (translation && translation !== key) {
                    translatedCount++;
                }
            });

            const translationRate = (translatedCount / translatedElements.length) * 100;
            
            test.status = translationRate >= 70 ? 'passed' : 'warning';
            test.details = `${translationRate.toFixed(1)}% of elements translated (${translatedCount}/${translatedElements.length})`;

        } catch (error) {
            test.status = 'failed';
            test.error = error.message;
        }

        testResult.tests.push(test);
    }

    async testDynamicContent(langCode, testResult) {
        const test = {
            name: 'Dynamic Content Translation',
            status: 'pending'
        };

        try {
            // Test dynamic content translation
            const testElement = document.createElement('div');
            testElement.setAttribute('data-translate', 'nav.language');
            testElement.textContent = 'Language';
            document.body.appendChild(testElement);

            // Apply translations
            window.universalLanguageSwitcher.translateElement(testElement);
            
            const translatedText = testElement.textContent;
            const isTranslated = translatedText !== 'Language' && translatedText !== 'nav.language';
            
            // Clean up
            testElement.remove();

            test.status = isTranslated ? 'passed' : 'failed';
            test.details = isTranslated ? 'Dynamic content translated successfully' : 'Dynamic content not translated';

        } catch (error) {
            test.status = 'failed';
            test.error = error.message;
        }

        testResult.tests.push(test);
    }

    getAllTranslationKeys(obj, prefix = '') {
        let keys = [];
        for (const key in obj) {
            if (typeof obj[key] === 'object' && obj[key] !== null) {
                keys = keys.concat(this.getAllTranslationKeys(obj[key], prefix + key + '.'));
            } else {
                keys.push(prefix + key);
            }
        }
        return keys;
    }

    generateTestReport() {
        console.log('\n📊 MULTILINGUAL TEST REPORT');
        console.log('='.repeat(50));
        
        const totalTests = this.testResults.length;
        const passedTests = this.testResults.filter(result => 
            result.tests.every(test => test.status === 'passed')
        ).length;
        
        console.log(`\n📈 Overall Results: ${passedTests}/${totalTests} languages passed`);
        
        this.testResults.forEach(result => {
            console.log(`\n🌐 Language: ${result.language}`);
            console.log('-'.repeat(30));
            
            result.tests.forEach(test => {
                const status = test.status === 'passed' ? '✅' : 
                              test.status === 'warning' ? '⚠️' : '❌';
                console.log(`${status} ${test.name}: ${test.details || test.error}`);
                
                if (test.missingKeys && test.missingKeys.length > 0) {
                    console.log(`   Missing keys: ${test.missingKeys.join(', ')}`);
                }
            });
        });

        // Generate recommendations
        this.generateRecommendations();
    }

    generateRecommendations() {
        console.log('\n💡 RECOMMENDATIONS');
        console.log('='.repeat(50));
        
        const languagesWithIssues = this.testResults.filter(result => 
            result.tests.some(test => test.status !== 'passed')
        );

        if (languagesWithIssues.length === 0) {
            console.log('🎉 All languages are working perfectly!');
            return;
        }

        languagesWithIssues.forEach(result => {
            console.log(`\n🔧 Issues with ${result.language}:`);
            
            result.tests.forEach(test => {
                if (test.status !== 'passed') {
                    console.log(`   - ${test.name}: ${test.error || 'Needs attention'}`);
                }
            });
        });

        console.log('\n📝 General Recommendations:');
        console.log('1. Complete missing translations in language files');
        console.log('2. Ensure all pages include the universal language switcher');
        console.log('3. Test language switching on all pages');
        console.log('4. Verify RTL support for Arabic/Urdu');
    }
}

// ========================================
// AUTO-RUN TEST
// ========================================

// Run test when page loads (only in development)
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    document.addEventListener('DOMContentLoaded', () => {
        // Add test button to page
        const testButton = document.createElement('button');
        testButton.id = 'multilingualTestBtn';
        testButton.innerHTML = '🧪 Test All Languages';
        testButton.className = 'btn btn-warning btn-sm position-fixed';
        testButton.style.cssText = `
            bottom: 20px;
            right: 20px;
            z-index: 9999;
        `;
        
        testButton.addEventListener('click', async () => {
            const tester = new MultilingualTester();
            await tester.runFullTest();
        });
        
        document.body.appendChild(testButton);
    });
}

// Export for manual testing
window.MultilingualTester = MultilingualTester;