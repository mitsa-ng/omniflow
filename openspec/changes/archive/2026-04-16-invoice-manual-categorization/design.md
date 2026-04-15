## Context

Currently, the `InvoiceModal` in `www/index.html` handles the `invoice-data-ready` event by immediately processing and saving the records to the transactions database. This "fire and forget" approach doesn't allow users to verify or adjust categorizations, which are derived automatically using keyword-based heuristics (`catGuess`).

## Goals / Non-Goals

**Goals:**
- Decouple data retrieval from data persistence in the UI.
- Introduce a human-in-the-loop review stage for invoice categorizations.
- Improve the robustness of the automatic categorization fallback.
- Provide clear visual feedback for duplicate records.

**Non-Goals:**
- Changing the underlying transaction database schema.
- Implementing advanced filtering in the review modal beyond selection checkboxes.

## Decisions

### 1. Transient State for Pending Records
Records received from `invoice-data-ready` will be stored in a new React state variable `pendingRecords` instead of being saved immediately. This state will include an extra property `categoryId` (initialized via `catGuess`) and `selected` (boolean).

**Rationale**: This allows the UI to reflect user changes locally before committing them to the permanent database.

### 2. Tabular Review Interface
The Modal will switch its content to a list view when `pendingRecords` is populated. Each row will use a `h('select', ...)` populated from the existing `cats` state.

**Rationale**: A list view is standard for reviewing transactions and provides enough space for category selection.

### 3. Duplicate Detection on Scrape
The duplicate detection logic currently in `onData` will be moved to the initialization of `pendingRecords`. A `isDuplicate` flag will be added to each record to control the default `selected` state.

**Rationale**: Marking duplicates at the review stage prevents accidental double-entry while still allowing the user to override if necessary.

### 4. catGuess Fallback to First Expense
The `catGuess` function will be modified to ensure it returns the ID of a valid expense category if no keyword matches.

**Rationale**: Prevents "Uncategorized" transactions that break accounting logic when saved with an empty `categoryId`.

## Risks / Trade-offs

- **Risk**: Modal might become too long with many invoices.
  - **Mitigation**: Add `maxHeight` and `overflowY: auto` to the review container.
- **Risk**: Performance lag when updating many dropdowns.
  - **Mitigation**: Use simple HTML `select` elements instead of complex custom components.
