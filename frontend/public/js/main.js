// ========================================
// MODERN TRAVEL SAFETY - MAIN JAVASCRIPT
// Ultra-Advanced Interactions & Animations
// ========================================

class ModernTravelSafety {
    constructor() {
        this.particles = [];
        this.mousePosition = { x: 0, y: 0 };
        this.isAnimating = false;
        this.observers = new Map();

        this.init();
    }

    // ========================================
    // INITIALIZATION
    // ========================================

    init() {
        this.setupEventListeners();
        this.createParticleSystem();
        this.setupScrollAnimations();
        this.setupScrollProgress();
        this.setupThemeSystem();
        this.setupAdvancedInteractions();
        this.setupEmergencySystem();
        this.startAnimationLoop();
        this.setupCounterAnimations();
        this.injectDynamicStyles();
    }

    setupEventListeners() {
        // Mouse tracking for particles
        document.addEventListener('mousemove', (e) => {
            this.mousePosition.x = e.clientX;
            this.mousePosition.y = e.clientY;
        });

        // Scroll events
        window.addEventListener('scroll', () => {
            this.updateScrollProgress();
        });

        // Resize events
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Language toggle
        const langToggle = document.getElementById('langToggle');
        if (langToggle) {
            langToggle.addEventListener('click', () => {
                this.toggleLanguage();
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl+E for emergency
            if (e.ctrlKey && e.key === 'e') {
                e.preventDefault();
                this.triggerEmergency();
            }
        });
    }

    // ========================================
    // PARTICLE SYSTEM
    // ========================================

    createParticleSystem() {
        const particlesContainer = document.getElementById('particles');
        if (!particlesContainer) return;

        // Create 50 particles
        for (let i = 0; i < 50; i++) {
            const particle = this.createParticle();
            particlesContainer.appendChild(particle.element);
            this.particles.push(particle);
        }
    }

    createParticle() {
        const element = document.createElement('div');
        element.className = 'particle';

        const size = Math.random() * 4 + 2;
        const x = Math.random() * window.innerWidth;
        const y = Math.random() * window.innerHeight;
        const speedX = (Math.random() - 0.5) * 0.5;
        const speedY = (Math.random() - 0.5) * 0.5;

        element.style.cssText = `
            position: fixed;
            width: ${size}px;
            height: ${size}px;
            border-radius: 50%;
            pointer-events: none;
            z-index: 1;
            opacity: 0.6;
            background: linear-gradient(45deg, #4facfe, #00f2fe);
            left: ${x}px;
            top: ${y}px;
        `;

        return {
            element,
            x, y, speedX, speedY, size,
            baseSpeedX: speedX,
            baseSpeedY: speedY
        };
    }

    updateParticles() {
        this.particles.forEach(particle => {
            // Mouse interaction
            const dx = this.mousePosition.x - particle.x;
            const dy = this.mousePosition.y - particle.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 100) {
                const force = (100 - distance) / 100;
                particle.speedX += (dx / distance) * force * 0.01;
                particle.speedY += (dy / distance) * force * 0.01;
            }

            // Apply movement
            particle.x += particle.speedX;
            particle.y += particle.speedY;

            // Boundary collision
            if (particle.x < 0 || particle.x > window.innerWidth) {
                particle.speedX *= -0.8;
                particle.x = Math.max(0, Math.min(window.innerWidth, particle.x));
            }
            if (particle.y < 0 || particle.y > window.innerHeight) {
                particle.speedY *= -0.8;
                particle.y = Math.max(0, Math.min(window.innerHeight, particle.y));
            }

            // Friction
            particle.speedX *= 0.99;
            particle.speedY *= 0.99;

            // Reset to base speed if too slow
            if (Math.abs(particle.speedX) < 0.1) particle.speedX = particle.baseSpeedX;
            if (Math.abs(particle.speedY) < 0.1) particle.speedY = particle.baseSpeedY;

            // Update position
            particle.element.style.left = particle.x + 'px';
            particle.element.style.top = particle.y + 'px';
        });
    }

    // ========================================
    // SCROLL ANIMATIONS
    // ========================================

    setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate');
                }
            });
        }, observerOptions);

        // Observe all reveal elements
        document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
            observer.observe(el);
        });

        this.observers.set('scroll', observer);
    }

    setupScrollProgress() {
        const progressBar = document.getElementById('scrollProgress');
        if (!progressBar) return;

        this.updateScrollProgress();
    }

    updateScrollProgress() {
        const progressBar = document.getElementById('scrollProgress');
        if (!progressBar) return;

        const scrolled = window.pageYOffset;
        const maxHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrolled / maxHeight) * 100;

        progressBar.style.width = progress + '%';

        // Add glow effect based on progress
        const glowIntensity = Math.min(progress / 50, 1);
        progressBar.style.boxShadow = `0 0 ${10 + glowIntensity * 20}px rgba(79, 172, 254, ${0.3 + glowIntensity * 0.4})`;
    }

    // ========================================
    // ENHANCED THEME SYSTEM
    // ========================================

    setupThemeSystem() {
        const themeToggle = document.getElementById('themeToggle');
        const body = document.body;

        // Load saved theme or default to dark
        const savedTheme = localStorage.getItem('sttse-theme') || 'dark';
        this.setTheme(savedTheme);

        // Theme toggle event
        if (themeToggle) {
            themeToggle.addEventListener('click', (event) => {
                const currentTheme = body.classList.contains('light-theme') ? 'light' : 'dark';
                const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
                this.setTheme(newTheme);

                // Add ripple effect
                this.createRipple(themeToggle, event);
            });
        }

        // Keyboard shortcut for theme toggle (Ctrl+T)
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 't') {
                e.preventDefault();
                const currentTheme = body.classList.contains('light-theme') ? 'light' : 'dark';
                const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
                this.setTheme(newTheme);
            }
        });
    }

    setTheme(theme) {
        const body = document.body;
        const themeToggle = document.getElementById('themeToggle');
        const themeIcon = themeToggle?.querySelector('i');

        // Add transition class for smooth theme switching
        body.style.transition = 'all 0.3s ease';

        if (theme === 'light') {
            body.classList.add('light-theme');
            if (themeIcon) {
                themeIcon.className = 'fas fa-sun';
            }
            // Update meta theme color for mobile browsers
            this.updateMetaThemeColor('#f5f7fa');
        } else {
            body.classList.remove('light-theme');
            if (themeIcon) {
                themeIcon.className = 'fas fa-moon';
            }
            // Update meta theme color for mobile browsers
            this.updateMetaThemeColor('#0a0a0a');
        }

        // Save theme preference
        localStorage.setItem('sttse-theme', theme);

        // Remove transition after theme change
        setTimeout(() => {
            body.style.transition = '';
        }, 300);

        // Update particles for theme
        this.updateParticlesForTheme(theme);
    }

    updateMetaThemeColor(color) {
        let metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
            metaThemeColor.setAttribute('content', color);
        }
    }

    updateParticlesForTheme(theme) {
        const particles = document.querySelectorAll('.particle');
        particles.forEach((particle, index) => {
            if (theme === 'light') {
                // Light theme particle colors
                if (index % 3 === 0) {
                    particle.style.background = 'linear-gradient(45deg, #667eea, #764ba2)';
                    particle.style.opacity = '0.3';
                } else if (index % 3 === 1) {
                    particle.style.background = 'linear-gradient(45deg, #f093fb, #f5576c)';
                    particle.style.opacity = '0.35';
                } else {
                    particle.style.background = 'linear-gradient(45deg, #4facfe, #00f2fe)';
                    particle.style.opacity = '0.4';
                }
            } else {
                // Dark theme particle colors (original)
                if (index % 3 === 0) {
                    particle.style.background = 'linear-gradient(45deg, #4facfe, #00f2fe)';
                    particle.style.opacity = '0.6';
                } else if (index % 3 === 1) {
                    particle.style.background = 'linear-gradient(45deg, #ff6b6b, #ee5a24)';
                    particle.style.opacity = '0.4';
                } else {
                    particle.style.background = 'linear-gradient(45deg, #a8edea, #fed6e3)';
                    particle.style.opacity = '0.5';
                }
            }
        });
    }

    // ========================================
    // ADVANCED INTERACTIONS
    // ========================================

    setupAdvancedInteractions() {
        // Ripple effects on buttons and cards
        document.addEventListener('click', (e) => {
            const target = e.target.closest('.btn, .card, .feature-card');
            if (target) {
                this.createRipple(target, e);
            }
        });

        // 3D hover effects
        document.querySelectorAll('.hover-lift, .hover-scale').forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                this.add3DHover(e.target);
            });

            element.addEventListener('mouseleave', (e) => {
                this.remove3DHover(e.target);
            });
        });
    }

    createRipple(element, event) {
        const ripple = document.createElement('span');
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple-animation 0.6s linear;
            pointer-events: none;
            z-index: 1000;
        `;

        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    add3DHover(element) {
        element.style.transform = 'translateY(-5px) scale(1.02)';
        element.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.2)';
        element.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
    }

    remove3DHover(element) {
        element.style.transform = '';
        element.style.boxShadow = '';
    }

    // ========================================
    // EMERGENCY SYSTEM
    // ========================================

    setupEmergencySystem() {
        // SOS Demo button
        const sosDemo = document.getElementById('sosDemo');
        const emergencyFab = document.getElementById('emergencyFab');

        if (sosDemo) {
            sosDemo.addEventListener('click', () => {
                this.triggerEmergency();
            });
        }

        if (emergencyFab) {
            emergencyFab.addEventListener('click', () => {
                this.triggerEmergency();
            });
        }
    }

    triggerEmergency() {
        // Flash screen effect
        this.flashScreen();

        // Show SOS modal
        setTimeout(() => {
            this.showSOSModal();
        }, 500);

        // Simulate alert sending
        this.simulateEmergencyAlert();
    }

    flashScreen() {
        const flash = document.createElement('div');
        flash.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: #ff0000;
            z-index: 9999;
            opacity: 0;
            pointer-events: none;
            animation: emergency-flash 0.5s ease-out;
        `;

        document.body.appendChild(flash);

        setTimeout(() => {
            flash.remove();
        }, 500);
    }

    showSOSModal() {
        const modal = document.getElementById('sosModal');
        if (modal) {
            // Update time
            const timeElement = document.getElementById('sosTime') || document.getElementById('sosTimeText');
            if (timeElement) {
                timeElement.textContent = new Date().toLocaleTimeString();
            }

            // Show modal
            const bootstrapModal = new bootstrap.Modal(modal);
            bootstrapModal.show();
        }
    }

    simulateEmergencyAlert() {
        // Simulate sending alerts (in real app, this would make API calls)
        console.log('🚨 EMERGENCY ALERT SENT');
        console.log('📍 Location: 28.6129°N, 77.2295°E');
        console.log('⏰ Time:', new Date().toLocaleTimeString());
        console.log('🚔 Authorities notified');
        console.log('📞 Emergency contacts alerted');
    }

    // ========================================
    // COUNTER ANIMATIONS
    // ========================================

    setupCounterAnimations() {
        const counters = document.querySelectorAll('.stat-number');

        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(counter => {
            counterObserver.observe(counter);
        });

        this.observers.set('counter', counterObserver);
    }

    animateCounter(element) {
        const target = parseInt(element.textContent);
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;

        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            element.textContent = Math.floor(current);
        }, 16);
    }

    // ========================================
    // LANGUAGE TOGGLE
    // ========================================

    toggleLanguage() {
        const langToggle = document.getElementById('langToggle');
        if (!langToggle) return;

        const currentLang = langToggle.textContent.includes('EN') ? 'en' : 'hi';
        const newLang = currentLang === 'en' ? 'hi' : 'en';

        // Update button text
        langToggle.innerHTML = `<i class="fas fa-language me-1"></i>${newLang === 'en' ? 'EN/HI' : 'HI/EN'}`;

        // Store language preference
        localStorage.setItem('language', newLang);

        // In a real app, this would trigger translation
        console.log('Language switched to:', newLang);
    }

    // ========================================
    // DYNAMIC STYLES INJECTION
    // ========================================

    injectDynamicStyles() {
        const styles = `
            @keyframes ripple-animation {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
            
            @keyframes emergency-flash {
                0% { opacity: 0; }
                50% { opacity: 0.8; }
                100% { opacity: 0; }
            }
            
            .reveal, .reveal-left, .reveal-right {
                opacity: 0;
                transform: translateY(30px);
                transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
            }
            
            .reveal-left {
                transform: translateX(-30px) translateY(30px);
            }
            
            .reveal-right {
                transform: translateX(30px) translateY(30px);
            }
            
            .reveal.animate, .reveal-left.animate, .reveal-right.animate {
                opacity: 1;
                transform: translateX(0) translateY(0);
            }
            
            .hover-glow:hover {
                text-shadow: 0 0 10px currentColor;
                transition: text-shadow 0.3s ease;
            }
            
            .animate-pulse {
                animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
            }
            
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.7; }
            }
        `;

        const styleSheet = document.createElement('style');
        styleSheet.textContent = styles;
        document.head.appendChild(styleSheet);
    }

    // ========================================
    // ANIMATION LOOP
    // ========================================

    startAnimationLoop() {
        const animate = () => {
            this.updateParticles();
            requestAnimationFrame(animate);
        };
        animate();
    }

    // ========================================
    // UTILITY METHODS
    // ========================================

    handleResize() {
        // Recreate particles on resize
        const particlesContainer = document.getElementById('particles');
        if (particlesContainer) {
            particlesContainer.innerHTML = '';
            this.particles = [];
            this.createParticleSystem();
        }
    }

    // Cleanup method
    destroy() {
        this.observers.forEach(observer => observer.disconnect());
        this.observers.clear();
        this.particles = [];
    }
}

// ========================================
// INITIALIZATION
// ========================================

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.modernTravelSafety = new ModernTravelSafety();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.modernTravelSafety) {
        window.modernTravelSafety.destroy();
    }
});