# unified-ui-layout Specification

## Purpose

TBD - created by archiving change 'ui-layout-fix'. Update Purpose after archive.

## Requirements

### Requirement: Centered Modal Positioning
The system SHALL position modal windows in the vertical and horizontal center of the viewport across all device types and platforms.

#### Scenario: Mobile Modal View
- **WHEN** a modal (like Invoice Sync) is opened on a mobile device
- **THEN** the modal window SHALL be centered on the screen
- **AND** it SHALL NOT be anchored to the bottom edge


<!-- @trace
source: ui-layout-fix
updated: 2026-04-16
code:
  - www/index.html
-->

---
### Requirement: Single-Source Safe Area Offset
The system SHALL apply safe area offsets (notch/status bar padding) only at the root container level to prevent double-spacing in top-level components.

#### Scenario: Header Alignment
- **WHEN** the application is running on a device with a top notch (e.g., iPhone)
- **THEN** the header bar SHALL be positioned immediately below the safe area
- **AND** there SHALL NOT be a visible whitespace gap between the status bar and the header content

<!-- @trace
source: ui-layout-fix
updated: 2026-04-16
code:
  - www/index.html
-->