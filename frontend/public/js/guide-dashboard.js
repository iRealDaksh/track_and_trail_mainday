// Guide Dashboard JavaScript

let currentGuide = null;
let selectedGuideId = null;

// Translation helper function
function getTranslation(key, fallback = '') {
    if (typeof window.getTranslation === 'function') {
        return window.getTranslation(key, fallback);
    }
    return fallback;
}

// Sample guides data
const sampleGuides = [
    {
        id: '1',
        name: 'Raj Kumar Singh',
        specializations: ['historical', 'cultural', 'architecture'],
        languages: ['English', 'Hindi', 'Urdu'],
        location: 'New Delhi',
        experience: 8,
        rating: 4.8,
        reviews: 127,
        hourlyRate: 25,
        dailyRate: 180,
        availability: 'Available Today',
        verified: true,
        description: 'Expert guide specializing in Mughal architecture and Delhi history. Certified by Ministry of Tourism.',
        portfolio: ['Red Fort', 'Humayun\'s Tomb', 'Qutub Minar'],
        responseTime: '< 1 hour'
    },
    {
        id: '2',
        name: 'Priya Sharma',
        specializations: ['food', 'cultural', 'photography'],
        languages: ['English', 'Hindi', 'Punjabi'],
        location: 'Delhi',
        experience: 5,
        rating: 4.9,
        reviews: 89,
        hourlyRate: 30,
        dailyRate: 220,
        availability: 'Available Tomorrow',
        verified: true,
        description: 'Food enthusiast and cultural guide. Specializes in street food tours and traditional cooking experiences.',
        portfolio: ['Chandni Chowk Food Tour', 'Cooking Classes', 'Market Visits'],
        responseTime: '< 2 hours'
    },
    {
        id: '3',
        name: 'Ahmed Hassan',
        specializations: ['religious', 'historical', 'cultural'],
        languages: ['English', 'Hindi', 'Arabic'],
        location: 'Old Delhi',
        experience: 12,
        rating: 4.7,
        reviews: 203,
        hourlyRate: 28,
        dailyRate: 200,
        availability: 'Available Today',
        verified: true,
        description: 'Experienced guide with deep knowledge of Islamic architecture and Old Delhi heritage.',
        portfolio: ['Jama Masjid', 'Red Fort', 'Chandni Chowk Heritage Walk'],
        responseTime: '< 30 minutes'
    },
    {
        id: '4',
        name: 'Sunita Devi',
        specializations: ['nature', 'adventure', 'photography'],
        languages: ['English', 'Hindi'],
        location: 'South Delhi',
        experience: 6,
        rating: 4.6,
        reviews: 76,
        hourlyRate: 32,
        dailyRate: 250,
        availability: 'Available This Week',
        verified: true,
        description: 'Nature and adventure guide specializing in Delhi Ridge and Aravalli hills exploration.',
        portfolio: ['Delhi Ridge Trail', 'Bird Watching', 'Nature Photography'],
        responseTime: '< 3 hours'
    },
    {
        id: '5',
        name: 'Vikram Mehta',
        specializations: ['historical', 'architecture', 'photography'],
        languages: ['English', 'Hindi', 'German'],
        location: 'Central Delhi',
        experience: 10,
        rating: 4.8,
        reviews: 156,
        hourlyRate: 35,
        dailyRate: 280,
        availability: 'Available Today',
        verified: true,
        description: 'Professional photographer and history enthusiast. Offers unique photography tours of Delhi monuments.',
        portfolio: ['India Gate', 'Lotus Temple', 'Photography Workshops'],
        responseTime: '< 45 minutes'
    },
    {
        id: '6',
        name: 'Meera Gupta',
        specializations: ['cultural', 'food', 'religious'],
        languages: ['English', 'Hindi', 'Bengali'],
        location: 'East Delhi',
        experience: 7,
        rating: 4.7,
        reviews: 94,
        hourlyRate: 26,
        dailyRate: 190,
        availability: 'Available Tomorrow',
        verified: true,
        description: 'Cultural expert with focus on festivals, traditions, and temple architecture of Delhi.',
        portfolio: ['Temple Tours', 'Festival Celebrations', 'Cultural Workshops'],
        responseTime: '< 2 hours'
    }
];

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    loadGuides();
    initializeEventHandlers();
    initializeBookingModal();
    
    // Trigger language update if language manager is available
    if (typeof window.updateLanguage === 'function') {
        window.updateLanguage();
    }
});

