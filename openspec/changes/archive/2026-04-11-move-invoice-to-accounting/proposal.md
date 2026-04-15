## Summary

Refactor the Invoice Sync feature to act as a Modal inside the Accounting tab rather than a standalone standalone page.

## Motivation (Why)

The standalone Invoice Sync tab creates a disjointed user experience since fetched invoice data is ultimately synced directly into the Accounting ledger. Moving the sync flow into a popup modal accessed directly from the Accounting tab provides a more seamless and logical workflow without context switching.

## Proposed Solution (What Changes)

- Remove the standalone `Invoice` component and its corresponding tab entry from `DEFAULT_NAV_ORDER` and `ALL_MODULES` in `www/js/config.js` (and `www/index.html`).
- Add a "雲端發票同步" (Cloud Invoice Sync) button to the Accounting tab's main view (near the export functions).
- Render the invoice login and Captcha loop UI as an overlaid modal within the `Accounting` component.
- The underlying crawler mechanism continues to use the dynamically injected `<webview>` under Electron (supported via `webviewTag: true`) or Capacitor `InAppBrowser`.

## Non-Goals

- Altering the underlying crawling or DOM scraping logic in `InvoiceManager` (this change is strictly UI positioning).

## Capabilities

### New Capabilities

- `invoice-accounting-integration`: The UI extension that integrates the Invoice Sync modal into the Accounting component.

### Modified Capabilities

(none)

## Impact

- Affected specs: `invoice-accounting-integration`
- Affected code: `www/index.html` (Accounting & App components), `www/js/config.js`
