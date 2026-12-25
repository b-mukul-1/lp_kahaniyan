/**
 * RAAZ landing page configuration.
 *
 * checkoutEndpoint: URL that creates the ₹1 + ₹299/quarter UPI AutoPay mandate.
 * It receives POST { phone, upiApp, upiId, consent } and must answer
 * { redirectUrl }. While it is empty, checkout says payments are not live and
 * sends nothing.
 */
window.RAAZ_CONFIG = {
  checkoutEndpoint: ''
};
