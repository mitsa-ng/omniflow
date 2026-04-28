## Context

The OmniFlow mobile/web application operates primarily as a monolithic `index.html` file using Preact via CDN, without a traditional build step for the frontend. Users want quick access to their personal carrier (載具) and membership (會員) barcodes from the Dashboard, minimizing the friction during store checkout.

## Goals / Non-Goals

**Goals:**
- Provide an instant-load barcode display on the Dashboard.
- Allow users to store and manage multiple barcodes.
- Keep the implementation lightweight and consistent with the existing architecture.

**Non-Goals:**
- Implementing a barcode scanner or camera integration.
- Cloud syncing of barcode data.
- Supporting complex 2D barcodes (like QR codes) if not natively supported by the chosen library (though JsBarcode primarily targets 1D barcodes).

## Decisions

1. **Barcode Rendering Library: JsBarcode via CDN**
   - **Rationale**: Since the project does not use a bundler (e.g., Webpack/Vite), we must rely on a CDN. `JsBarcode` is lightweight, supports SVG/Canvas, and does not require complex dependencies.
   - **Alternatives Considered**: Generating barcodes manually or calling an external API. External API would break offline functionality, which is unacceptable.

2. **Data Storage: LocalStorage**
   - **Rationale**: `localStorage` is already used for user settings and states. Barcodes are small strings (value, name, type), fitting perfectly into local storage.
   - **Alternatives Considered**: Using Tauri's file system or a SQLite database. This would overcomplicate the architecture given the simplicity of the data.

3. **UI Integration: Dashboard Widget & Separate Manager View**
   - **Rationale**: The Dashboard (`Dashboard` component) is the entry point. A widget with tabs provides the fastest access to the most used barcodes (Carrier/Membership). A separate view (`BarcodeManager`) keeps the dashboard uncluttered from management UI (add/edit/delete).
   - **Alternatives Considered**: Managing barcodes directly on the Dashboard via modals. This could make the Dashboard code too complex.

## Risks / Trade-offs

- **Risk**: JsBarcode CDN might be unreachable on first load if offline.
  - **Mitigation**: Once cached, it should work. Alternatively, we could download the script and include it locally, but we will stick to CDN first as per existing project patterns.
- **Risk**: LocalStorage wiping could cause data loss.
  - **Mitigation**: Users will manually re-enter them. Not a critical data loss scenario.
