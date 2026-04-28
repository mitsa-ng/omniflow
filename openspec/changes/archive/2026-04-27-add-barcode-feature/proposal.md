## Why

Users need a quick and convenient way to display their carrier (載具) and membership barcodes directly from the application's overview page during checkout, without needing to open a separate app.

## What Changes

- Add a barcode display widget to the Dashboard.
- Implement tabs within the widget to switch between Carrier and Membership barcodes.
- Integrate the JsBarcode library via CDN for dynamic barcode rendering.
- Add a dedicated Barcode Management view to create, edit, and delete stored barcodes.
- Utilize LocalStorage for offline-first persistence of barcode data.

## Non-Goals

- We will not implement barcode scanning (camera) features at this time.
- Backend synchronization or cloud backup of barcodes is out of scope.

## Capabilities

### New Capabilities

- `user-barcodes`: Ability to store, manage, and display personal carrier and membership barcodes.

### Modified Capabilities

(none)

## Impact

- Affected specs: `user-barcodes`
- Affected code:
  - Modified: `www/index.html`
