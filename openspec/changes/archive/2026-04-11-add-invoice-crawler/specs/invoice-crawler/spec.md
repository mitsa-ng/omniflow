## ADDED Requirements

### Requirement: Client-side crawling
The system SHALL provide a client-side crawler module assigned to window.InvoiceManager built over InAppBrowser or WebView to fetch electronic invoices from the Ministry of Finance.

#### Scenario: Launching the crawler
- **WHEN** the user navigates to the invoice tab and initiates a sync
- **THEN** the system SHALL launch the crawler environment and begin the login sequence.

### Requirement: CAPTCHA handling loop
The system MUST be able to expose CAPTCHA images found by the crawler to the host UI and process user input securely.

#### Scenario: Captcha presented and resolved
- **WHEN** the crawler encounters a CAPTCHA challenge
- **THEN** the system SHALL extract the CAPTCHA image as a base64 string, display it in the OmniFlow interface, and MUST transmit the user-provided text back to the crawler for submission.

### Requirement: Database integration
The system SHALL parse the fetched invoice data and map it directly to the local accounting database structure.

#### Scenario: Invoice mapped to accounting DB
- **WHEN** the crawler successfully parses a fetched invoice
- **THEN** the system SHALL save a new record that matches the expected schema of the accounting module.

### Requirement: Configuration split
The system SHALL organize unchanging constants from the main HTML file into a dedicated configuration script.

#### Scenario: Application initialization
- **WHEN** the application boots
- **THEN** the system SHALL load constants such as base SVG strings and color palettes from the external configuration script prior to UI rendering.
