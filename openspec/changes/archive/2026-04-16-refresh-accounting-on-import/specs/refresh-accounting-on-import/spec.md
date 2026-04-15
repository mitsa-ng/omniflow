## ADDED Requirements

### Requirement: Callback on Import Success
The `InvoiceModal` MUST support an optional callback prop (e.g., `onSuccess`) that is triggered precisely when selected invoice records are successfully committed to the database.

#### Scenario: Trigger refresh on success
- **GIVEN** the user has selected invoices to import in `InvoiceModal`
- **WHEN** the "Confirm Import" button is clicked and data is persisted
- **THEN** the system SHALL invoke the `onSuccess` callback.

### Requirement: Parent UI Synchronization
The `Accounting` component MUST use the `onSuccess` callback of `InvoiceModal` to synchronize its local `txns` state with the transactions stored in the database.

#### Scenario: Immediate UI update
- **GIVEN** the `Accounting` page is visible
- **WHEN** an invoice import succeeds via `InvoiceModal`
- **THEN** the `Accounting` page transaction list MUST immediately display the newly imported records without a manual page reload.
