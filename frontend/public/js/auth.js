// Authentication JavaScript

// Initialize auth page
document.addEventListener('DOMContentLoaded', function () {
    initializeAuthForms();
    initializePasswordToggle();
    initializeDemoCredentials();
});

// Initialize authentication forms
function initializeAuthForms() {
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    const roleSelect = document.getElementById('role');
    const touristFields = document.getElementById('touristFields');
    const emailPasswordFields = document.getElementById('emailPasswordFields');

    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
        initializeRoleToggle();
    }

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (roleSelect) {
        roleSelect.addEventListener('change', () => {
            const role = roleSelect.value;
            const isTourist = role === 'tourist';
            touristFields.style.display = isTourist ? 'block' : 'none';
            emailPasswordFields.style.display = isTourist ? 'none' : 'block';
        });
    }
}

// Initialize role toggle for registration
function initializeRoleToggle() {
    const roleRadios = document.querySelectorAll('input[name="role"]');
    const emergencySection = document.getElementById('emergencyContactSection');

    roleRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'tourist') {
                emergencySection.style.display = 'block';
            } else {
                emergencySection.style.display = 'none';
            }
        });
    });
}

// Initialize password toggle functionality
function initializePasswordToggle() {
    window.togglePassword = function (fieldId) {
        const field = document.getElementById(fieldId);
        const button = field.parentElement.querySelector('button');
        const icon = button.querySelector('i');

        if (field.type === 'password') {
            field.type = 'text';
            icon.className = 'fas fa-eye-slash text-white-50';
        } else {
            field.type = 'password';
            icon.className = 'fas fa-eye text-white-50';
        }
    };
}

