## Why

Users want manual control over invoice categorization during the sync process to ensure accuracy. Currently, the system automatically assigns categories based on keywords, which may lead to incorrect classification or duplicate entries if the user wants to adjust them before saving.

## What Changes

- **Post-Scrape Review Step**: Add a review UI to `InvoiceModal` that appears after data is crawled but before saving to the database.
- **Invoice Record List**: Display a scrollable list of all crawled invoice records.
- **Manual Category Selection**: Each record in the list will have a dropdown allowing users to select or change the assigned category.
- **Duplicate Detection & Selection**: Records already in the database will be marked as "Duplicate". New records will be checked by default for import, while duplicates will be unchecked.
- **Robust catGuess Fallback**: Update the automatic categorization logic to ensure a default category is always assigned if no keyword match is found.
- **Batch Import**: Add a "Confirm Import" button to save only the selected records with their chosen categories.

## Non-Goals (optional)

- **New Transaction Fields**: Adding new fields to the transaction object beyond what's already supported.
- **Automatic Multi-Category Assignment**: Complex logic to assign multiple categories to a single invoice.

## Capabilities

### New Capabilities

- `invoice-categorization-review`: Provides a manual review interface for users to verify and adjust invoice categories before they are saved to the accounting system.

### Modified Capabilities

- `robust-scraping`: Extend the scraping lifecycle to include a "Pending Review" state where data is held transiently before persistence.

## Impact

- **Affected code**: `www/index.html` (specifically `InvoiceModal` and its event handlers).
- **Data Layer**: Transaction saving logic will shift from immediate to batch mode.