// Load and display guides
function loadGuides(filters = {}) {
    const loadingState = document.getElementById('loadingState');
    const noResultsState = document.getElementById('noResultsState');
    const guidesGrid = document.getElementById('guidesGrid');
    
    // Check if there are already guide cards (hardcoded ones)
    const existingCards = guidesGrid.querySelectorAll('.guide-card');
    if (existingCards.length > 0) {
        // Hide loading state and show existing cards
        loadingState.style.display = 'none';
        noResultsState.classList.add('d-none');
        return;
    }
    
    // Show loading
    loadingState.style.display = 'block';
    noResultsState.classList.add('d-none');
    
    // Filter guides based on criteria
    let filteredGuides = sampleGuides;
    
    if (filters.location) {
        filteredGuides = filteredGuides.filter(guide => 
            guide.location.toLowerCase().includes(filters.location.toLowerCase())
        );
    }
    
    if (filters.specialization) {
        filteredGuides = filteredGuides.filter(guide => 
            guide.specializations.includes(filters.specialization)
        );
    }
    
    if (filters.maxPrice) {
        filteredGuides = filteredGuides.filter(guide => 
            guide.hourlyRate <= parseFloat(filters.maxPrice)
        );
    }
    
    if (filters.language) {
        filteredGuides = filteredGuides.filter(guide => 
            guide.languages.some(lang => 
                lang.toLowerCase().includes(filters.language.toLowerCase())
            )
        );
    }
    
    // Simulate loading delay
    setTimeout(() => {
        loadingState.style.display = 'none';
        
        console.log('Filtered guides:', filteredGuides.length); // Debug log
        
        if (filteredGuides.length === 0) {
            noResultsState.classList.remove('d-none');
        } else {
            renderGuides(filteredGuides);
        }
    }, 500); // Reduced timeout
}

// Render guides grid
function renderGuides(guides) {
    console.log('Rendering guides:', guides.length); // Debug log
    const guidesGrid = document.getElementById('guidesGrid');
    
    if (!guidesGrid) {
        console.error('guidesGrid element not found!');
        return;
    }
    
    guidesGrid.innerHTML = '';
    
    guides.forEach(guide => {
        const guideCard = createGuideCard(guide);
        guidesGrid.appendChild(guideCard);
    });
    
    // Trigger language update for dynamically created content
    if (typeof window.updateLanguage === 'function') {
        window.updateLanguage();
    }
}

