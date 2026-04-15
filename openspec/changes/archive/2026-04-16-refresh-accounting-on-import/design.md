## Context

The `Accounting` component manages its own `txns` state using `useState`. `InvoiceModal` is a child of `Accounting` (rendered when `showInvoice` is true). Currently, there is no communication channel from child to parent for the purpose of state synchronization.

## Goals / Non-Goals

**Goals:**
- Enable reactive UI updates in `Accounting` after `InvoiceModal` commits data.

**Non-Goals:**
- Converting the entire app to a global state management library (e.g. Redux).

## Decisions

### 1. Prop-based Notification
We will add an `onSuccess` prop to the `InvoiceModal` component.

```javascript
function InvoiceModal({ onClose, onSuccess }) { ... }
```

**Rationale**: This is the standard React pattern for child-to-parent communication.

### 2. state-sync in doFinalImport
The `doFinalImport` function in `InvoiceModal` will be updated to call `onSuccess()` after the `DB.set('transactions', ...)` call and before setting the `syncState` to `done`.

**Rationale**: Ensures the notification only happens after successful persistence.

### 3. Local State Refresh in Accounting
In `Accounting`, the `onSuccess` handler will execute `setTxns(DB.get('transactions', []))`.

**Rationale**: Re-fetching from the DB is the most reliable way to ensure the UI state matches the persistent storage.

## Risks / Trade-offs

- **Risk**: Performance hit if `transactions` is extremely large.
  - **Mitigation**: The current `DB.get` is synchronous and reading from a local JSON store (Electron/Capacitor based), which should be fast enough for typical user data volumes.
