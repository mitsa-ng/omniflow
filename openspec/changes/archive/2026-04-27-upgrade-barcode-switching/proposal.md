## Why

Users typically have only one carrier barcode but multiple membership barcodes (e.g., PXMart, FamilyMart, 7-11). The current implementation allows creating multiple carriers but only displays the first membership barcode on the dashboard. This makes it impossible for users to actually use multiple membership barcodes efficiently from the dashboard.

## What Changes

- Limit carrier barcodes to exactly one in the Barcode Management interface.
- Add a mechanism (e.g., left/right arrows) to switch between multiple membership barcodes in the Dashboard Barcode Widget.
- Maintain the current data schema in `BarcodeDB`.

## Non-Goals

- Implementing drag-and-drop reordering for barcodes.
- Changing the structure or storage mechanism of the local `BarcodeDB`.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `user-barcodes`: Restrict carrier barcodes to exactly one, and require the dashboard widget to support switching between multiple membership barcodes.

## Impact

- Affected specs: `user-barcodes`
- Affected code:
  - Modified: `www/index.html`
