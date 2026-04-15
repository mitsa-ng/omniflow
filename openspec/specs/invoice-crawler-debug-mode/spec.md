# invoice-crawler-debug-mode Specification

## Purpose

TBD - created by archiving change 'invoice-crawler-debug'. Update Purpose after archive.

## Requirements

### Requirement: DOM Extraction Event
The crawler module SHALL extract `document.body.innerHTML` from the webview and dispatch an `invoice-debug-html` CustomEvent to the global window when the debug routine is triggered.

#### Scenario: Submitting debug trigger
- **WHEN** the `debugHTML()` function is called from `window.InvoiceManager`
- **THEN** it SHALL execute a script on the crawler environment that retrieves the DOM dump and returns it via event.


<!-- @trace
source: invoice-crawler-debug
updated: 2026-04-11
code:
  - .opencode/commands/spectra-ingest.md
  - android/build.gradle
  - android/.idea/misc.xml
  - oauth-relay/wrangle.jsonc
  - capacitor.config.json
  - .opencode/skills/spectra-archive/SKILL.md
  - android/.idea/deploymentTargetSelector.xml
  - android/app/build.gradle
  - android/app/src/main/AndroidManifest.xml
  - oauth-relay/worker.js
  - package.json
  - preload.js
  - android/variables.gradle
  - android/.idea/studiobot.xml
  - .opencode/commands/spectra-audit.md
  - .opencode/commands/spectra-propose.md
  - www/js/config.js
  - android/.idea/runConfigurations.xml
  - .opencode/commands/spectra-ask.md
  - android/.idea/compiler.xml
  - .github/workflows/build.yml
  - www/index.html
  - www/js/invoice-manager.js
  - .opencode/skills/spectra-ingest/SKILL.md
  - .opencode/skills/spectra-apply/SKILL.md
  - .opencode/skills/spectra-audit/SKILL.md
  - main.js
  - .opencode/commands/spectra-apply.md
  - .opencode/commands/spectra-archive.md
  - .opencode/skills/spectra-discuss/SKILL.md
  - android/app/src/main/java/com/omniflow/app/EmbeddedBrowserPlugin.kt
  - .opencode/skills/spectra-debug/SKILL.md
  - android/.idea/AndroidProjectSystem.xml
  - .opencode/commands/spectra-debug.md
  - .opencode/skills/spectra-propose/SKILL.md
  - .spectra.yaml
  - android/gradlew.bat
  - android/.idea/deviceManager.xml
  - GEMINI.md
  - android/.idea/migrations.xml
  - android/app/src/main/java/com/omniflow/app/MainActivity.kt
  - android/gradle/wrapper/gradle-wrapper.properties
  - android/gradle.properties
  - .opencode/skills/spectra-ask/SKILL.md
  - .opencode/commands/spectra-discuss.md
-->

---
### Requirement: UI Debug Logging
The user interface SHALL listen for the `invoice-debug-html` event when a developer flags the session for debugging and expose it to the console or developer inspection.

#### Scenario: Catching the debug event
- **WHEN** the `invoice-debug-html` event is fired and caught by the `InvoiceModal`
- **THEN** it SHALL log the full layout snippet to the web inspector console for developer analysis or output.

<!-- @trace
source: invoice-crawler-debug
updated: 2026-04-11
code:
  - .opencode/commands/spectra-ingest.md
  - android/build.gradle
  - android/.idea/misc.xml
  - oauth-relay/wrangle.jsonc
  - capacitor.config.json
  - .opencode/skills/spectra-archive/SKILL.md
  - android/.idea/deploymentTargetSelector.xml
  - android/app/build.gradle
  - android/app/src/main/AndroidManifest.xml
  - oauth-relay/worker.js
  - package.json
  - preload.js
  - android/variables.gradle
  - android/.idea/studiobot.xml
  - .opencode/commands/spectra-audit.md
  - .opencode/commands/spectra-propose.md
  - www/js/config.js
  - android/.idea/runConfigurations.xml
  - .opencode/commands/spectra-ask.md
  - android/.idea/compiler.xml
  - .github/workflows/build.yml
  - www/index.html
  - www/js/invoice-manager.js
  - .opencode/skills/spectra-ingest/SKILL.md
  - .opencode/skills/spectra-apply/SKILL.md
  - .opencode/skills/spectra-audit/SKILL.md
  - main.js
  - .opencode/commands/spectra-apply.md
  - .opencode/commands/spectra-archive.md
  - .opencode/skills/spectra-discuss/SKILL.md
  - android/app/src/main/java/com/omniflow/app/EmbeddedBrowserPlugin.kt
  - .opencode/skills/spectra-debug/SKILL.md
  - android/.idea/AndroidProjectSystem.xml
  - .opencode/commands/spectra-debug.md
  - .opencode/skills/spectra-propose/SKILL.md
  - .spectra.yaml
  - android/gradlew.bat
  - android/.idea/deviceManager.xml
  - GEMINI.md
  - android/.idea/migrations.xml
  - android/app/src/main/java/com/omniflow/app/MainActivity.kt
  - android/gradle/wrapper/gradle-wrapper.properties
  - android/gradle.properties
  - .opencode/skills/spectra-ask/SKILL.md
  - .opencode/commands/spectra-discuss.md
-->