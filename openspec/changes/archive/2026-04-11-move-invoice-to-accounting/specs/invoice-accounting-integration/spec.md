## ADDED Requirements

### Requirement: Accounting Tab Integration
The system SHALL provide an entry point for the Invoice Sync feature directly within the Accounting tab's main view.

#### Scenario: User launches Invoice Sync
- **WHEN** the user clicks the "Cloud Invoice Sync" button in the Accounting tab
- **THEN** the system SHALL display the Invoice Sync UI as an overlaid modal without navigating away from the Accounting tab.

### Requirement: Removed Standalone Tab
The system MUST NOT provide a standalone tab for Invoice Sync in the main navigation menu.

#### Scenario: Application navigation
- **WHEN** the user views the main application navigation menu
- **THEN** the "invoice" item SHALL NOT be present.
