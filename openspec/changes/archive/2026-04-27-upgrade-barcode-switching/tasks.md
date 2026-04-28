## 1. Barcode Widget Updates

- [x] 1.1 Implement "Display Barcodes on Dashboard" requirement: Update `BarcodeWidget` in `www/index.html` to filter barcodes by the active tab and maintain an active index state to handle multiple barcodes.
- [x] 1.2 Add UI controls (e.g., left/right arrows) to `BarcodeWidget` to navigate between multiple membership barcodes when the "Membership" tab is active.

## 2. Barcode Manager Updates

- [x] 2.1 Implement "Manage Barcodes" requirement: Update `BarcodeManager` in `www/index.html` to check if a "Carrier" barcode already exists in the local store.
- [x] 2.2 Modify the "add barcode" form in `BarcodeManager` to prevent selecting the "Carrier" type if one is already present.
