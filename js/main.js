/* =============================================================================
   Agri-Tech Bénin - Main JavaScript
   ============================================================================= */

'use strict';

// =============================================================================
// Configuration & Constants
// =============================================================================
const CONFIG = {
    RENDEMENT_BASE: 1200, // kg par hectare
    TAUX_EFFICACITE: 0.85, // 85% d'efficacité
    MIN_HECTARES: 0.1,
    MAX_HECTARES: 10000,
    ANIMATION_DURATION: 300
};

// =============================================================================
// Utility Functions
// =============================================================================

/**
 * Format number with thousands separator for FCFA
 * @param {number} num - Number to format
 * @returns {string} Formatted number
 */
function formatCurrency(num) {
    return num.toLocaleString('fr-FR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    });
}

/**
 * Validate input value
 * @param {number} value - Value to validate
 * @returns {boolean} True if valid
 */
function validateHectares(value) {
    const num = parseFloat(value);
    return !isNaN(num) && 
           num >= CONFIG.MIN_HECTARES && 
           num <= CONFIG.MAX_HECTARES && 
           isFinite(num);
}

/**
 * Calculate revenue based on hectares
 * Formula: Hectares * 1200 * 0.85 = Hectares * 1020
 * @param {number} hectares - Surface in hectares
 * @returns {number} Estimated revenue in FCFA
 */
function calculateRevenue(hectares) {
    return hectares * CONFIG.RENDEMENT_BASE * CONFIG.TAUX_EFFICACITE;
}

/**
 * Debounce function to limit rate of execution
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// =============================================================================
// Revenue Simulator
// =============================================================================
class RevenueSimulator {
    constructor() {
        this.hectaresInput = document.getElementById('hectares');
        this.calculateBtn = document.getElementById('calculateBtn');
        this.resultContainer = document.getElementById('result');
        this.resultValue = document.getElementById('resultValue');
        this.resultHectares = document.getElementById('resultHectares');
        
        this.init();
    }
    
    init() {
        if (!this.hectaresInput || !this.calculateBtn) {
            console.error('Simulator elements not found');
            return;
        }
        
        // Event listeners
        this.calculateBtn.addEventListener('click', () => this.calculate());
        this.hectaresInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.calculate();
            }
        });
        
        // Real-time validation feedback
        this.hectaresInput.addEventListener('input', debounce(() => {
            this.validateInput();
        }, 300));
    }
    
    validateInput() {
        const value = this.hectaresInput.value;
        
        if (value === '') {
            this.hectaresInput.style.borderColor = '';
            return false;
        }
        
        const isValid = validateHectares(value);
        this.hectaresInput.style.borderColor = isValid ? 
            'var(--color-primary)' : 
            '#ef4444';
        
        return isValid;
    }
    
    calculate() {
        const value = this.hectaresInput.value.trim();
        
        // Validation
        if (value === '') {
            this.showError('Veuillez entrer une surface en hectares');
            this.hectaresInput.focus();
            return;
        }
        
        const hectares = parseFloat(value);
        
        if (!validateHectares(hectares)) {
            this.showError(`Veuillez entrer une valeur entre ${CONFIG.MIN_HECTARES} et ${CONFIG.MAX_HECTARES} hectares`);
            this.hectaresInput.focus();
            return;
        }
        
        // Calculate revenue
        const revenue = calculateRevenue(hectares);
        
        // Display result with animation
        this.displayResult(hectares, revenue);
        
        // Scroll to result
        setTimeout(() => {
            this.resultContainer.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'nearest' 
            });
        }, 100);
    }
    
    displayResult(hectares, revenue) {
        // Update values
        this.resultHectares.textContent = `${hectares} ha`;
        
        // Animate number counting
        this.animateValue(this.resultValue, 0, revenue, 1000, 'FCFA');
        
        // Show result container
        this.resultContainer.style.display = 'block';
        
        // Add entrance animation
        this.resultContainer.style.animation = 'fadeIn 0.5s ease';
    }
    
    animateValue(element, start, end, duration, suffix = '') {
        const range = end - start;
        const increment = range / (duration / 16); // 60 FPS
        let current = start;
        
        const timer = setInterval(() => {
            current += increment;
            
            if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
                current = end;
                clearInterval(timer);
            }
            
            element.textContent = `${formatCurrency(Math.round(current))} ${suffix}`;
        }, 16);
    }
    
    showError(message) {
        // Create temporary error message
        const existingError = this.hectaresInput.parentElement.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            color: #ef4444;
            font-size: 0.875rem;
            margin-top: 0.5rem;
            animation: fadeIn 0.3s ease;
        `;
        
        this.hectaresInput.parentElement.appendChild(errorDiv);
        
        // Remove after 3 seconds
        setTimeout(() => {
            errorDiv.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => errorDiv.remove(), 300);
        }, 3000);
        
        // Add shake animation to input
        this.hectaresInput.style.animation = 'shake 0.5s ease';
        setTimeout(() => {
            this.hectaresInput.style.animation = '';
        }, 500);
    }
}

// =============================================================================
// Mobile Menu
// =============================================================================
class MobileMenu {
    constructor() {
        this.menuToggle = document.getElementById('menuToggle');
        this.navMenu = document.getElementById('navMenu');
        this.navLinks = document.querySelectorAll('.nav-link');
        
        this.init();
    }
    
    init() {
        if (!this.menuToggle || !this.navMenu) return;
        
        // Toggle menu
        this.menuToggle.addEventListener('click', () => {
            this.toggleMenu();
        });
        
        // Close menu when clicking on a link
        this.navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (this.navMenu.classList.contains('active')) {
                    this.toggleMenu();
                }
            });
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (this.navMenu.classList.contains('active') && 
                !this.navMenu.contains(e.target) && 
                !this.menuToggle.contains(e.target)) {
                this.toggleMenu();
            }
        });
    }
    
    toggleMenu() {
        this.menuToggle.classList.toggle('active');
        this.navMenu.classList.toggle('active');
        
        // Prevent body scroll when menu is open
        document.body.style.overflow = this.navMenu.classList.contains('active') ? 
            'hidden' : '';
    }
}

// =============================================================================
// Smooth Scroll
// =============================================================================
class SmoothScroll {
    constructor() {
        this.links = document.querySelectorAll('a[href^="#"]');
        this.init();
    }
    
    init() {
        this.links.forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                
                // Skip empty or just # links
                if (!href || href === '#') return;
                
                const target = document.querySelector(href);
                
                if (target) {
                    e.preventDefault();
                    
                    const headerOffset = 80;
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                    
                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
}

// =============================================================================
// Scroll Effects
// =============================================================================
class ScrollEffects {
    constructor() {
        this.header = document.querySelector('.header');
        this.scrollTopBtn = document.getElementById('scrollTopBtn');
        this.sections = document.querySelectorAll('section');
        
        this.init();
    }
    
    init() {
        // Scroll event listener with throttle
        let ticking = false;
        
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    this.handleScroll();
                    ticking = false;
                });
                ticking = true;
            }
        });
        
        // Scroll to top button
        if (this.scrollTopBtn) {
            this.scrollTopBtn.addEventListener('click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
        }
        
        // Intersection Observer for section animations
        this.observeSections();
    }
    
    handleScroll() {
        const scrollPosition = window.pageYOffset;
        
        // Header background on scroll
        if (this.header) {
            if (scrollPosition > 50) {
                this.header.classList.add('scrolled');
            } else {
                this.header.classList.remove('scrolled');
            }
        }
        
        // Show/hide scroll to top button
        if (this.scrollTopBtn) {
            if (scrollPosition > 300) {
                this.scrollTopBtn.classList.add('visible');
            } else {
                this.scrollTopBtn.classList.remove('visible');
            }
        }
    }
    
    observeSections() {
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animation = 'fadeInUp 0.8s ease';
                }
            });
        }, observerOptions);
        
        this.sections.forEach(section => {
            observer.observe(section);
        });
    }
}

// =============================================================================
// Newsletter Form
// =============================================================================
class NewsletterForm {
    constructor() {
        this.form = document.querySelector('.newsletter-form');
        this.init();
    }
    
    init() {
        if (!this.form) return;
        
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
    }
    
    handleSubmit() {
        const input = this.form.querySelector('.newsletter-input');
        const email = input.value.trim();
        
        if (this.validateEmail(email)) {
            // Show success message
            this.showMessage('Merci de votre inscription ! 🎉', 'success');
            input.value = '';
        } else {
            this.showMessage('Veuillez entrer une adresse email valide', 'error');
        }
    }
    
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    showMessage(message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            margin-top: 0.5rem;
            padding: 0.5rem;
            border-radius: 4px;
            font-size: 0.875rem;
            animation: fadeIn 0.3s ease;
            ${type === 'success' ? 
                'color: var(--color-primary); background: rgba(16, 185, 129, 0.1);' : 
                'color: #ef4444; background: rgba(239, 68, 68, 0.1);'
            }
        `;
        
        // Remove existing message
        const existingMessage = this.form.parentElement.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        messageDiv.className = 'message';
        this.form.parentElement.appendChild(messageDiv);
        
        // Remove after 3 seconds
        setTimeout(() => {
            messageDiv.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => messageDiv.remove(), 300);
        }, 3000);
    }
}

// =============================================================================
// Performance Monitoring
// =============================================================================
class PerformanceMonitor {
    constructor() {
        this.init();
    }
    
    init() {
        // Log page load performance
        window.addEventListener('load', () => {
            if (window.performance) {
                const perfData = window.performance.timing;
                const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
                
                if (pageLoadTime > 0) {
                    console.log(`Page loaded in ${pageLoadTime}ms`);
                }
            }
        });
    }
}

// =============================================================================
// Add CSS animations dynamically
// =============================================================================
function addAnimations() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-10px); }
            75% { transform: translateX(10px); }
        }
        
        @keyframes fadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

// =============================================================================
// Initialization
// =============================================================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all components
    new RevenueSimulator();
    new MobileMenu();
    new SmoothScroll();
    new ScrollEffects();
    new NewsletterForm();
    new PerformanceMonitor();
    
    // Add animations
    addAnimations();
    
    console.log('🌾 Agri-Tech Bénin - Application initialized successfully');
});

// =============================================================================
// Service Worker Registration (for PWA support - optional)
// =============================================================================
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable PWA
        // navigator.serviceWorker.register('/sw.js')
        //     .then(reg => console.log('Service Worker registered'))
        //     .catch(err => console.log('Service Worker registration failed'));
    });
}
