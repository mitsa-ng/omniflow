## ADDED Requirements

### Requirement: Display Barcodes on Dashboard

The system SHALL display a barcode widget on the Dashboard page. This widget MUST include tabs to switch between "Carrier" and "Membership" views. The system SHALL render the selected barcode dynamically.

#### Scenario: Switching between Carrier and Membership barcodes

- **WHEN** the user taps the "Membership" tab in the barcode widget
- **THEN** the system SHALL display the primary membership barcode instead of the carrier barcode

##### Example: Basic interaction

- **GIVEN** a carrier barcode `/1234567` and a membership barcode `PX12345`
- **WHEN** the user views the Dashboard
- **THEN** the carrier barcode `/1234567` is shown
- **WHEN** the user taps the "Membership" tab
- **THEN** the membership barcode `PX12345` is shown

### Requirement: Manage Barcodes

The system SHALL provide a Barcode Management view accessible from the Dashboard. The user MUST be able to add new barcodes, edit existing ones, and delete them. The data SHALL be persisted locally.

#### Scenario: Adding a new barcode

- **WHEN** the user navigates to the Barcode Management view and adds a new barcode with type "Membership"
- **THEN** the system SHALL save the barcode locally and make it available in the Dashboard widget under the "Membership" tab
