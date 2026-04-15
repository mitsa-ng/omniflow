## 1. Logic Updates

- [x] 1.1 Implement Dynamic Date Calculation for `dateFrom` (1st of month) and `dateTo` (today) in `InvoiceModal`.
- [x] 1.2 Perform Removal of DB Persistence for Dates by deleting `DB.get` and `DB.set` calls associated with invoice dates.

## 2. UI Updates

- [x] 2.1 Implement UI Locking by applying `disabled: true` to the date range inputs in `InvoiceModal` (Requirement: Read-only Date UI).
- [x] 2.2 Verify the sync process continues to function correctly within the Fixed Sync Window.
