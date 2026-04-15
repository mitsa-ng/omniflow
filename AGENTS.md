# OmniFlow Agent Instructions

## Dev Commands
- `npm start` — Run Electron app in dev mode
- `npm run build:win` — Build Windows installer (.exe, .msi)
- `npm run build:mac` — Build macOS DMG
- `npx cap sync android` — Sync Capacitor for Android
- `npx cap sync ios` — Sync Capacitor for iOS

## Architecture
- **Desktop**: Electron (`main.js`)
- **Mobile**: Capacitor (android/, ios/ dirs)
- **Frontend**: `www/` (plain HTML/JS, not a framework)
- **Entry point**: `main.js` (Electron main process)

## Build & CI
- CI: `.github/workflows/build.yml` — builds Windows/macOS/Android/iOS on tags
- Build outputs: `dist-electron/`
- Android APK: `android/app/build/outputs/apk/debug/`

## Development Workflow
This project uses **Spectra** for spec-driven development:
- Specs: `openspec/specs/`
- Change proposals: `openspec/changes/`
- Use `/spectra:*` skills for discussions, proposals, implementation, and archiving

See `GEMINI.md` for Spectra workflow details.

## OpenCode Skills
Custom skills available in `.opencode/skills/`:
- `/spectra:propose` — Create change proposal
- `/spectra:apply` — Implement ready tasks
- `/spectra:ingest` — Resume in-progress change
- `/spectra:discuss` — Structured discussion
- `/spectra:ask` — Query specs
- `/spectra:archive` — Archive completed change

## Env & Secrets
- Google OAuth: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` env vars
- Android signing: Requires `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD` secrets in CI
- Desktop uses localStorage + userData path for settings