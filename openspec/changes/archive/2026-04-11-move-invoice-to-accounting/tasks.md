## 1. UI Refactor

- [x] 1.1 Support the Accounting Tab Integration requirement by adding a "Cloud Invoice Sync" button to the Accounting tab's main header (near export functionalities).
- [x] 1.2 Implement the overlay modal logic inside the Accounting component to host the Invoice Sync fields (Phone, Password, Captcha).
- [x] 1.3 Fulfill the Removed Standalone Tab requirement by wiping the dedicated `Invoice` UI component and removing it from `ALL_MODULES` and `DEFAULT_NAV_ORDER` mapping in `www/js/config.js` and `index.html`.

## 2. Capability Wiring

- [x] 2.1 Update the state management inside the Accounting component to correctly spawn and destroy the `window.InvoiceManager` flows based on Modal interactions.