// Create guide card element
function createGuideCard(guide) {
    const col = document.createElement('div');
    col.className = 'col-lg-4 col-md-6 mb-4';
    
    const specializations = guide.specializations.slice(0, 3).map(spec => 
        `<span class="badge bg-primary me-1">${getTranslation(`guides.specializations.${spec}`, spec)}</span>`
    ).join('');
    
    const languages = guide.languages.slice(0, 2).join(', ') + 
        (guide.languages.length > 2 ? ` +${guide.languages.length - 2}` : '');
    
    const stars = '★'.repeat(Math.floor(guide.rating)) + 
        (guide.rating % 1 > 0 ? '☆' : '');
    
    // Get translated availability text
    const availabilityKey = guide.availability.includes('Today') ? 'availableToday' : 
                           guide.availability.includes('Tomorrow') ? 'availableTomorrow' : 'availableThisWeek';
    const availabilityText = getTranslation(`guides.availability.${availabilityKey}`, guide.availability);
    
    // Get translated response time
    const responseKey = guide.responseTime.includes('< 1 hour') ? 'underOneHour' :
                       guide.responseTime.includes('< 2 hours') ? 'underTwoHours' :
                       guide.responseTime.includes('< 30 minutes') ? 'underThirtyMinutes' :
                       guide.responseTime.includes('< 3 hours') ? 'underThreeHours' :
                       guide.responseTime.includes('< 45 minutes') ? 'underFortyFiveMinutes' : 'underOneHour';
    const responseText = getTranslation(`guides.responses.${responseKey}`, guide.responseTime);
    
    col.innerHTML = `
        <div class="card bg-dark border-secondary guide-card h-100">
            <div class="card-body p-4">
                <div class="d-flex align-items-start mb-3">
                    <div class="guide-avatar me-3">
                        ${guide.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div class="flex-grow-1">
                        <div class="d-flex align-items-center mb-1">
                            <h6 class="text-white mb-0 me-2">${guide.name}</h6>
                            ${guide.verified ? `<i class="fas fa-check-circle text-success" title="${getTranslation('guides.verifiedGuide', 'Verified Guide')}"></i>` : ''}
                        </div>
                        <div class="text-light small mb-1">
                            <i class="fas fa-map-marker-alt me-1"></i>
                            ${guide.location}
                        </div>
                        <div class="rating-stars">
                            ${stars} <span class="text-light small">(${guide.reviews})</span>
                        </div>
                    </div>
                    <div class="text-end">
                        <div class="text-info fw-bold">$${guide.hourlyRate}/hr</div>
                        <div class="text-muted small">$${guide.dailyRate}/day</div>
                    </div>
                </div>
                
                <div class="mb-3">
                    <div class="text-light small mb-2" data-translate="guides.specializations">Specializations:</div>
                    ${specializations}
                </div>
                
                <div class="mb-3">
                    <div class="text-light small">
                        <i class="fas fa-language me-2"></i>
                        ${languages}
                    </div>
                    <div class="text-light small">
                        <i class="fas fa-calendar me-2"></i>
                        ${guide.experience} ${getTranslation('guides.yearsExp', 'years experience')}
                    </div>
                    <div class="text-light small">
                        <i class="fas fa-clock me-2"></i>
                        ${getTranslation('common.responds', 'Responds')} ${responseText}
                    </div>
                </div>
                
                <div class="mb-3">
                    <span class="badge ${guide.availability.includes('Today') ? 'bg-success' : 'bg-warning'} me-2">
                        ${availabilityText}
                    </span>
                </div>
                
                <div class="d-grid gap-2">
                    <button class="btn btn-teal" onclick="viewGuideProfile('${guide.id}')">
                        <i class="fas fa-user me-2"></i>
                        <span data-translate="guides.viewProfile">View Profile</span>
                    </button>
                    <button class="btn btn-outline-teal" onclick="quickBook('${guide.id}')">
                        <i class="fas fa-calendar-plus me-2"></i>
                        <span data-translate="guides.quickBook">Quick Book</span>
                    </button>
                </div>
            </div>
        </div>
    `;
    
    return col;
}

// Search guides with filters
function searchGuides() {
    const filters = {
        location: document.getElementById('locationFilter').value,
        specialization: document.getElementById('specializationFilter').value,
        maxPrice: document.getElementById('priceFilter').value,
        language: document.getElementById('languageFilter').value
    };
    
    loadGuides(filters);
}

