## Context

The `InvoiceManager` in `www/index.html` automates the process of logging into the Ministry of Finance's e-invoice portal and extracting invoice data. Recent changes to the portal's frontend have broken the CSS selectors used by the scraper, preventing it from finding input fields and date pickers.

## Goals / Non-Goals

**Goals:**
- Repair the automated login and date-selection process.
- Improve selector robustness to survive minor future portal updates.
- Use the available `debugHTML` feature to verify the current DOM structure.

**Non-Goals:**
- Porting the scraper to a backend service or a separate library.
- Refactoring the entire `InvoiceManager` state machine.

## Decisions

### 1. Update form selectors using multiple fallback strategies
We will update the selectors for phone/carrier, password, and captcha. Instead of relying on a single selector, we will use an array of possible selectors (name, id, placeholder substrings, etc.) to increase the chance of matches if the portal uses dynamic IDs.
**Rationale**: The portal often updates IDs (e.g., `#phone` vs `input[name="phone"]`). Using multiple fallbacks is more resilient.

### 2. Update date picker interaction logic
The current ID `#dp-input-searchInvoiceDate` seems to be missing or changed in the latest portal version. We will investigate the new date picker implementation and update the script to either target the new ID/class or use a more descriptive selector (e.g., searching for the label text "查詢日期").
**Rationale**: Date pickers are often third-party components (like Vue-DatePicker) that change IDs based on version or state.

### 3. Verify Result Table scraping
If the login succeeds but no data is found, we will check if the result table selectors in `_stepScrapeInvoices` are still valid (currently targeting `table` and `tr`).
**Rationale**: If the site switched from a `<table>` to a `<div>`-based grid, we need to update the parser.

## Risks / Trade-offs

- **Risk**: The portal might be using an iframe for the login form.
  - **Mitigation**: If detected, we may need to adjust the `webview` interaction to target the iframe content (though Electron `webview` scripts usually run in the main frame context unless specified).
- **Risk**: Captcha protection might have become more sophisticated (e.g., reCAPTCHA).
  - **Mitigation**: This change focuses on element selection; if the captcha mechanism itself changed, it may require a separate, larger change.
