# ad-dev-control Specification

## Purpose

TBD - created by archiving change 'disable-ads-dev'. Update Purpose after archive.

## Requirements

### Requirement: Manual Ad Service Bypass
The system SHALL support a manual bypass in the Ad Service initialization to prevent ads from loading during development and testing.

#### Scenario: Bypass active
- **WHEN** a hardcoded `return;` is placed at the start of `AdService.init`
- **THEN** the AdMob plugin SHALL NOT be initialized
- **AND** no ad banner SHALL be displayed

<!-- @trace
source: disable-ads-dev
updated: 2026-04-16
code:
  - www/index.html
-->