// View guide profile
function viewGuideProfile(guideId) {
    const guide = sampleGuides.find(g => g.id === guideId);
    if (!guide) return;
    
    const modalTitle = document.getElementById('guideModalTitle');
    const modalBody = document.getElementById('guideModalBody');
    
    modalTitle.textContent = guide.name;
    
    const specializations = guide.specializations.map(spec => 
        `<span class="badge bg-teal me-1">${spec}</span>`
    ).join('');
    
    const portfolio = guide.portfolio.map(item => 
        `<li class="text-white-75">${item}</li>`
    ).join('');
    
    const stars = '★'.repeat(Math.floor(guide.rating)) + 
        (guide.rating % 1 > 0 ? '☆' : '');
    
    modalBody.innerHTML = `
        <div class="row">
            <div class="col-md-4">
                <div class="text-center mb-4">
                    <div class="guide-avatar mx-auto mb-3" style="width: 80px; height: 80px; font-size: 2rem;">
                        ${guide.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <h5 class="text-white">${guide.name}</h5>
                    <div class="text-teal mb-2">${guide.location}</div>
                    <div class="rating-stars mb-2">
                        ${stars} <span class="text-white-75">(${guide.reviews} ${getTranslation('guides.reviews', 'reviews')})</span>
                    </div>
                    <div class="text-success">
                        <i class="fas fa-check-circle me-1"></i>
                        ${getTranslation('guides.verifiedGuide', 'Verified Guide')}
                    </div>
                </div>
                
                <div class="card bg-dark border-secondary mb-3">
                    <div class="card-body text-center">
                        <h6 class="text-white mb-2" data-translate="guides.pricing">Pricing</h6>
                        <div class="text-teal h5 mb-1">$${guide.hourlyRate}/hour</div>
                        <div class="text-white-75">$${guide.dailyRate}/day</div>
                    </div>
                </div>
            </div>
            
            <div class="col-md-8">
                <div class="mb-4">
                    <h6 class="text-white mb-2" data-translate="guides.about">About</h6>
                    <p class="text-white-75">${guide.description}</p>
                </div>
                
                <div class="mb-4">
                    <h6 class="text-white mb-2" data-translate="guides.specializations">Specializations</h6>
                    ${specializations}
                </div>
                
                <div class="mb-4">
                    <h6 class="text-white mb-2" data-translate="guides.languages">Languages</h6>
                    <div class="text-white-75">
                        ${guide.languages.join(', ')}
                    </div>
                </div>
                
                <div class="mb-4">
                    <h6 class="text-white mb-2" data-translate="guides.experienceHighlights">Experience Highlights</h6>
                    <ul class="mb-0">
                        ${portfolio}
                    </ul>
                </div>
                
                <div class="mb-4">
                    <h6 class="text-white mb-2" data-translate="guides.quickStats">Quick Stats</h6>
                    <div class="row g-3">
                        <div class="col-4">
                            <div class="card bg-success text-white text-center p-2">
                                <div class="fw-bold">${guide.experience}</div>
                                <div class="small" data-translate="guides.yearsExp">Years Exp.</div>
                            </div>
                        </div>
                        <div class="col-4">
                            <div class="card bg-info text-white text-center p-2">
                                <div class="fw-bold">${guide.reviews}</div>
                                <div class="small" data-translate="guides.reviews">Reviews</div>
                            </div>
                        </div>
                        <div class="col-4">
                            <div class="card bg-warning text-dark text-center p-2">
                                <div class="fw-bold">${guide.responseTime}</div>
                                <div class="small" data-translate="guides.response">Response</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="d-grid gap-2 d-md-flex">
                    <button class="btn btn-teal flex-md-fill" onclick="bookGuide('${guide.id}')">
                        <i class="fas fa-calendar-check me-2"></i>
                        <span data-translate="guides.bookThisGuide">Book This Guide</span>
                    </button>
                    <button class="btn btn-outline-light flex-md-fill" onclick="contactGuide('${guide.id}')">
                        <i class="fas fa-phone me-2"></i>
                        <span data-translate="guides.contact">Contact</span>
                    </button>
                </div>
            </div>
        </div>
    `;
    
    const modal = new bootstrap.Modal(document.getElementById('guideModal'));
    modal.show();
    
    // Trigger language update for modal content
    if (typeof window.updateLanguage === 'function') {
        window.updateLanguage();
    }
}

// Quick book guide
function quickBook(guideId) {
    selectedGuideId = guideId;
    const guide = sampleGuides.find(g => g.id === guideId);
    
    if (guide) {
        // Pre-fill some booking details
        document.getElementById('bookingDate').value = getTomorrowDate();
        updateBookingCost();
        
        const modal = new bootstrap.Modal(document.getElementById('bookingModal'));
        modal.show();
    }
}

// Book guide (full booking)
function bookGuide(guideId) {
    selectedGuideId = guideId;
    
    // Close profile modal if open
    const profileModal = bootstrap.Modal.getInstance(document.getElementById('guideModal'));
    if (profileModal) {
        profileModal.hide();
    }
    
    // Open booking modal
    setTimeout(() => {
        document.getElementById('bookingDate').value = getTomorrowDate();
        updateBookingCost();
        
        const modal = new bootstrap.Modal(document.getElementById('bookingModal'));
        modal.show();
    }, 300);
}

