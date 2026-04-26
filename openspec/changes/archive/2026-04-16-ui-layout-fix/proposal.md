## Why

The current UI layout exhibits inconsistent spacing, specifically a redundant gap at the top of the header bar and modal windows that are anchored to the bottom instead of being centered on screen. Fixing these issues will improve visual balance and cross-platform consistency (iOS/Android).

## What Changes

- **Centered Modals**: Update the modal overlay to center the modal content vertically and horizontally, replacing the current "drawer" behavior on mobile.
- **Header Geometry Correction**: Remove redundant padding calculations in the header component to eliminate the extra whitespace gap at the top.
- **Unified Safe Area Management**: Centralize safe area inset occupancy to the `#root` container, preventing nested components from double-counting the top margin.

## Non-Goals

- Changing the application's color theme or typography.
- Modifying the content or functionality within the modals.
- native-layer changes to the Android/iOS wrappers.

## Capabilities

### New Capabilities

- `unified-ui-layout`: The system SHALL maintain a consistent component layout across mobile and desktop, ensuring centered dialogs and correctly calculated safe area offsets.

### Modified Capabilities

(none)

## Impact

- **Affected code**: `www/index.html` (Styles for `.modal-overlay`, `.header`, and `#root`)
