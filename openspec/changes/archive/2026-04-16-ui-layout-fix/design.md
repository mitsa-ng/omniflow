## Context

The application currently manages safe area insets at both the `#root` container and individual components (like `.header`). This redundancy causes visible layout gaps. Additionally, the modal design follows a "bottom drawer" pattern on mobile, whereas a centered dialog is preferred for better visual hierarchy.

## Goals / Non-Goals

**Goals:**
- Eliminate the top white gap in the header.
- Center all modal dialogs on the screen regardless of device type.
- Ensure cross-platform consistency (iOS/Android).

**Non-Goals:**
- Refactoring the entire CSS architecture.
- Changing color or font styles.

## Decisions

### Decision: Centralized Safe Area Padding
We will maintain the `padding-top: var(--safe-area-inset-top)` on the `#root` element and remove any similar padding from the `.header` component. This ensures that the header occupies the space immediately following the status bar without redundant offsets.

### Decision: Flex-centered Modal Overlay
The `.modal-overlay` class will be updated to use `align-items: center` and `justify-content: center` globally. This transitions the modal behavior from a "bottom drawer" to a centered dialog. We will also update `.modal` to have uniform border-radius.

## Risks / Trade-offs

- **Risk: Content Overflow** → The centered modal might be cut off if it's too tall for the screen.
- **Mitigation** → Ensure `max-height: 85vh` and `overflow-y: auto` are strictly enforced on the `.modal` container.
