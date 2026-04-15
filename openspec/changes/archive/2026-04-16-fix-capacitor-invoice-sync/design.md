## Context

The project was using `@capacitor/inappbrowser` v1, which lacks `executeScript` support. We moved to `cordova-plugin-inappbrowser` for full JS injection capabilities.

## Decisions

### 1. API Migration (Cordova InAppBrowser)
We will use the standard Cordova InAppBrowser API:
- `window.cordova.InAppBrowser.open(url, '_blank', 'hidden=yes')` replaces the Capacitor call.
- `browser.executeScript` (wrapped in a Promise) is used for scraping.
- `browser.addEventListener('loadstop', ...)` handles page load events.
- `browser.close()` handles cleanup.

### 2. Result unwrapping logic
The `_exec` function wraps the callback-based `executeScript` in a Promise and unwraps the result array (Cordova returns results as `[val]`).

## Risks / Trade-offs

- **Risk**: Using a Cordova plugin in a modern Capacitor app.
- **Mitigation**: Standard practice for InAppBrowser requirements involving complex scraping.
