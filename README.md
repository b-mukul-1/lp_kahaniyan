# lp_kahaniyan

RAAZ ad landing page and ₹1 checkout (promo.raazplay.online). Static HTML, CSS and JS with no build step. The listener portal is the `raaz-stories` repo.

## One page per ad

| Ad story | URL |
| --- | --- |
| Bhabhi Ne Aakhir Aisa Kya Kiya? | `/` |
| Padosan Ka Raaz | `/?s=padosan` |
| Band Kamre Ka Kissa | `/?s=kamra` |

Picture, headline, preview audio and portal link all follow `?s=`. To add one, put `assets/hero/<key>.webp` and `assets/preview/<key>.mp3` in place and add the copy to `js/story.js`. Only write lines that really happen in the story.

Design rule: the subscribe button is the only solid crimson element and the only thing that moves.

## Connecting payments (`js/config.js`)

Set `checkoutEndpoint`. Checkout sends `POST { phone, story, source, consent: { text, acceptedAt } }` and expects `{ redirectUrl }`, the gateway page (`https:` or `upi:`) that authorises the mandate. Store the consent record on the server. While it is empty, the form says payments are not live, sends nothing and saves nothing.

## Meta Pixel (`js/config.js`)

Set `metaPixelId`. The page sends `PageView`, `PreviewPlayed`, `PreviewCompleted`, `InitiateCheckout` and `AddPaymentInfo`. Report the paid subscription from the backend (Conversions API) after the gateway confirms it.

Policy pages, `js/age-gate.js` and `css/age-gate.css` are identical in both repos. Change both together.

When you change a CSS or JS file, raise the `?v=` number in `index.html`. Browsers keep these files for 4 hours.
