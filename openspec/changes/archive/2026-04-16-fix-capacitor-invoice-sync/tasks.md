## 1. API Migration (Cordova InAppBrowser)

- [x] 1.1 Perform API Mapping Updates by changing `openCrawler` to use `window.cordova.InAppBrowser.open` for mobile browser activation.
- [x] 1.2 Update lifecycle event listeners in `openCrawler` to monitor `loadstop` rather than `onLoadStop`.
- [x] 1.3 Update `_cleanup` to use `browser.close()` to shut down the mobile webview.

## 2. Robust Execution

- [x] 2.1 Refine the Result Unwrapping Logic in `_exec` to consistently handle `executeScript` responses using Promise wrapper.
- [x] 2.2 Validate the complete synchronization flow on a native environment.
