## Why

Users need the ability to sync electronic invoices from the Taiwanese Ministry of Finance to OmniFlow. However, using a self-hosted API backend for scraping is costly and complex. This change introduces a client-side scraping mechanism using Capacitor `InAppBrowser` or a hidden WebView to fetch data directly within the app, keeping the application entirely self-contained.

## What Changes

- Add a new `InvoiceManager` module to encapsulate the crawling and parsing logic via IIFE.
- Add an 'invoice' tab and update `DEFAULT_NAV_ORDER` to display the new module.
- Implement a custom Captcha handling flow: capture the Captcha base64 image via the WebView/InAppBrowser crawler, display it in the local OmniFlow UI, receive user input, and evaluate JS to submit it.
- Refactor existing `index.html` constants (e.g., colors, emojis, `SVG_PATHS`) into a new `js/config.js` file to reduce the size of the main HTML file.

## Non-Goals (optional)

- Fully automated Captcha solving (e.g., via OCR or third-party AI APIs). Captchas will be manually solved by the user within the UI.
- Rewriting the entire application logic to use a frontend framework like React; this change respects the existing Vanilla JS architecture.

## Capabilities

### New Capabilities

- `invoice-crawler`: Client-side crawling capability using InAppBrowser or WebView to log into the Ministry of Finance system, grab electronic invoices, and map them to the local `accounting` database.

### Modified Capabilities

(none)

## Impact

- Affected specs: `invoice-crawler`
- Affected code: `www/index.html`, `www/js/config.js` (new), `www/js/invoice-manager.js` (new)
