# Proposal: Refresh Transaction List on Invoice Import

## Problem
When users import invoices via `InvoiceModal`, the underlying transaction database is updated, but the `Accounting` page (which displays the transactions) does not refresh its UI state until the manual refresh or page reload. This leads to confusion as successfully imported data isn't immediately visible.

## Proposed Change
Introduce a callback mechanism where `InvoiceModal` notifies its parent (`Accounting`) upon a successful import. This allows the `Accounting` page to trigger a local state refresh immediately after the modal closes or the import finishes.

## Impact
- **www/index.html**: Update `Accounting` and `InvoiceModal` component definitions and usages.
- **UX**: Immediate visual feedback after importing invoices.
