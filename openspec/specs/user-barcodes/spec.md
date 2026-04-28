# user-barcodes Specification

## Purpose

TBD - created by archiving change 'add-barcode-feature'. Update Purpose after archive.

## Requirements

### Requirement: Display Barcodes on Dashboard

The system SHALL display a barcode widget on the Dashboard page. This widget MUST include tabs to switch between "Carrier" and "Membership" views. The system SHALL render the selected barcode dynamically. When the "Membership" view is active and multiple membership barcodes exist, the system SHALL provide UI controls to navigate between them.

#### Scenario: Switching between Carrier and Membership barcodes

- **WHEN** the user taps the "Membership" tab in the barcode widget
- **THEN** the system SHALL display the primary membership barcode instead of the carrier barcode

##### Example: Basic interaction

- **GIVEN** a carrier barcode `/1234567` and a membership barcode `PX12345`
- **WHEN** the user views the Dashboard
- **THEN** the carrier barcode `/1234567` is shown
- **WHEN** the user taps the "Membership" tab
- **THEN** the membership barcode `PX12345` is shown

#### Scenario: Switching between multiple Membership barcodes

- **WHEN** the user is on the "Membership" tab and there are multiple membership barcodes
- **THEN** the system SHALL display navigation controls
- **WHEN** the user interacts with the navigation controls
- **THEN** the system SHALL display the corresponding membership barcode dynamically


<!-- @trace
source: upgrade-barcode-switching
updated: 2026-04-27
code:
  - www/index.html
  - .opencode/skills/spectra-apply/SKILL.md
  - .opencode/commands/spectra-propose.md
  - .opencode/commands/spectra-audit.md
  - .opencode/commands/spectra-debug.md
  - .opencode/commands/spectra-discuss.md
  - .opencode/commands/spectra-archive.md
  - package.json
  - .opencode/commands/spectra-commit.md
  - .opencode/skills/spectra-commit/SKILL.md
  - .opencode/skills/spectra-discuss/SKILL.md
  - .opencode/skills/spectra-propose/SKILL.md
  - android/app/build.gradle
  - .opencode/commands/spectra-ask.md
  - .opencode/skills/spectra-archive/SKILL.md
  - android/.idea/misc.xml
  - .opencode/commands/spectra-ingest.md
  - .opencode/commands/spectra-apply.md
-->

---
### Requirement: Manage Barcodes

The system SHALL provide a Barcode Management view accessible from the Dashboard. The user MUST be able to add new barcodes, edit existing ones, and delete them. The data SHALL be persisted locally. The system SHALL restrict the user to a maximum of one "Carrier" barcode.

#### Scenario: Adding a new barcode

- **WHEN** the user navigates to the Barcode Management view and adds a new barcode with type "Membership"
- **THEN** the system SHALL save the barcode locally and make it available in the Dashboard widget under the "Membership" tab

#### Scenario: Adding a carrier barcode when one already exists

- **WHEN** the user already has a "Carrier" barcode saved
- **THEN** the system SHALL NOT allow the user to select the "Carrier" type when adding a new barcode

<!-- @trace
source: upgrade-barcode-switching
updated: 2026-04-27
code:
  - www/index.html
  - .opencode/skills/spectra-apply/SKILL.md
  - .opencode/commands/spectra-propose.md
  - .opencode/commands/spectra-audit.md
  - .opencode/commands/spectra-debug.md
  - .opencode/commands/spectra-discuss.md
  - .opencode/commands/spectra-archive.md
  - package.json
  - .opencode/commands/spectra-commit.md
  - .opencode/skills/spectra-commit/SKILL.md
  - .opencode/skills/spectra-discuss/SKILL.md
  - .opencode/skills/spectra-propose/SKILL.md
  - android/app/build.gradle
  - .opencode/commands/spectra-ask.md
  - .opencode/skills/spectra-archive/SKILL.md
  - android/.idea/misc.xml
  - .opencode/commands/spectra-ingest.md
  - .opencode/commands/spectra-apply.md
-->