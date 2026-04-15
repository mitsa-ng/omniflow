## 1. Setup and Configuration

- [x] 1.1 Support the Configuration split requirement by creating `www/js/config.js` and migrating constants from `www/index.html` (implements 2. File Extrication via config.js).
- [x] 1.2 Include `<script src="js/config.js"></script>` in `www/index.html` before the main application logic.

## 2. Crawler Core

- [x] 2.1 Set up 3. IIFE Encapsulation for InvoiceManager by creating `www/js/invoice-manager.js` to manage the Client-side crawling process.
- [x] 2.2 Implement the 1. InAppBrowser / WebView Crawler Strategy by initializing hidden Capacitor InAppBrowser or Electron WebView in `invoice-manager.js`.
- [x] 2.3 Include `<script src="js/invoice-manager.js"></script>` in `www/index.html`.

## 3. UI and logic integration

- [x] 3.1 Update `DEFAULT_NAV_ORDER` to include 'invoice' tab and render a basic placeholder page in `index.html`.
- [x] 3.2 Design the CAPTCHA handling loop UI which receives a base64 image from the webview and presents an input field to the user.
- [x] 3.3 Add interaction logic to send the manually entered CAPTCHA code back to the crawler instance to resolve the login sequence.
- [x] 3.4 Implement Database integration by mapping the successful crawler results to the structured schema required by the local accounting DB.
