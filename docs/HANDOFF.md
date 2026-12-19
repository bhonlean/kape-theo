# Kape Theo handoff note (v1, end of Phase 0)

## Project
One repo, one Django REST backend (apps: accounts, bookings, shop, wallet), one React frontend (Vite) with three route areas: / (booking), /shop, /wallet. Each area has its own layout.

## Decisions
- Database: PostgreSQL on Supabase (session pooler URL). Hosting: Render. Payments: PayMongo test mode later.
- Build order: Booking, Shop, Wallet, then integration.
- Booking is a request the owner confirms. Owner blocks dates in Django admin.
- Django admin for staff/owner tasks, no custom dashboards.
- Wallet is a demo: "Demo wallet, no real money."
- Custom user model (accounts.User) from day one.
- One task = one branch = one PR.

## Repo layout
backend/ (config/, accounts/, bookings/, shop/, wallet/), frontend/ (src/layouts, src/pages, src/api.js), docs/

## Merged branches
- chore/repo-structure
- chore/django-project-setup
- chore/django-apps-scaffold
- chore/postgres-supabase
- chore/react-vite-setup
- chore/cors-and-api-client

## Known issues
None.

## Next task
Phase 1: feature/design-tokens
