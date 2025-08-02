// Form validation and interaction script
class FormValidator {
    constructor(formId) {
        this.form = document.getElementById(formId);
        this.isSubmitting = false;
        this.init();
    }

    init() {
        this.addEventListeners();
        this.initCharacterCounter();
        this.setupCustomValidation();
    }

    addEventListeners() {
        // Form submission
        this.form.addEventListener('submit', this.handleSubmit.bind(this));
        
        // Real-time validation for all inputs
        const inputs = this.form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            // Validate on blur
            input.addEventListener('blur', () => this.validateField(input));
            
            // Clear errors on focus
            input.addEventListener('focus', () => this.clearFieldError(input));
            
            // Real-time validation for some fields
            if (input.type === 'email' || input.type === 'tel' || input.type === 'url') {
                input.addEventListener('input', () => {
                    // Debounce validation
                    clearTimeout(input.validationTimeout);
                    input.validationTimeout = setTimeout(() => {
                        if (input.value.length > 0) {
                            this.validateField(input);
                        }
                    }, 500);
                });
            }
        });

        // Form reset
        this.form.addEventListener('reset', this.handleReset.bind(this));
    }

    initCharacterCounter() {
        const messageTextarea = document.getElementById('message');
        const charCount = document.getElementById('char-count');
        
        if (messageTextarea && charCount) {
            messageTextarea.addEventListener('input', () => {
                const count = messageTextarea.value.length;
                charCount.textContent = count;
                
                // Change color based on character count
                if (count > 900) {
                    charCount.style.color = '#e74c3c';
                } else if (count > 800) {
                    charCount.style.color = '#f39c12';
                } else {
                    charCount.style.color = '#666';
                }
            });
        }
    }

    setupCustomValidation() {
        // Custom validation for name fields
        const nameFields = ['firstName', 'lastName'];
        nameFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('input', () => {
                    // Remove numbers and special characters
                    field.value = field.value.replace(/[^A-Za-z\s]/g, '');
                });
            }
        });

        // Phone number formatting
        const phoneField = document.getElementById('phone');
        if (phoneField) {
            phoneField.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 6) {
                    value = value.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
                } else if (value.length >= 3) {
                    value = value.replace(/(\d{3})(\d{1,3})/, '($1) $2');
                }
                e.target.value = value;
            });
        }
    }

    validateField(field) {
        const fieldName = field.name || field.id;
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Clear previous errors
        this.clearFieldError(field);

        // Required field validation
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = `${this.getFieldLabel(field)} is required.`;
        }

        // Type-specific validation
        if (value && isValid) {
            switch (field.type) {
                case 'email':
                    if (!this.isValidEmail(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid email address.';
                    }
                    break;

                case 'tel':
                    if (!this.isValidPhone(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid phone number.';
                    }
                    break;

                case 'url':
                    if (!this.isValidUrl(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid URL (e.g., https://example.com).';
                    }
                    break;

                case 'number':
                    const min = parseInt(field.getAttribute('min'));
                    const max = parseInt(field.getAttribute('max'));
                    const numValue = parseInt(value);
                    
                    if (isNaN(numValue)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid number.';
                    } else if (min && numValue < min) {
                        isValid = false;
                        errorMessage = `${this.getFieldLabel(field)} must be at least ${min}.`;
                    } else if (max && numValue > max) {
                        isValid = false;
                        errorMessage = `${this.getFieldLabel(field)} must be no more than ${max}.`;
                    }
                    break;

                case 'text':
                    // Custom validation for name fields
                    if (fieldName === 'firstName' || fieldName === 'lastName') {
                        if (!/^[A-Za-z\s]+$/.test(value)) {
                            isValid = false;
                            errorMessage = 'Please enter only letters and spaces.';
                        } else if (value.length < 2) {
                            isValid = false;
                            errorMessage = `${this.getFieldLabel(field)} must be at least 2 characters long.`;
                        }
                    }
                    break;
            }

            // Length validation
            const minLength = field.getAttribute('minlength');
            const maxLength = field.getAttribute('maxlength');
            
            if (minLength && value.length < parseInt(minLength)) {
                isValid = false;
                errorMessage = `${this.getFieldLabel(field)} must be at least ${minLength} characters long.`;
            }
            
            if (maxLength && value.length > parseInt(maxLength)) {
                isValid = false;
                errorMessage = `${this.getFieldLabel(field)} must be no more than ${maxLength} characters long.`;
            }
        }

        // Select validation
        if (field.tagName === 'SELECT' && field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = `Please select a ${this.getFieldLabel(field).toLowerCase()}.`;
        }

        // Checkbox validation (for terms)
        if (field.type === 'checkbox' && field.hasAttribute('required') && !field.checked) {
            isValid = false;
            errorMessage = 'You must agree to the terms and conditions.';
        }

        if (!isValid) {
            this.showFieldError(field, errorMessage);
            this.addShakeAnimation(field);
        } else {
            this.showFieldSuccess(field);
        }

        return isValid;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    isValidPhone(phone) {
        const phoneRegex = /^[\+]?[(]?[\d\s\-\(\)]{10,}$/;
        return phoneRegex.test(phone);
    }

    isValidUrl(url) {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    }

    getFieldLabel(field) {
        const label = this.form.querySelector(`label[for="${field.id}"]`);
        return label ? label.textContent.replace('*', '').trim() : field.name;
    }

    showFieldError(field, message) {
        const errorElement = document.getElementById(`${field.id}-error`);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
        }
        
        field.style.borderColor = '#e74c3c';
        field.classList.add('invalid');
        field.classList.remove('valid');
    }

    showFieldSuccess(field) {
        field.style.borderColor = '#27ae60';
        field.classList.add('valid');
        field.classList.remove('invalid');
    }

    clearFieldError(field) {
        const errorElement = document.getElementById(`${field.id}-error`);
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.classList.remove('show');
        }
        
        field.style.borderColor = '#e1e8ed';
        field.classList.remove('invalid', 'valid');
    }

    addShakeAnimation(field) {
        const formGroup = field.closest('.form-group');
        if (formGroup) {
            formGroup.classList.add('shake');
            setTimeout(() => {
                formGroup.classList.remove('shake');
            }, 500);
        }
    }

    validateForm() {
        const inputs = this.form.querySelectorAll('input[required], select[required], textarea[required]');
        let isFormValid = true;
        let firstInvalidField = null;

        inputs.forEach(input => {
            const isFieldValid = this.validateField(input);
            if (!isFieldValid && !firstInvalidField) {
                firstInvalidField = input;
            }
            isFormValid = isFormValid && isFieldValid;
        });

        // Scroll to first invalid field
        if (firstInvalidField) {
            firstInvalidField.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
            firstInvalidField.focus();
        }

        return isFormValid;
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        if (this.isSubmitting) return;

        const submitButton = this.form.querySelector('button[type="submit"]');
        
        // Validate entire form
        if (!this.validateForm()) {
            return;
        }

        // Show loading state
        this.isSubmitting = true;
        submitButton.disabled = true;
        submitButton.classList.add('loading');
        
        try {
            // Simulate form submission (replace with actual submission logic)
            await this.simulateFormSubmission();
            
            // Show success message
            this.showSuccessMessage();
            this.form.reset();
            
        } catch (error) {
            console.error('Form submission error:', error);
            alert('There was an error submitting the form. Please try again.');
        } finally {
            // Reset loading state
            this.isSubmitting = false;
            submitButton.disabled = false;
            submitButton.classList.remove('loading');
        }
    }

    async simulateFormSubmission() {
        // Simulate network delay
        return new Promise(resolve => {
            setTimeout(resolve, 2000);
        });
    }

    showSuccessMessage() {
        const form = this.form;
        const successMessage = document.getElementById('success-message');
        
        form.style.display = 'none';
        successMessage.style.display = 'block';
        
        // Reset form after 5 seconds
        setTimeout(() => {
            form.style.display = 'grid';
            successMessage.style.display = 'none';
            document.getElementById('char-count').textContent = '0';
        }, 5000);
    }

    handleReset() {
        // Clear all error messages and styles
        const inputs = this.form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            this.clearFieldError(input);
        });
        
        // Reset character counter
        const charCount = document.getElementById('char-count');
        if (charCount) {
            charCount.textContent = '0';
            charCount.style.color = '#666';
        }
    }
}

