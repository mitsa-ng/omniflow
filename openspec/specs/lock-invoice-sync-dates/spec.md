# lock-invoice-sync-dates Specification

## Purpose

TBD - created by archiving change 'lock-invoice-sync-dates'. Update Purpose after archive.

## Requirements

### Requirement: Fixed Sync Window
The `InvoiceModal` MUST automatically calculate and enforce a synchronization window based on the current system time.

#### Scenario: Auto-calculation of dates
- **WHEN** the `InvoiceModal` is opened
- **THEN** the system SHALL calculate:
  - `dateFrom` as the 1st day of the current month (YYYY-MM-01).
  - `dateTo` as the current local date (YYYY-MM-DD).


<!-- @trace
source: lock-invoice-sync-dates
updated: 2026-04-16
code:
  - android/.idea/AndroidProjectSystem.xml
  - .opencode/skills/spectra-archive/SKILL.md
  - oauth-relay/wrangle.jsonc
  - .opencode/commands/spectra-ask.md
  - preload.js
  - www/index.html
  - .opencode/commands/spectra-debug.md
  - android/.idea/misc.xml
  - oauth-relay/worker.js
  - .opencode/commands/spectra-discuss.md
  - android/build.gradle
  - .opencode/skills/spectra-ask/SKILL.md
  - .opencode/commands/spectra-audit.md
  - .opencode/skills/spectra-propose/SKILL.md
  - android/variables.gradle
  - android/app/build.gradle
  - .github/workflows/build.yml
  - android/app/src/main/java/com/omniflow/app/MainActivity.kt
  - android/gradlew.bat
  - .opencode/skills/spectra-apply/SKILL.md
  - android/app/src/main/java/com/omniflow/app/EmbeddedBrowserPlugin.kt
  - .opencode/skills/spectra-debug/SKILL.md
  - capacitor.config.json
  - AGENTS.md
  - .opencode/skills/spectra-audit/SKILL.md
  - android/gradle.properties
  - .opencode/commands/spectra-archive.md
  - android/.idea/studiobot.xml
  - .opencode/skills/spectra-ingest/SKILL.md
  - package.json
  - .opencode/commands/spectra-propose.md
  - .opencode/commands/spectra-ingest.md
  - .opencode/skills/spectra-discuss/SKILL.md
  - android/.idea/deviceManager.xml
  - .spectra.yaml
  - android/.idea/compiler.xml
  - GEMINI.md
  - android/.idea/runConfigurations.xml
  - android/.idea/migrations.xml
  - main.js
  - android/.idea/deploymentTargetSelector.xml
  - android/app/src/main/AndroidManifest.xml
  - android/gradle/wrapper/gradle-wrapper.properties
  - .opencode/commands/spectra-apply.md
-->

---
### Requirement: Read-only Date UI
The date range inputs in the `InvoiceModal` MUST be immutable to the user.

#### Scenario: Locked inputs
- **GIVEN** the `InvoiceModal` is visible
- **THEN** the `dateFrom` and `dateTo` inputs SHALL be disabled (`disabled: true`) or otherwise protected from user input.

<!-- @trace
source: lock-invoice-sync-dates
updated: 2026-04-16
code:
  - android/.idea/AndroidProjectSystem.xml
  - .opencode/skills/spectra-archive/SKILL.md
  - oauth-relay/wrangle.jsonc
  - .opencode/commands/spectra-ask.md
  - preload.js
  - www/index.html
  - .opencode/commands/spectra-debug.md
  - android/.idea/misc.xml
  - oauth-relay/worker.js
  - .opencode/commands/spectra-discuss.md
  - android/build.gradle
  - .opencode/skills/spectra-ask/SKILL.md
  - .opencode/commands/spectra-audit.md
  - .opencode/skills/spectra-propose/SKILL.md
  - android/variables.gradle
  - android/app/build.gradle
  - .github/workflows/build.yml
  - android/app/src/main/java/com/omniflow/app/MainActivity.kt
  - android/gradlew.bat
  - .opencode/skills/spectra-apply/SKILL.md
  - android/app/src/main/java/com/omniflow/app/EmbeddedBrowserPlugin.kt
  - .opencode/skills/spectra-debug/SKILL.md
  - capacitor.config.json
  - AGENTS.md
  - .opencode/skills/spectra-audit/SKILL.md
  - android/gradle.properties
  - .opencode/commands/spectra-archive.md
  - android/.idea/studiobot.xml
  - .opencode/skills/spectra-ingest/SKILL.md
  - package.json
  - .opencode/commands/spectra-propose.md
  - .opencode/commands/spectra-ingest.md
  - .opencode/skills/spectra-discuss/SKILL.md
  - android/.idea/deviceManager.xml
  - .spectra.yaml
  - android/.idea/compiler.xml
  - GEMINI.md
  - android/.idea/runConfigurations.xml
  - android/.idea/migrations.xml
  - main.js
  - android/.idea/deploymentTargetSelector.xml
  - android/app/src/main/AndroidManifest.xml
  - android/gradle/wrapper/gradle-wrapper.properties
  - .opencode/commands/spectra-apply.md
-->