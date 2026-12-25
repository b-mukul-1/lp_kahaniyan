# lp_kahaniyan

RAAZ landing page and ₹1 checkout (promo.raazplay.online). Static HTML, CSS and JS with no build step. The listener portal is the `raaz-stories` repo.

## Connecting payments

Set `checkoutEndpoint` in `js/config.js`. Checkout then sends:

`POST { phone, upiApp, upiId, consent: { age18, renewal, acceptedAt } }`

and expects `{ redirectUrl }`, the gateway page (`https:` or `upi:`) that authorises the mandate. Store the consent record on the server.

While `checkoutEndpoint` is empty, the form tells visitors that payments are not live, sends nothing and saves nothing.

Policy pages, `js/age-gate.js` and `css/age-gate.css` are identical in both repos. Change both together.
