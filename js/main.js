/**
 * RAAZ landing page: audio preview, sticky CTA, checkout sheet, ad tracking.
 */
const CONFIG = window.RAAZ_CONFIG;
const STORY = window.RAAZ_STORY;
const paymentsLive = Boolean(CONFIG.checkoutEndpoint);
const $ = (id) => document.getElementById(id);

// ------------------------------------------------------------- ad tracking
// Sends page and button events only. Never the mobile number, and autoConfig is
// off so the Pixel does not read buttons or form fields by itself. The paid
// subscription must be reported by the backend once the gateway confirms it.
function loadPixel() {
  if (!CONFIG.metaPixelId) return;
  const fbq = window.fbq = window._fbq = function (...args) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  };
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);
  fbq('set', 'autoConfig', false, CONFIG.metaPixelId);
  fbq('init', CONFIG.metaPixelId);
  fbq('track', 'PageView');
}
const track = (event) => { if (window.fbq) window.fbq('track', event); };
const trackCustom = (event) => { if (window.fbq) window.fbq('trackCustom', event); };
loadPixel();

// ----------------------------------------------------------------- preview
const preview = $('previewBtn');
const previewLabel = $('previewLabel');
let audio = null;

preview.addEventListener('click', async () => {
  await window.RaazAgeGate.require();
  if (!audio) {
    audio = new Audio(STORY.preview);
    audio.addEventListener('timeupdate', () => {
      preview.style.setProperty('--played', audio.duration ? audio.currentTime / audio.duration : 0);
    });
    audio.addEventListener('play', () => setPreview(true, 'Chal raha hai'));
    audio.addEventListener('pause', () => { if (!audio.ended) setPreview(false, 'Aage sunein'); });
    audio.addEventListener('ended', () => {
      setPreview(false, 'Dobara sunein');
      trackCustom('PreviewCompleted');
    });
    trackCustom('PreviewPlayed');
  }
  if (audio.paused) audio.play().catch(() => { previewLabel.textContent = 'Audio nahi chala, dobara dabayein'; });
  else audio.pause();
});

function setPreview(playing, label) {
  preview.classList.toggle('playing', playing);
  previewLabel.textContent = label;
}

// --------------------------------------------------------------- sticky CTA
new IntersectionObserver(([entry]) => {
  $('stickyCta').classList.toggle('visible', !entry.isIntersecting);
}).observe($('heroCta'));

// ---------------------------------------------------------------- checkout
const sheet = $('checkout');
const form = $('checkoutForm');
const phone = $('phone');
const error = $('formError');
const upiButtons = form.querySelectorAll('[name=upiApp]');
const portalStory = `${CONFIG.portalUrl}#play/${STORY.id}`;

$('pendingNotice').hidden = paymentsLive;
$('resultLink').href = portalStory;

document.querySelectorAll('[data-subscribe]').forEach((btn) => btn.addEventListener('click', () => {
  if (audio) audio.pause();
  sheet.showModal();
  track('InitiateCheckout');
}));
$('closeCheckout').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });

phone.addEventListener('input', () => {
  // Autofill often adds +91 or a leading 0
  let digits = phone.value.replace(/\D/g, '');
  if (digits.length > 10) digits = digits.replace(/^(91|0)/, '');
  phone.value = digits.slice(0, 10);
  error.hidden = true;
  if (phone.value.length === 10) phone.blur(); // closes the keyboard, so the UPI apps are in view
});

/** Locks the app buttons while the payment page opens. */
function setBusy(button) {
  upiButtons.forEach((b) => {
    b.disabled = Boolean(button);
    b.classList.toggle('busy', b === button);
  });
}

function showError(message, field) {
  error.textContent = message;
  error.hidden = false;
  if (field) field.focus();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!/^[6-9]\d{9}$/.test(phone.value)) return showError('Sahi 10-digit mobile number daalein.', phone);

  if (!paymentsLive) {
    form.hidden = true;
    $('result').hidden = false;
    $('resultTitle').focus();
    return;
  }

  // Enter on the keyboard has no app: the first button is the default submitter
  const chosen = e.submitter || upiButtons[0];
  setBusy(chosen);
  try {
    const res = await fetch(CONFIG.checkoutEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: phone.value,
        upiApp: chosen.value,
        returnUrl: portalStory,
        story: STORY.id,
        source: adSource(),
        consent: { text: $('consentText').textContent.trim(), acceptedAt: new Date().toISOString() }
      })
    });
    if (!res.ok) throw new Error(`Checkout failed (${res.status})`);
    const { redirectUrl } = await res.json();
    if (!/^(https|upi):/.test(redirectUrl)) throw new Error('Bad redirectUrl');
    track('AddPaymentInfo');
    window.location.assign(redirectUrl);
  } catch (err) {
    console.error('[RAAZ] checkout', err);
    setBusy(null);
    showError('Payment page nahi khula. Aapse koi paisa nahi liya gaya, dobara try karein.');
  }
});

// Coming back from the payment app restores the page with the buttons locked
window.addEventListener('pageshow', (e) => {
  if (e.persisted) setBusy(null);
});

function adSource() {
  const params = new URLSearchParams(location.search);
  const source = {};
  ['utm_source', 'utm_campaign', 'utm_content', 'fbclid'].forEach((key) => {
    if (params.has(key)) source[key] = params.get(key).slice(0, 300);
  });
  return source;
}
