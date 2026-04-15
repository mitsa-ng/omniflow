## 1. Logic & State Preparation

- [x] 1.1 Modify `catGuess` logic to include a Robust Category Fallback that returns the first available expense ID if no matches are found, as described in `catGuess Fallback to First Expense`.
- [x] 1.2 Update the `onData` event handler in `InvoiceModal` to prevent immediate database saving and instead transition to a "Review" state (Transition to Review View).
- [x] 1.3 Implement the initialization of `pendingRecords` transient state (Transient State for Pending Records) populated with scraped data.
- [x] 1.4 Integrate `Duplicate Detection on Scrape` inside the data initialization logic to identify and flag existing records in the transient state.

## 2. Review UI Deployment

- [x] 2.1 Implement the Manual Review View within `InvoiceModal`, featuring a scrollable Tabular Review Interface for record display.
- [x] 2.2 Add a checkbox and duplicate label for each record row to support Duplicate Awareness and Selection, defaulting to unchecked for duplicates.
- [x] 2.3 Add a category dropdown for each record to enable Manual Category Assignment and per-record adjustments.

## 3. Persistence & Batch Finalization

- [x] 3.1 Implement the "Confirm Import" action for Batch Finalization, saving only the selected records with their specific category IDs to the transactions database.
- [x] 3.2 Add a reset and cleanup handler to clear `pendingRecords` and transition back to the idle state after successful Batch Persistence.
