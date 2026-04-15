## Context

The OmniFlow application is a self-contained, offline-first personal assistant. To integrate Taiwanese Ministry of Finance electronic invoices without relying on costly backend proxy servers, a client-side scraping mechanism is required. This mechanism must bypass CORS constraints and CAPTCHA restrictions using a native or hybrid webview environment. Furthermore, the main `index.html` file has grown significantly (>12k lines), meaning new module additions must be neatly decoupled, so configuration extraction is also necessary.

## Goals / Non-Goals

**Goals:**
- Enable client-side crawling of electronic invoices using Capacitor capabilities (`InAppBrowser` or `WebView`).
- Maintain the Vanilla JS structure without adding build tools.
- Implement a bridge for CAPTCHA handling between the web crawler and the local UI.
- Offload static configurations from `index.html` to `js/config.js`.

**Non-Goals:**
- Completely automated CAPTCHA bypass (e.g. AI-driven OCR).
- Adopting a web framework (like React or Vue) for the entire app.
- Building backend API processing for crawler data.

## Decisions

### 1. InAppBrowser / WebView Crawler Strategy
**Decision:** We will use a dynamically injected crawler script within an `InAppBrowser` (on Capacitor) or `<webview>` (on Electron) to scrape the Ministry of Finance system.
**Rationale:** Standard `<iframe>` elements are blocked by X-Frame-Options/CORS on mobile. Native WebView plugins exist, but `InAppBrowser` supports `executeScript`. For CAPTCHAs, the crawler will extract the Base64 image, close/hide the webview or expose the image to the host window, wait for user input, and then execute script inside the webview to submit the form.

### 2. File Extrication via config.js
**Decision:** We will extract unchanging constants (`SVG_PATHS`, theme colors, default nav lists) into `www/js/config.js`.
**Rationale:** Keeps the main `index.html` manageable without fully adopting ES Modules or bundlers, preserving the current architectural style.

### 3. IIFE Encapsulation for InvoiceManager
**Decision:** The invoice logic will be wrapped in an Immediately Invoked Function Expression (IIFE) assigned to `window.InvoiceManager`.
**Rationale:** Prevents global scope pollution within the single-page application structure.

## Risks / Trade-offs

- **[Risk]** `InAppBrowser` does not easily support complex two-way communication natively in Capacitor.
  → **Mitigation:** We will rely on evaluating JS strings to inject data back and forth, or handle the entire login flow inside a visible `InAppBrowser` with a custom overlaid UI if necessary.
- **[Risk]** Target website updates DOM structure.
  → **Mitigation:** Abstract CSS selectors in `InvoiceManager` to make them easily updatable.