// Advanced form features
class FormEnhancements {
    constructor() {
        this.init();
    }

    init() {
        this.addPasswordToggle();
        this.addFormAutoSave();
        this.addKeyboardShortcuts();
    }

    addPasswordToggle() {
        // If you add password fields in the future
        const passwordFields = document.querySelectorAll('input[type="password"]');
        passwordFields.forEach(field => {
            const toggleButton = document.createElement('button');
            toggleButton.type = 'button';
            toggleButton.innerHTML = '👁️';
            toggleButton.style.cssText = `
                position: absolute;
                right: 10px;
                top: 50%;
                transform: translateY(-50%);
                border: none;
                background: none;
                cursor: pointer;
            `;
            
            field.parentNode.style.position = 'relative';
            field.parentNode.appendChild(toggleButton);
            
            toggleButton.addEventListener('click', () => {
                if (field.type === 'password') {
                    field.type = 'text';
                    toggleButton.innerHTML = '🙈';
                } else {
                    field.type = 'password';
                    toggleButton.innerHTML = '👁️';
                }
            });
        });
    }

    addFormAutoSave() {
        // Auto-save form data to localStorage
        const form = document.getElementById('contactForm');
        const inputs = form.querySelectorAll('input, select, textarea');
        
        // Load saved data
        inputs.forEach(input => {
            const savedValue = localStorage.getItem(`form_${input.id}`);
            if (savedValue && input.type !== 'checkbox') {
                input.value = savedValue;
            } else if (savedValue && input.type === 'checkbox') {
                input.checked = savedValue === 'true';
            }
        });

        // Save data on input
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                if (input.type === 'checkbox') {
                    localStorage.setItem(`form_${input.id}`, input.checked);
                } else {
                    localStorage.setItem(`form_${input.id}`, input.value);
                }
            });
        });

        // Clear saved data on successful submission
        form.addEventListener('submit', () => {
            inputs.forEach(input => {
                localStorage.removeItem(`form_${input.id}`);
            });
        });
    }

    addKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Enter to submit form
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                const form = document.getElementById('contactForm');
                const submitButton = form.querySelector('button[type="submit"]');
                if (submitButton) {
                    submitButton.click();
                }
            }
            
            // Escape to clear current field
            if (e.key === 'Escape' && e.target.tagName === 'INPUT') {
                e.target.value = '';
                e.target.dispatchEvent(new Event('input'));
            }
        });
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const validator = new FormValidator('contactForm');
    const enhancements = new FormEnhancements();
    
    // Add some helpful tooltips
    const helpText = {
        phone: 'Optional: Enter your phone number for faster contact',
        website: 'Optional: Your personal or business website',
        age: 'Required for age verification (minimum 13 years old)'
    };
    
    Object.keys(helpText).forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.title = helpText[fieldId];
        }
    });

    console.log('Form validation and enhancements initialized successfully!');
});