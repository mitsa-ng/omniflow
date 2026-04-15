## 1. Component Interface Updates

- [x] 1.1 Update `InvoiceModal` function signature to accept the `onSuccess` prop (supporting Prop-based Notification).
- [x] 1.2 Modify `doFinalImport` in `InvoiceModal` to trigger the `onSuccess()` callback after successful database persistence (Requirement: Callback on Import Success / state-sync in doFinalImport).

## 2. Parent Integration

- [x] 2.1 Update `Accounting` component to pass a refresh callback to `InvoiceModal` (Requirement: Parent UI Synchronization).
- [x] 2.2 Implement the Local State Refresh in Accounting logic in the callback to update the local `txns` state from the database.
