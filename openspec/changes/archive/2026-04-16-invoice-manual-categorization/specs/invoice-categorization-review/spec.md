## ADDED Requirements

### Requirement: Manual Review View
The `InvoiceModal` SHALL transition to a "Review" state after successful scraping, displaying all captured records in a scrollable interface before any database persistence occurs.

#### Scenario: Transition to review state
- **WHEN** the scraping process completes with one or more records
- **THEN** the modal SHALL display the records in a list and disable the "Sync" button to prevent redundant operations during review.

### Requirement: Manual Category Assignment
Each invoice record in the Review View SHALL have a category selection dropdown that is initialized by the automated categorization logic but remains user-adjustable.

#### Scenario: Adjust category manually
- **WHEN** a user expands the category dropdown for a specific record
- **THEN** the system SHALL display all available categories, and selecting one SHALL update that record's transient state before final import.

### Requirement: Duplicate Awareness and Selection
The Review View SHALL distinguish between new records and those already present in the system, defaulting the "Import" selection based on the record's uniqueness.

#### Scenario: Handle duplicates and new records
- **WHEN** the Review View is populated
- **THEN** New records SHALL be checked by default, while Duplicate records (matching date, amount, and store/note) SHALL be unchecked and clearly labeled.

### Requirement: Robust Category Fallback
The automated categorization logic (`catGuess`) SHALL provide a guaranteed fallback category to ensure every record has an initial assignment.

#### Scenario: Global fallback category
- **WHEN** no keyword-based categorization rules match a record's store name
- **THEN** the logic SHALL return the ID of the first available "expense" type category instead of a null or empty value.

### Requirement: Batch Finalization
The system SHALL persist only the records selected in the Review View to the permanent database when the user explicitly triggers the confirmation action.

#### Scenario: Finalize batch import
- **WHEN** the user clicks "Confirm Import"
- **THEN** the system SHALL create transaction entries only for the items that are currently checked, using the categories assigned at that moment in the UI.
