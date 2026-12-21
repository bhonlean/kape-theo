KAPE THEO HANDOFF NOTE (v2, end of Phase 1)

PROJECT
One repo (kape-theo), one Django REST backend, one React (Vite) frontend with three route areas: / (booking), /shop, /wallet. Each area has its own layout. Portfolio project, demo wallet only ("Demo wallet, no real money.").

STACK
Backend: Django + DRF, django-environ, django-cors-headers, psycopg, token auth (rest_framework.authtoken)
Frontend: React + Vite, react-router-dom, plain CSS with CSS variables
Database: PostgreSQL on Supabase (session pooler URL in DATABASE_URL)
Hosting: Render (not deployed yet). Payments: PayMongo test mode later.
Mac terminal commands. Django 6.1+ (uses the MAILERS setting, not EMAIL_BACKEND).

REPO LAYOUT
backend/: config/ (settings, urls, views.py with /api/health/), accounts/ (done), bookings/, shop/, wallet/ (empty apps)
frontend/src/: api.js (apiGet/apiPost/apiPatch, token handling), config/brand.js, context/AuthContext.jsx, components/ui/ (Button, Input, Card, Badge, Alert, Modal), components/layout/ (SiteHeader, SiteFooter, DemoBanner, navigation.js), components/ProtectedRoute.jsx, layouts/ (Booking, Shop, Wallet), pages/booking, pages/shop, pages/wallet, pages/accounts (Register, Login, ForgotPassword, ResetPassword, Account), pages/dev/StyleGuide.jsx (/styleguide), styles/tokens.css
Env files: backend/.env and frontend/.env (never committed), each with a .env.example

ACCOUNTS API (/api/accounts/)
register/, login/ (email + password, returns token + user), logout/, me/ (GET, PATCH name and phone; email read-only), password-reset/, password-reset/confirm/, change-password/
Custom user model accounts.User: email (unique, used to log in, copied into username), first_name, phone.

DESIGN TOKENS
Forest green #2F4A36, leaf green, warm cream background, sunny yellow accent, wood tan, espresso text. Headings Urbanist, body Open Sans. Radius: sharp (0) or pill (999). Buttons, inputs, cards, alerts and modals are sharp; badges are pill. Spacing scale --space-1 to --space-8.

DECISIONS
- Build order: Booking, Shop, Wallet, then integration (wallet as Shop payment option, merch delivery hand-off)
- Booking is a request the owner confirms; owner blocks dates in Django admin
- Django admin for staff/owner tasks, no custom dashboards
- One task = one branch = one PR; new booking pages go above the path="*" NotFound route
- Brand name lives in config/brand.js so it can be swapped
- Email prints to the terminal in dev (MAILERS console backend); real email comes with booking notifications

MERGED BRANCHES
Phase 0: chore/repo-structure, chore/django-project-setup, chore/django-apps-scaffold, chore/postgres-supabase, chore/react-vite-setup, chore/cors-and-api-client, chore/readme-and-env-example
Phase 1: feature/design-tokens, feature/base-components, feature/layouts-shell, feature/accounts-model-and-register, feature/accounts-login-logout, feature/accounts-password-reset, feature/accounts-profile

KNOWN ISSUES / NOTES
- Booking home page still shows the temporary "API status" check; replace it in Phase 2
- Header nav links for Menu, Packages, Gallery, About point to pages not built yet (show 404)
- Token is stored in localStorage (fine for a demo; mention in README)
- A stale token only shows an error on the next request; optional polish: auto-logout on 401
- Delete test users in admin before the portfolio goes public
- No email verification or rate limiting (listed as future improvements)

NEXT TASK
Phase 2 (Booking): feature/booking-public-pages