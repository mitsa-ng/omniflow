## ADDED Requirements

### Requirement: Robust Element Selection
The InvoiceManager SHALL use a prioritized list of CSS selectors to identify login form elements (phone, password, captcha) and date picker inputs.

#### Scenario: Element found via fallback
- **WHEN** the primary ID is missing but a secondary attribute (like name or placeholder) is present
- **THEN** the script SHALL successfully identify and interact with the element

### Requirement: Accurate Date Picker Targeting
The InvoiceManager SHALL correctly identify and populate the date range input field in the electronic invoice portal.

#### Scenario: Set date range successfully
- **WHEN** the user provides a start and end date
- **THEN** the script SHALL populate the portal's date picker and trigger necessary events (input, change) to ensure the values are captured by the portal's frontend framework.
