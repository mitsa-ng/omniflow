## ADDED Requirements

### Requirement: Fixed Sync Window
The `InvoiceModal` MUST automatically calculate and enforce a synchronization window based on the current system time.

#### Scenario: Auto-calculation of dates
- **WHEN** the `InvoiceModal` is opened
- **THEN** the system SHALL calculate:
  - `dateFrom` as the 1st day of the current month (YYYY-MM-01).
  - `dateTo` as the current local date (YYYY-MM-DD).

### Requirement: Read-only Date UI
The date range inputs in the `InvoiceModal` MUST be immutable to the user.

#### Scenario: Locked inputs
- **GIVEN** the `InvoiceModal` is visible
- **THEN** the `dateFrom` and `dateTo` inputs SHALL be disabled (`disabled: true`) or otherwise protected from user input.
