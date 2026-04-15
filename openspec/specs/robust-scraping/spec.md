# robust-scraping Specification

## Purpose

TBD - created by archiving change 'fix-invoice-manager-scraping'. Update Purpose after archive.

## Requirements

### Requirement: Robust Element Selection
The InvoiceManager SHALL use a prioritized list of CSS selectors to identify login form elements (phone, password, captcha) and date picker inputs.

#### Scenario: Element found via fallback
- **WHEN** the primary ID is missing but a secondary attribute (like name or placeholder) is present
- **THEN** the script SHALL successfully identify and interact with the element


<!-- @trace
source: fix-invoice-manager-scraping
updated: 2026-04-14
code:
  - .opencode/skills/spectra-archive/SKILL.md
  - oauth-relay/worker.js
  - oauth-relay/wrangle.jsonc
  - main.js
  - .opencode/skills/spectra-audit/SKILL.md
  - .opencode/commands/spectra-archive.md
  - AGENTS.md
  - android/app/src/main/java/com/omniflow/app/EmbeddedBrowserPlugin.kt
  - android/.idea/compiler.xml
  - preload.js
  - .opencode/skills/spectra-debug/SKILL.md
  - .opencode/skills/spectra-apply/SKILL.md
  - android/.idea/migrations.xml
  - .opencode/skills/spectra-discuss/SKILL.md
  - android/.idea/AndroidProjectSystem.xml
  - android/app/src/main/java/com/omniflow/app/MainActivity.kt
  - .opencode/commands/spectra-apply.md
  - android/.idea/studiobot.xml
  - GEMINI.md
  - .opencode/commands/spectra-ingest.md
  - android/variables.gradle
  - android/gradle.properties
  - android/.idea/deploymentTargetSelector.xml
  - .opencode/skills/spectra-propose/SKILL.md
  - android/.idea/deviceManager.xml
  - .opencode/commands/spectra-propose.md
  - www/index.html
  - .opencode/commands/spectra-ask.md
  - .opencode/commands/spectra-discuss.md
  - .opencode/commands/spectra-debug.md
  - android/.idea/runConfigurations.xml
  - android/app/src/main/AndroidManifest.xml
  - .opencode/skills/spectra-ask/SKILL.md
  - .opencode/skills/spectra-ingest/SKILL.md
  - .opencode/commands/spectra-audit.md
  - .github/workflows/build.yml
  - android/app/build.gradle
  - android/gradle/wrapper/gradle-wrapper.properties
  - capacitor.config.json
  - android/build.gradle
  - package.json
  - android/gradlew.bat
  - .spectra.yaml
  - android/.idea/misc.xml
-->

---
### Requirement: Accurate Date Picker Targeting
The InvoiceManager SHALL correctly identify and populate the date range input field in the electronic invoice portal.

#### Scenario: Set date range successfully
- **WHEN** the user provides a start and end date
- **THEN** the script SHALL populate the portal's date picker and trigger necessary events (input, change) to ensure the values are captured by the portal's frontend framework.

<!-- @trace
source: fix-invoice-manager-scraping
updated: 2026-04-14
code:
  - .opencode/skills/spectra-archive/SKILL.md
  - oauth-relay/worker.js
  - oauth-relay/wrangle.jsonc
  - main.js
  - .opencode/skills/spectra-audit/SKILL.md
  - .opencode/commands/spectra-archive.md
  - AGENTS.md
  - android/app/src/main/java/com/omniflow/app/EmbeddedBrowserPlugin.kt
  - android/.idea/compiler.xml
  - preload.js
  - .opencode/skills/spectra-debug/SKILL.md
  - .opencode/skills/spectra-apply/SKILL.md
  - android/.idea/migrations.xml
  - .opencode/skills/spectra-discuss/SKILL.md
  - android/.idea/AndroidProjectSystem.xml
  - android/app/src/main/java/com/omniflow/app/MainActivity.kt
  - .opencode/commands/spectra-apply.md
  - android/.idea/studiobot.xml
  - GEMINI.md
  - .opencode/commands/spectra-ingest.md
  - android/variables.gradle
  - android/gradle.properties
  - android/.idea/deploymentTargetSelector.xml
  - .opencode/skills/spectra-propose/SKILL.md
  - android/.idea/deviceManager.xml
  - .opencode/commands/spectra-propose.md
  - www/index.html
  - .opencode/commands/spectra-ask.md
  - .opencode/commands/spectra-discuss.md
  - .opencode/commands/spectra-debug.md
  - android/.idea/runConfigurations.xml
  - android/app/src/main/AndroidManifest.xml
  - .opencode/skills/spectra-ask/SKILL.md
  - .opencode/skills/spectra-ingest/SKILL.md
  - .opencode/commands/spectra-audit.md
  - .github/workflows/build.yml
  - android/app/build.gradle
  - android/gradle/wrapper/gradle-wrapper.properties
  - capacitor.config.json
  - android/build.gradle
  - package.json
  - android/gradlew.bat
  - .spectra.yaml
  - android/.idea/misc.xml
-->

---
### Requirement: Transition to Review View
The system SHALL NOT automatically save scraped results to the database. Instead, it MUST emit the data to the UI to trigger the review stage.

#### Scenario: Emit data for review
- **WHEN** scraping is complete
- **THEN** the system SHALL emit the `invoice-data-ready` event and stop its internal synchronization state, leaving the choice of persistence to the user via the `InvoiceModal`.

<!-- @trace
source: invoice-manual-categorization
updated: 2026-04-16
code:
  - preload.js
  - capacitor.config.json
  - oauth-relay/worker.js
  - android/build.gradle
  - android/.idea/runConfigurations.xml
  - .opencode/commands/spectra-discuss.md
  - .opencode/skills/spectra-ingest/SKILL.md
  - android/variables.gradle
  - oauth-relay/wrangle.jsonc
  - android/.idea/compiler.xml
  - .opencode/skills/spectra-ask/SKILL.md
  - main.js
  - .opencode/skills/spectra-audit/SKILL.md
  - .opencode/commands/spectra-audit.md
  - .opencode/commands/spectra-archive.md
  - .opencode/commands/spectra-ingest.md
  - .opencode/commands/spectra-apply.md
  - android/.idea/AndroidProjectSystem.xml
  - android/app/src/main/java/com/omniflow/app/EmbeddedBrowserPlugin.kt
  - android/gradlew.bat
  - www/index.html
  - GEMINI.md
  - .opencode/commands/spectra-debug.md
  - android/app/src/main/java/com/omniflow/app/MainActivity.kt
  - .opencode/skills/spectra-debug/SKILL.md
  - .opencode/skills/spectra-apply/SKILL.md
  - .opencode/commands/spectra-propose.md
  - .spectra.yaml
  - android/app/build.gradle
  - android/gradle/wrapper/gradle-wrapper.properties
  - android/app/src/main/AndroidManifest.xml
  - .github/workflows/build.yml
  - .opencode/commands/spectra-ask.md
  - android/.idea/deviceManager.xml
  - android/.idea/migrations.xml
  - AGENTS.md
  - .opencode/skills/spectra-discuss/SKILL.md
  - android/gradle.properties
  - package.json
  - android/.idea/misc.xml
  - android/.idea/studiobot.xml
  - android/.idea/deploymentTargetSelector.xml
  - .opencode/skills/spectra-archive/SKILL.md
  - .opencode/skills/spectra-propose/SKILL.md
-->