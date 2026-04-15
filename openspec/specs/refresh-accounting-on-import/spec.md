# refresh-accounting-on-import Specification

## Purpose

TBD - created by archiving change 'refresh-accounting-on-import'. Update Purpose after archive.

## Requirements

### Requirement: Callback on Import Success
The `InvoiceModal` MUST support an optional callback prop (e.g., `onSuccess`) that is triggered precisely when selected invoice records are successfully committed to the database.

#### Scenario: Trigger refresh on success
- **GIVEN** the user has selected invoices to import in `InvoiceModal`
- **WHEN** the "Confirm Import" button is clicked and data is persisted
- **THEN** the system SHALL invoke the `onSuccess` callback.


<!-- @trace
source: refresh-accounting-on-import
updated: 2026-04-16
code:
  - capacitor.config.json
  - .opencode/skills/spectra-ask/SKILL.md
  - android/app/src/main/java/com/omniflow/app/MainActivity.kt
  - android/.idea/runConfigurations.xml
  - oauth-relay/worker.js
  - .opencode/skills/spectra-discuss/SKILL.md
  - .opencode/commands/spectra-ingest.md
  - android/variables.gradle
  - android/.idea/deploymentTargetSelector.xml
  - android/gradle/wrapper/gradle-wrapper.properties
  - www/index.html
  - AGENTS.md
  - .opencode/commands/spectra-debug.md
  - android/app/src/main/java/com/omniflow/app/EmbeddedBrowserPlugin.kt
  - main.js
  - oauth-relay/wrangle.jsonc
  - android/.idea/migrations.xml
  - android/.idea/AndroidProjectSystem.xml
  - .opencode/commands/spectra-ask.md
  - .opencode/commands/spectra-propose.md
  - android/app/build.gradle
  - .opencode/skills/spectra-apply/SKILL.md
  - android/build.gradle
  - .spectra.yaml
  - GEMINI.md
  - .opencode/skills/spectra-archive/SKILL.md
  - .opencode/skills/spectra-ingest/SKILL.md
  - .opencode/skills/spectra-audit/SKILL.md
  - android/.idea/deviceManager.xml
  - android/.idea/misc.xml
  - .opencode/skills/spectra-propose/SKILL.md
  - .opencode/commands/spectra-archive.md
  - .opencode/commands/spectra-apply.md
  - package.json
  - .opencode/commands/spectra-discuss.md
  - preload.js
  - .opencode/skills/spectra-debug/SKILL.md
  - android/.idea/compiler.xml
  - android/gradlew.bat
  - android/.idea/studiobot.xml
  - android/app/src/main/AndroidManifest.xml
  - android/gradle.properties
  - .opencode/commands/spectra-audit.md
  - .github/workflows/build.yml
-->

---
### Requirement: Parent UI Synchronization
The `Accounting` component MUST use the `onSuccess` callback of `InvoiceModal` to synchronize its local `txns` state with the transactions stored in the database.

#### Scenario: Immediate UI update
- **GIVEN** the `Accounting` page is visible
- **WHEN** an invoice import succeeds via `InvoiceModal`
- **THEN** the `Accounting` page transaction list MUST immediately display the newly imported records without a manual page reload.

<!-- @trace
source: refresh-accounting-on-import
updated: 2026-04-16
code:
  - capacitor.config.json
  - .opencode/skills/spectra-ask/SKILL.md
  - android/app/src/main/java/com/omniflow/app/MainActivity.kt
  - android/.idea/runConfigurations.xml
  - oauth-relay/worker.js
  - .opencode/skills/spectra-discuss/SKILL.md
  - .opencode/commands/spectra-ingest.md
  - android/variables.gradle
  - android/.idea/deploymentTargetSelector.xml
  - android/gradle/wrapper/gradle-wrapper.properties
  - www/index.html
  - AGENTS.md
  - .opencode/commands/spectra-debug.md
  - android/app/src/main/java/com/omniflow/app/EmbeddedBrowserPlugin.kt
  - main.js
  - oauth-relay/wrangle.jsonc
  - android/.idea/migrations.xml
  - android/.idea/AndroidProjectSystem.xml
  - .opencode/commands/spectra-ask.md
  - .opencode/commands/spectra-propose.md
  - android/app/build.gradle
  - .opencode/skills/spectra-apply/SKILL.md
  - android/build.gradle
  - .spectra.yaml
  - GEMINI.md
  - .opencode/skills/spectra-archive/SKILL.md
  - .opencode/skills/spectra-ingest/SKILL.md
  - .opencode/skills/spectra-audit/SKILL.md
  - android/.idea/deviceManager.xml
  - android/.idea/misc.xml
  - .opencode/skills/spectra-propose/SKILL.md
  - .opencode/commands/spectra-archive.md
  - .opencode/commands/spectra-apply.md
  - package.json
  - .opencode/commands/spectra-discuss.md
  - preload.js
  - .opencode/skills/spectra-debug/SKILL.md
  - android/.idea/compiler.xml
  - android/gradlew.bat
  - android/.idea/studiobot.xml
  - android/app/src/main/AndroidManifest.xml
  - android/gradle.properties
  - .opencode/commands/spectra-audit.md
  - .github/workflows/build.yml
-->