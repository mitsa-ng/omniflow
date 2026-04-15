# Proposal: Lock Invoice Sync Dates to Current Month

## Problem
Currently, the `InvoiceModal` allows users to manually select the date range for invoice synchronization. This flexibility can lead to errors or unnecessary manual adjustments when the common use case is simply syncing all invoices from the start of the current month to the present day.

## Proposed Change
Enforce a fixed date range in the `InvoiceModal`:
- **Date From**: Automatically set to the 1st of the current month.
- **Date To**: Automatically set to the current date.
- **UI**: Disable these inputs to prevent manual modification (locking them down).

## Impact
- **www/index.html**: Update `InvoiceModal` logic and UI.
- **UX**: Simpler, error-proof syncing experience.
