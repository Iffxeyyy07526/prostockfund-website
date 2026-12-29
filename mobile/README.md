# ProStockFund Mobile

Flutter client for the independent ProStockFund rebuild.

## Scope

Android-first client with shared backend contracts:

- Authentication and profile
- Market overview and instrument search
- Watchlists
- Instrument detail and charts
- Paper order ticket
- Orders and positions
- Portfolio and ledger
- Notifications and settings

## Build status

This folder is the mobile workstream entry point. The Flutter app and API integration are not yet implemented. It must use the same backend contracts as the Next.js terminal; do not create a separate trading or balance engine.

## Local setup

Install Flutter stable, then run:

```bash
flutter create --project-name prostockfund_mobile .
flutter pub get
flutter run
```

Before production, add environment-based API configuration, secure token storage, deep links, crash reporting, and integration tests. Never embed server secrets in the mobile binary.
