/**
 * RAAZ landing page configuration.
 */
window.RAAZ_CONFIG = {
  // URL that creates the ₹1 + ₹299/quarter UPI AutoPay mandate. Receives
  // POST { phone, upiApp, returnUrl, story, source, consent } and must answer
  // { redirectUrl }. After payment the gateway must send the user to returnUrl.
  // While empty, checkout says payments are not live and sends nothing.
  checkoutEndpoint: '',

  // Meta Pixel ID. While empty, nothing is loaded from Meta.
  metaPixelId: '',

  portalUrl: 'https://raazplay.online/'
};
