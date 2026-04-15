## ADDED Requirements

### Requirement: Transition to Review View
The system SHALL NOT automatically save scraped results to the database. Instead, it MUST emit the data to the UI to trigger the review stage.

#### Scenario: Emit data for review
- **WHEN** scraping is complete
- **THEN** the system SHALL emit the `invoice-data-ready` event and stop its internal synchronization state, leaving the choice of persistence to the user via the `InvoiceModal`.
