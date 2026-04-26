## ADDED Requirements

### Requirement: Manual Ad Service Bypass
The system SHALL support a manual bypass in the Ad Service initialization to prevent ads from loading during development and testing.

#### Scenario: Bypass active
- **WHEN** a hardcoded `return;` is placed at the start of `AdService.init`
- **THEN** the AdMob plugin SHALL NOT be initialized
- **AND** no ad banner SHALL be displayed
