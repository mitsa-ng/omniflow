## Context

The `InvoiceModal` currently initializes `dateFrom` and `dateTo` from `localStorage` (via `DB.get`). These are rendered as standard HTML `<input type="date">` elements.

## Goals / Non-Goals

**Goals:**
- Automate date selection to match the current month.
- Prevent user modification of the sync window.

**Non-Goals:**
- Changing the `InvoiceManager` interface (which still requires these dates as parameters).

## Decisions

### 1. Dynamic Date Calculation
We will replace the `DB.get` initialization logic with a dynamic calculation.

```javascript
const now = new Date();
const currentMonthFirst = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-01';
const today = now.toISOString().slice(0, 10);
```

**Rationale**: Ensures the sync window is always relevant to the current moment.

### 2. UI Locking
The `input` elements for dates will receive the `disabled: true` attribute.

**Rationale**: Clearly communicates to the user that these values are system-managed.

### 3. Removal of DB Persistence for Dates
The `DB.set` calls for `invoice_date_from` and `invoice_date_to` in `submitForm` will be removed.

**Rationale**: Since the values are strictly derived from the current date, storing them in `localStorage` is redundant and potentially confusing if the month changes.

## Risks / Trade-offs

- **Risk**: Timezone discrepancies (e.g., `toISOString()` using UTC).
  - **Mitigation**: Use local date calculation methods (`getFullYear`, `getMonth`) for the month start, and ensure "today" matches the local time expected by the e-invoice portal.
