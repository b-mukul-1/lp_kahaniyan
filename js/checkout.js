/**
 * RAAZ LATE NIGHT AUDIO - STREAMLINED CHECKOUT CONTROLLER
 * Handles instant modal open from any CTA, mobile number formatting/validation,
 * dynamic UPI app CTA labeling, explicit legal consent validation, and simulation notice.
 */

class CheckoutModalController {
  constructor() {
    this.modal = document.getElementById('checkoutModal');
    this.form = document.getElementById('mandateCheckoutForm');
    this.successView = document.getElementById('checkoutSuccessView');
    this.btnAuthorize = document.getElementById('btnAuthorizeMandate');
    this.storyTitleTarget = document.getElementById('checkoutStoryTarget');

    this.mobileInput = document.getElementById('checkoutMobileInput');
    this.phoneGroup = document.getElementById('checkoutPhoneGroup');
    this.phoneHint = document.getElementById('checkoutPhoneHint');
    this.customUpiInput = document.getElementById('customUpiIdInput');
    this.consentCheck = document.getElementById('mandateConsentCheckbox');
    this.consentBox = document.getElementById('mandateConsentBox');
    this.consentHint = document.getElementById('checkoutConsentHint');

    this.appNames = {
      phonepe: 'PhonePe',
      gpay: 'GPay',
      paytm: 'Paytm',
      cred: 'CRED',
      bhim: 'BHIM'
    };

    this.bindEvents();
  }

  bindEvents() {
    document.querySelectorAll('[data-open-checkout]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const title = btn.getAttribute('data-story-title');
        this.open(title);
      });
    });

    document.querySelectorAll('[data-close-checkout]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.close();
      });
    });

    if (this.modal) {
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) {
          this.close();
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal && this.modal.classList.contains('active')) {
        this.close();
      }
    });

    if (this.mobileInput) {
      this.mobileInput.addEventListener('input', (e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
        e.target.value = digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
        this.clearPhoneError();

        if (this.phoneGroup) {
          this.phoneGroup.classList.toggle('is-valid', digits.length === 10);
        }
      });
    }

    document.querySelectorAll('input[name="selected_upi_app"]').forEach(radio => {
      radio.addEventListener('change', () => {
        if (this.customUpiInput && this.customUpiInput.value.trim()) {
          this.customUpiInput.value = '';
        }
        this.updateSubmitLabel();
      });
    });

    if (this.customUpiInput) {
      this.customUpiInput.addEventListener('input', () => {
        this.updateSubmitLabel();
      });
    }

    if (this.consentCheck) {
      this.consentCheck.addEventListener('change', () => {
        this.clearConsentError();
      });
    }

    if (this.form) {
      this.form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleSubmit();
      });
    }
  }

  getCleanDigits() {
    return this.mobileInput ? this.mobileInput.value.replace(/\D/g, '') : '';
  }

  getSelectedPaymentLabel() {
    if (this.customUpiInput && this.customUpiInput.value.trim().includes('@')) {
      return 'UPI ID';
    }
    const checked = document.querySelector('input[name="selected_upi_app"]:checked');
    const val = checked ? checked.value : 'phonepe';
    return this.appNames[val] || 'UPI';
  }

  updateSubmitLabel() {
    if (!this.btnAuthorize || this.btnAuthorize.disabled) return;
    const label = this.getSelectedPaymentLabel();
    this.btnAuthorize.textContent = `Pay ₹1 via ${label} & Unlock →`;
  }

  showPhoneError(msg) {
    if (this.phoneHint) {
      this.phoneHint.textContent = msg;
      this.phoneHint.style.display = 'block';
    }
    if (this.phoneGroup) {
      this.phoneGroup.classList.remove('shake-error');
      void this.phoneGroup.offsetWidth;
      this.phoneGroup.classList.add('shake-error');
    }
    if (this.mobileInput) this.mobileInput.focus();
  }

  clearPhoneError() {
    if (this.phoneHint) this.phoneHint.style.display = 'none';
    if (this.phoneGroup) this.phoneGroup.classList.remove('shake-error');
  }

  showConsentError(msg) {
    if (this.consentHint) {
      this.consentHint.textContent = msg;
      this.consentHint.style.display = 'block';
    }
    if (this.consentBox) {
      this.consentBox.classList.remove('shake-error');
      void this.consentBox.offsetWidth;
      this.consentBox.classList.add('shake-error');
    }
  }

  clearConsentError() {
    if (this.consentHint) this.consentHint.style.display = 'none';
    if (this.consentBox) this.consentBox.classList.remove('shake-error');
  }

  open(storyTitle = null) {
    if (!this.modal) return;

    if (this.form) this.form.style.display = 'flex';
    if (this.successView) this.successView.style.display = 'none';
    if (this.btnAuthorize) {
      this.btnAuthorize.disabled = false;
      this.updateSubmitLabel();
    }

    this.clearPhoneError();
    this.clearConsentError();

    if (this.storyTitleTarget) {
      const displayTitle = storyTitle || 'Bhabhi Ne Aakhir Aisa Kya Kiya?';
      this.storyTitleTarget.textContent = `Includes: "${displayTitle}" + All 23+ VIP Stories`;
    }

    this.modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  close() {
    if (!this.modal) return;
    this.modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  handleSubmit() {
    const digits = this.getCleanDigits();
    if (digits.length !== 10) {
      this.showPhoneError('Kripya apna 10-digit mobile number enter karein');
      return;
    }

    if (this.consentCheck && !this.consentCheck.checked) {
      this.showConsentError('Aage badhne ke liye kripya 18+ aur ₹1 + ₹299/3 months terms tick karein');
      return;
    }

    const appLabel = this.getSelectedPaymentLabel();
    if (this.btnAuthorize) {
      this.btnAuthorize.disabled = true;
      this.btnAuthorize.innerHTML = `
        <svg style="animation: spin 0.8s linear infinite; width:18px; height:18px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <circle cx="12" cy="12" r="10" stroke-dasharray="32" stroke-linecap="round"></circle>
        </svg>
        Connecting to ${appLabel}...
      `;
    }

    setTimeout(() => {
      if (this.form) this.form.style.display = 'none';
      if (this.successView) {
        this.successView.style.display = 'flex';
        const simulatedAppText = document.getElementById('simulatedAppText');
        if (simulatedAppText) {
          simulatedAppText.textContent = appLabel;
        }
      }
    }, 1000);
  }
}

const spinStyle = document.createElement('style');
spinStyle.textContent = `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`;
document.head.appendChild(spinStyle);

document.addEventListener('DOMContentLoaded', () => {
  window.checkoutController = new CheckoutModalController();
});
