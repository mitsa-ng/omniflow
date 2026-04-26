## Why

The AdMob banners on iOS often cover UI elements or interfere with clicks during development and testing phases. We need a quick and absolute way to disable them to improve developer experience and allow for unobstructed UI testing.

## What Changes

- Insert a hardcoded `return;` statement at the beginning of the `window.AdService.init()` function in `www/index.html`.
- Add a code comment with `FIXME` and `TODO` tags to ensure developers notice and remove it before production release.

## Non-Goals

- This is NOT a permanent feature for end-users.
- No UI toggle or configuration setting will be added to the live app.
- No changes to the actual AdMob plugin or native iOS code.

## Capabilities

### New Capabilities

- `ad-dev-control`: The system SHALL allow developers to manually disable the ad service by adding a hardcoded return statement for testing purposes.

### Modified Capabilities

(none)

## Impact

- **Affected code**: `www/index.html` (specifically `window.AdService.init`)
- **Developer Workflow**: Prevents ads from loading automatically, requiring manual removal of the `return` statement before the next release.
