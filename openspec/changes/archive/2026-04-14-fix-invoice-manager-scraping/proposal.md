## Problem

The InvoiceManager fails to synchronize electronic invoices from the Ministry of Finance's portal. Specifically, the scraper cannot locate the form input elements (phone, password, captcha) and the date range picker element, leading to "element not found" errors and failed synchronizations.

## Root Cause

The Ministry of Finance's e-invoice portal has updated its page structure, making the existing hardcoded CSS selectors in `www/index.html` obsolete. The elements for carriers (手機載具), passwords, and the captcha image likely have new IDs or are now dynamically rendered in a way that requires updated selection logic.

## Proposed Solution

- Update CSS selectors for login inputs (phone/cardNo, password, captcha) and the submit button in `www/index.html`.
- Update the date range injection script to correctly target the `#dp-input-searchInvoiceDate` equivalent or its new implementation.
- Refine the `_stepScrapeInvoices` selector logic if the result table structure has also changed.
- Use the recently added `debugHTML` capability to inspect the live portal structure during implementation.

## Non-Goals

- Implementing a full browser automation framework (e.g., Playwright/Puppeteer) as the app relies on Electron/Capacitor webviews.
- Supporting Natural Person Certificate login.

## Success Criteria

- The automated login form filling successfully identifies and populates all three required fields.
- The date range is correctly set in the portal.
- The crawler captures and imports at least one invoice record when data exists.

## Impact

- **Affected code**: `www/index.html` (within the `InvoiceManager` IIFE).