// OTP Generation function
window.getOTP = async function () {
    const touristIdHash = document.getElementById('touristIdHash').value;
    const otpStatus = document.getElementById('otpStatus');
    const getOtpBtn = document.getElementById('getOtpBtn');

    if (!touristIdHash) {
        showNotification('Please enter your Tourist ID first', 'warning');
        return;
    }

    try {
        getOtpBtn.disabled = true;
        getOtpBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>Generating...';
        otpStatus.innerHTML = '<small class="text-info">Generating OTP...</small>';

        const response = await fetch(`http://localhost:5000/api/v2/tourist/${encodeURIComponent(touristIdHash)}/otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            const otp = data.otp || data.data?.newOTP || data.data?.otp;
            document.getElementById('touristOtp').value = otp;
            otpStatus.innerHTML = `<small class="text-success">✅ OTP generated successfully! Valid for limited time.</small>`;
            showNotification('OTP generated successfully!', 'success');
        } else {
            throw new Error(data.error || data.message || 'Failed to generate OTP');
        }
    } catch (error) {
        console.error('OTP generation error:', error);
        otpStatus.innerHTML = `<small class="text-danger">❌ ${error.message}</small>`;
        showNotification(error.message || 'Failed to generate OTP', 'danger');
    } finally {
        getOtpBtn.disabled = false;
        getOtpBtn.innerHTML = '<i class="fas fa-key me-1"></i>Get OTP';
    }
};

// Initialize demo credentials
function initializeDemoCredentials() {
    window.fillDemoCredentials = function (role) {
        const emailField = document.getElementById('email');
        const passwordField = document.getElementById('password');

        const demoCredentials = {
            tourist: {
                email: 'tourist@demo.com',
                password: 'demo123',
                touristIdHash: '0x1234567890abcdef1234567890abcdef12345678'
            },
            guide: {
                email: 'guide@demo.com',
                password: 'demo123'
            },
            admin: {
                email: 'admin@demo.com',
                password: 'demo123'
            }
        };

        const creds = demoCredentials[role];
        if (creds && emailField && passwordField) {
            emailField.value = creds.email;
            passwordField.value = creds.password;

            // Fill tourist ID if it's a tourist
            if (role === 'tourist' && creds.touristIdHash) {
                const touristIdField = document.getElementById('touristIdHash');
                if (touristIdField) {
                    touristIdField.value = creds.touristIdHash;
                }
            }

            showNotification(`Demo credentials filled for ${role}`, 'info');
        }
    };
}

// Handle user registration
async function handleRegister(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = {
        email: formData.get('email') || document.getElementById('email').value,
        password: document.getElementById('password').value,
        confirmPassword: document.getElementById('confirmPassword').value,
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        phone: document.getElementById('phone').value,
        role: document.querySelector('input[name="role"]:checked').value
    };

    // Validation
    if (!validateRegistrationData(data)) {
        return;
    }

    // Add emergency contact for tourists
    if (data.role === 'tourist') {
        const emergencyName = document.getElementById('emergencyName').value;
        const emergencyPhone = document.getElementById('emergencyPhone').value;
        const emergencyRelation = document.getElementById('emergencyRelation').value;

        if (emergencyName && emergencyPhone) {
            data.emergencyContacts = [{
                name: emergencyName,
                phone: emergencyPhone,
                relationship: emergencyRelation
            }];
        }
    }

    const submitButton = e.target.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;

    try {
        // Show loading state
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Creating Account...';
        submitButton.disabled = true;

        // Registration for tourists is disabled; guide/admin may proceed via backend/admin UI
        throw new Error('Tourist self-registration is disabled. Please contact admin.');

        // Use returned digital ID
        const digitalId = result?.user?.digitalId || '';

        // Show success modal
        // no-op

        // Reset form
        e.target.reset();

        showNotification('Account created successfully!', 'success');

    } catch (error) {
        console.error('Registration error:', error);
        showNotification(error.message || 'Registration failed. Please try again.', 'danger');
    } finally {
        // Reset button
        submitButton.innerHTML = originalText;
        submitButton.disabled = false;
    }
}

// Handle user login
async function handleLogin(e) {
    e.preventDefault();

    const role = document.getElementById('role')?.value || 'tourist';
    const isTourist = role === 'tourist';
    const email = document.getElementById('email')?.value;
    const password = document.getElementById('password')?.value;
    const touristIdHash = document.getElementById('touristIdHash')?.value;
    const touristOtp = document.getElementById('touristOtp')?.value;

    if (isTourist) {
        if (!touristIdHash || !touristOtp) {
            showNotification('Enter Tourist ID Hash and OTP', 'warning');
            return;
        }
    } else {
        if (!email || !password) {
            showNotification('Please enter both email and password', 'warning');
            return;
        }
    }

    const submitButton = e.target.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;

    try {
        // Show loading state
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Signing In...';
        submitButton.disabled = true;

        // Call API
        let resp;
        if (isTourist) {
            resp = await fetch('/api/auth/v2-tourist-auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ touristIdHash, otp: touristOtp })
            });
        } else {
            resp = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
        }
        if (!resp.ok) {
            const err = await resp.json().catch(() => ({ error: 'Invalid email or password' }));
            throw new Error(err.error || 'Login failed');
        }
        const response = await resp.json();

        if (isTourist) {
            // V2 tourist login now returns smart-travel session data
            const token = response.token;
            localStorage.setItem('authToken', token);
            localStorage.setItem('userRole', response.user.role);
            localStorage.setItem('userId', response.user.id);
            localStorage.setItem('userEmail', response.user.email);
            localStorage.setItem('touristIdHash', response.user.digitalId || touristIdHash);
            localStorage.setItem('touristName', response.user.fullName || '');
            localStorage.setItem('isV2Tourist', 'true');
        } else {
            const token = response.token;
            localStorage.setItem('authToken', token);
            localStorage.setItem('userRole', response.user.role);
            localStorage.setItem('userId', response.user.id);
            localStorage.setItem('userEmail', response.user.email);
        }

        showNotification('Login successful! Redirecting...', 'success');

        // Redirect
        setTimeout(() => {
            if (isTourist) {
                window.location.href = '/tourist';
            } else {
                // Update navbar immediately if available
                if (typeof window.initAuthUI === 'function') {
                    window.initAuthUI();
                }
                switch (response.user.role) {
                    case 'admin':
                        window.location.href = '/admin';
                        break;
                    case 'guide':
                        window.location.href = '/guide';
                        break;
                    default:
                        window.location.href = '/tourist';
                }
            }
        }, 1200);

    } catch (error) {
        console.error('Login error:', error);
        showNotification(error.message || 'Login failed. Please check your credentials.', 'danger');
    } finally {
        // Reset button
        submitButton.innerHTML = originalText;
        submitButton.disabled = false;
    }
}

// Validate registration data
function validateRegistrationData(data) {
    if (!data.firstName.trim()) {
        showNotification('First name is required', 'warning');
        return false;
    }

    if (!data.lastName.trim()) {
        showNotification('Last name is required', 'warning');
        return false;
    }

    if (!validateEmail(data.email)) {
        showNotification('Please enter a valid email address', 'warning');
        return false;
    }

    if (!validatePhone(data.phone)) {
        showNotification('Please enter a valid phone number', 'warning');
        return false;
    }

    if (!validatePassword(data.password)) {
        showNotification('Password must be at least 6 characters long', 'warning');
        return false;
    }

    if (data.password !== data.confirmPassword) {
        showNotification('Passwords do not match', 'warning');
        return false;
    }

    return true;
}

// Simulate API call (replace with actual API calls)
async function simulateAPICall(url, data) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulate different responses based on URL
            if (url.includes('/register')) {
                if (data.email === 'existing@demo.com') {
                    reject(new Error('User already exists with this email'));
                } else {
                    resolve({
                        success: true,
                        user: {
                            id: 'demo-user-' + Date.now(),
                            email: data.email,
                            role: data.role,
                            digitalId: 'STTSE-' + Date.now()
                        }
                    });
                }
            } else if (url.includes('/login')) {
                // Demo credentials
                const validCredentials = [
                    { email: 'tourist@demo.com', password: 'demo123', role: 'tourist' },
                    { email: 'guide@demo.com', password: 'demo123', role: 'guide' },
                    { email: 'admin@demo.com', password: 'demo123', role: 'admin' }
                ];

                const validUser = validCredentials.find(
                    cred => cred.email === data.email && cred.password === data.password
                );

                if (validUser) {
                    resolve({
                        success: true,
                        user: {
                            id: 'demo-user-' + validUser.role,
                            email: validUser.email,
                            role: validUser.role,
                            digitalId: 'STTSE-' + validUser.role.toUpperCase()
                        }
                    });
                } else {
                    reject(new Error('Invalid email or password'));
                }
            }
        }, 1500); // Simulate network delay
    });
}

// Utility functions
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^\+?[\d\s\-\(\)]{10,}$/;
    return re.test(phone);
}

function validatePassword(password) {
    return password && password.length >= 6;
}

function showNotification(message, type, duration = 4000) {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = `
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    `;

    const iconMap = {
        success: 'check-circle',
        danger: 'exclamation-triangle',
        warning: 'exclamation-circle',
        info: 'info-circle'
    };

    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${iconMap[type]} me-2"></i>
            ${message}
        </div>
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, duration);
}