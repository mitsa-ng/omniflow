# Proposal: Fix Capacitor Integration for Invoice Sync

## Problem
The current `InvoiceManager` implementation for Capacitor uses an outdated API (`openWebView`, `closeWebView`, `pageLoaded`) that is incompatible with the installed version of `@capacitor/inappbrowser` (v1.x). This results in "not a function" errors and prevents invoice synchronization on Android and iOS devices.

## Proposed Change
Migrate the Capacitor-specific logic in `InvoiceManager` to use the official `@capacitor/inappbrowser` v1 API:
- Replace `openWebView` with `present`.
- Replace `closeWebView` with `dismiss`.
- Update event listeners from `pageLoaded` to `onLoadStop` or `urlChanged`.
- Ensure `executeScript` result handling is robust for mobile platforms.

## Impact
- **www/index.html**: Update the `InvoiceManager` Capacitor branch.
- **Mobile Support**: Restore invoice sync functionality for Android and iOS.
