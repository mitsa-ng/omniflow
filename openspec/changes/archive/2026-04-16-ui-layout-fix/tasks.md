## 1. Top Header Refinement

- [x] 1.1 Remove redundant `padding-top` and height calculation from `.header` in `index.html`.
- [x] 1.2 Validate that the header bar is correctly positioned under the status bar without a gap.

## 2. Modal Centering Implementation

- [x] 2.1 Implement "Decision: Flex-centered Modal Overlay": Update `.modal-overlay` CSS to use `align-items: center` and `justify-content: center` for all screen widths.
- [x] 2.2 Update `.modal` styles to use uniform border-radius (e.g., `16px`) instead of top-only.
- [x] 2.3 Verify "Centered Modal Positioning" by opening the Invoice Sync modal on mobile.

## 3. Safe Area Standardization

- [x] 3.1 Implement "Decision: Centralized Safe Area Padding": Ensure fallback values for CSS safe area variables are consistent across `#root`.
- [x] 3.2 Ensure "Single-Source Safe Area Offset" logic doesn't negatively impact desktop view.
