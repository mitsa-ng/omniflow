# fix-capacitor-invoice-sync Specification

## Purpose

TBD - created by archiving change 'fix-capacitor-invoice-sync'. Update Purpose after archive.

## Requirements

### Requirement: Capacitor Official IAB API Alignment
The `InvoiceManager` MUST use the method and event names defined in `@capacitor/inappbrowser` v1.x when running on native platforms.

#### Scenario: Open browser on mobile
- **GIVEN** the system is running on Android or iOS
- **WHEN** `openCrawler` is called
- **THEN** it SHALL use `IAB.present(...)` to open the synchronization portal.

#### Scenario: Lifecycle event handling
- **GIVEN** the InAppBrowser is open on mobile
- **WHEN** a page finishes loading
- **THEN** the system SHALL listen for the `onLoadStop` event to trigger the next extraction step.


<!-- @trace
source: fix-capacitor-invoice-sync
updated: 2026-04-16
code:
  - www/index.html
  - android/capacitor.settings.gradle
  - android/.idea/misc.xml
  - android/app/capacitor.build.gradle
  - package.json
-->

---
### Requirement: Robust Script Execution Result
The system MUST correctly extract the return value from `IAB.executeScript` across different mobile OS behaviors.

#### Scenario: Extract captcha value
- **WHEN** the captcha extraction script finishes in the IAB
- **THEN** the system SHALL check for the result in both `.value` and `.result` properties of the response object to ensure cross-platform compatibility.

<!-- @trace
source: fix-capacitor-invoice-sync
updated: 2026-04-16
code:
  - www/index.html
  - android/capacitor.settings.gradle
  - android/.idea/misc.xml
  - android/app/capacitor.build.gradle
  - package.json
-->