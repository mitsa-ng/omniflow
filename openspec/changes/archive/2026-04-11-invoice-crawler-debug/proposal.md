## Why

Currently, the `InvoiceManager` relies on dummy DOM selectors because the Ministry of Finance's e-invoice portal strictly rejects standard server-side HTTP requests (returning 403 Forbidden) to deter bots. To determine the correct CSS selectors, developers must analyze the actual, dynamically rendered structure within our Electron `<webview>` or Capacitor `InAppBrowser`, necessitating an internal debug dump mechanism.

## What Changes

- Implement a "Debug Mode" in `InvoiceManager` that can be toggled by the developer or triggered via an event.
- When enabled, inject an analysis script capable of capturing the underlying `document.body.innerHTML` and dispatching it over the native IPC or custom `invoice-debug-ready` events.
- Allow the UI to capture and safely display or export the HTML payload to the console or developer views.

## Non-Goals

- Constructing the final production scraping logic (This change focuses purely on providing the developer tooling to retrieve the DOM schema. Writing the actual business crawler logic is a separate pursuit).

## Capabilities

### New Capabilities

- `invoice-crawler-debug-mode`: Mechanism to extract and expose raw inner HTML from the encapsulated crawler webview.

### Modified Capabilities

(none)

## Impact

- Affected specs: `invoice-crawler-debug-mode`
- Affected code: `www/js/invoice-manager.js`, `www/index.html` (Debugging listener in `InvoiceModal`)
