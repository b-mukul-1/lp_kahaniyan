/**
 * RAAZ LATE NIGHT AUDIO - STREAMLINED CHECKOUT CONTROLLER
 * Handles instant modal open from any CTA, mobile number formatting/validation,
 * dynamic UPI app CTA labeling, consent validation, and the handoff to the payment backend
 * (configured in js/config.js).
 */

class CheckoutModalController {
  constructor() {
    this.modal = document.getElementById('checkoutModal');
    this.form = document.getElementById('mandateCheckoutForm');
    this.successView = document.getElementById('checkoutResultView');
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

    this.paymentsLive = Boolean(window.RAAZ_CONFIG.checkoutEndpoint);
    document.getElementById('paymentsPendingNotice').hidden = this.paymentsLive;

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
    this.btnAuthorize.textContent = this.paymentsLive
      ? `Pay ₹1 via ${label}`
      : 'Aage badhein';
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
    document.getElementById('paymentsPendingNotice').hidden = this.paymentsLive;
    if (this.btnAuthorize) {
      this.btnAuthorize.disabled = false;
      this.updateSubmitLabel();
    }

    this.clearPhoneError();
    this.clearConsentError();

    if (this.storyTitleTarget) {
      const displayTitle = storyTitle || 'Bhabhi Ne Aakhir Aisa Kya Kiya?';
      this.storyTitleTarget.textContent = `Includes: "${displayTitle}" + all 23 stories`;
    }

    this.lastFocus = document.activeElement;
    this.modal.classList.add('active');
    this.modal.querySelector('[data-close-checkout]').focus({ preventScroll: true });
    document.body.style.overflow = 'hidden';
  }

  close() {
    if (!this.modal) return;
    this.modal.classList.remove('active');
    document.body.style.overflow = '';
    if (this.lastFocus) this.lastFocus.focus({ preventScroll: true });
  }

  handleSubmit() {
    const digits = this.getCleanDigits();
    if (!/^[6-9]\d{9}$/.test(digits)) {
      this.showPhoneError('Kripya sahi 10-digit mobile number enter karein');
      return;
    }

    if (this.consentCheck && !this.consentCheck.checked) {
      this.showConsentError('Aage badhne ke liye kripya 18+ aur ₹1 + ₹299/3 months terms tick karein');
      return;
    }

    const vpa = this.customUpiInput.value.trim();
    if (vpa && !/^[\w.-]{2,}@[a-zA-Z][\w.-]+$/.test(vpa)) {
      this.showConsentError('UPI ID sahi nahi hai. Example: yourname@okaxis');
      this.customUpiInput.focus();
      return;
    }

    if (!this.paymentsLive) {
      this.showResult(
        'Payments jald shuru honge',
        'Aapse koi paisa nahi liya gaya aur aapka number save nahi hua. Tab tak har kahani ka Episode 1 portal par free hai.'
      );
      return;
    }

    this.startPayment({
      phone: digits,
      upiApp: document.querySelector('input[name="selected_upi_app"]:checked').value,
      upiId: vpa || null,
      consent: { age18: true, renewal: '₹1 for 24 hours, then ₹299 every 3 months by UPI AutoPay', acceptedAt: new Date().toISOString() }
    });
  }

  /** The backend creates the mandate and returns the gateway page to open. */
  async startPayment(order) {
    this.btnAuthorize.disabled = true;
    this.btnAuthorize.textContent = 'Payment page khul raha hai...';
    try {
      const res = await fetch(window.RAAZ_CONFIG.checkoutEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
      if (!res.ok) throw new Error(`Checkout failed (${res.status})`);
      const { redirectUrl } = await res.json();
      if (!/^(https|upi):/.test(redirectUrl)) throw new Error('Bad redirectUrl');
      window.location.assign(redirectUrl);
    } catch (err) {
      console.error('[RAAZ] checkout', err);
      this.btnAuthorize.disabled = false;
      this.updateSubmitLabel();
      this.showConsentError('Payment page nahi khula. Aapse koi paisa nahi liya gaya, dobara try karein.');
    }
  }

  showResult(title, text) {
    this.form.style.display = 'none';
    document.getElementById('paymentsPendingNotice').hidden = true;
    this.successView.style.display = 'flex';
    document.getElementById('checkoutResultTitle').textContent = title;
    document.getElementById('checkoutResultText').textContent = text;
    document.getElementById('checkoutResultTitle').focus();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.checkoutController = new CheckoutModalController();
});