// Contact guide
function contactGuide(guideId) {
    const guide = sampleGuides.find(g => g.id === guideId);
    const contactingText = getTranslation('guides.contactingGuide', `Contacting ${guide.name}... (Demo)`).replace('{guideName}', guide.name);
    showNotification(contactingText, 'info');
    
    // Simulate contact initiation
    setTimeout(() => {
        const messageSentText = getTranslation('guides.messageSent', `Message sent to ${guide.name}!`).replace('{guideName}', guide.name);
        showNotification(messageSentText, 'success');
    }, 1500);
}

// Initialize event handlers
function initializeEventHandlers() {
    // Search button
    const searchBtn = document.querySelector('button[onclick="searchGuides()"]');
    if (searchBtn) {
        searchBtn.addEventListener('click', searchGuides);
    }
    
    // Filter inputs with enter key
    ['locationFilter', 'priceFilter', 'languageFilter'].forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    searchGuides();
                }
            });
        }
    });
}

// Initialize booking modal
function initializeBookingModal() {
    const durationSelect = document.getElementById('bookingDuration');
    const customField = document.getElementById('customDurationField');
    const customInput = document.getElementById('customDuration');
    
    if (durationSelect) {
        durationSelect.addEventListener('change', (e) => {
            if (e.target.value === 'custom') {
                customField.classList.remove('d-none');
                customInput.required = true;
            } else {
                customField.classList.add('d-none');
                customInput.required = false;
            }
            updateBookingCost();
        });
    }
    
    if (customInput) {
        customInput.addEventListener('input', updateBookingCost);
    }
}

// Update booking cost
function updateBookingCost() {
    if (!selectedGuideId) return;
    
    const guide = sampleGuides.find(g => g.id === selectedGuideId);
    if (!guide) return;
    
    const duration = document.getElementById('bookingDuration').value;
    const customDuration = document.getElementById('customDuration').value;
    const costElement = document.getElementById('estimatedCost');
    
    let hours = 0;
    let cost = 0;
    
    switch (duration) {
        case '2':
            hours = 2;
            cost = guide.hourlyRate * 2;
            break;
        case '4':
            hours = 4;
            cost = guide.hourlyRate * 4;
            break;
        case '8':
            hours = 8;
            cost = guide.dailyRate;
            break;
        case 'custom':
            hours = parseInt(customDuration) || 0;
            if (hours >= 8) {
                cost = guide.dailyRate;
            } else {
                cost = guide.hourlyRate * hours;
            }
            break;
        default:
            cost = 0;
    }
    
    if (costElement) {
        costElement.textContent = cost > 0 ? `$${cost}` : '$0';
    }
}

// Submit booking
function submitBooking() {
    if (!selectedGuideId) {
        showNotification(getTranslation('guides.noGuideSelected', 'No guide selected'), 'error');
        return;
    }
    
    const guide = sampleGuides.find(g => g.id === selectedGuideId);
    const date = document.getElementById('bookingDate').value;
    const duration = document.getElementById('bookingDuration').value;
    const message = document.getElementById('bookingMessage').value;
    
    if (!date || !duration) {
        showNotification(getTranslation('guides.fillRequiredFields', 'Please fill in all required fields'), 'warning');
        return;
    }
    
    // Simulate booking submission
    const bookingData = {
        guideId: selectedGuideId,
        guideName: guide.name,
        date: date,
        duration: duration,
        message: message,
        timestamp: new Date()
    };
    
    console.log('Booking submitted:', bookingData);
    
    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('bookingModal'));
    modal.hide();
    
    // Show success message
    const successText = getTranslation('guides.bookingRequestSent', `Booking request sent to ${guide.name}! You'll receive a confirmation soon.`).replace('{guideName}', guide.name);
    showNotification(successText, 'success', 5000);
    
    // Clear form
    document.getElementById('bookingForm').reset();
    selectedGuideId = null;
}

// Utility functions
function getTomorrowDate() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
}

function showNotification(message, type, duration = 3000) {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = `
        top: 80px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    `;
    
    const iconMap = {
        success: 'check-circle',
        error: 'exclamation-triangle',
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

// Global functions for onclick handlers
window.searchGuides = searchGuides;
window.viewGuideProfile = viewGuideProfile;
window.quickBook = quickBook;
window.bookGuide = bookGuide;
window.contactGuide = contactGuide;
window.submitBooking = submitBooking;