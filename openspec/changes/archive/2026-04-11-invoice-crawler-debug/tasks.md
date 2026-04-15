## 1. InvoiceManager Backend Implementation

- [x] 1.1 Implement the `debugHTML()` method in `window.InvoiceManager` to handle the **DOM Extraction Event** requirement.
- [x] 1.2 Inject a script into the crawler's context that executes `document.body.innerHTML` to capture the page content.
- [x] 1.3 Dispatch the `invoice-debug-html` CustomEvent with the captured payload.

## 2. UI Hook and Logging

- [x] 2.1 Update `InvoiceModal` to fulfill the **UI Debug Logging** requirement by attaching an event listener for `invoice-debug-html`.
- [x] 2.2 Add a hidden or developer-triggered mechanism (e.g., a specific key combo or button in debug mode) to invoke the crawler debug function.
- [x] 2.3 Implement the logging logic to output the received HTML string to the console or a temporary debug container.
