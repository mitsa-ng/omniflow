## ADDED Requirements

### Requirement: DOM Extraction Event
The crawler module SHALL extract `document.body.innerHTML` from the webview and dispatch an `invoice-debug-html` CustomEvent to the global window when the debug routine is triggered.

#### Scenario: Submitting debug trigger
- **WHEN** the `debugHTML()` function is called from `window.InvoiceManager`
- **THEN** it SHALL execute a script on the crawler environment that retrieves the DOM dump and returns it via event.

### Requirement: UI Debug Logging
The user interface SHALL listen for the `invoice-debug-html` event when a developer flags the session for debugging and expose it to the console or developer inspection.

#### Scenario: Catching the debug event
- **WHEN** the `invoice-debug-html` event is fired and caught by the `InvoiceModal`
- **THEN** it SHALL log the full layout snippet to the web inspector console for developer analysis or output.
