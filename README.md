# Kape Theo

A portfolio project made of three parts sharing one codebase:

1. **Booking site** (`/`): event booking requests for a small coffee cart
2. **Shop** (`/shop`): coffee beans, drip bags, mugs, cups and shirts
3. **Demo wallet** (`/wallet`): QR payments and order-ahead. Demo only, no real money.

## Tech stack
- Backend: Django + Django REST Framework
- Frontend: React (Vite) with React Router
- Database and storage: PostgreSQL on Supabase
- Hosting: Render
- Payments: PayMongo test mode (later)

## Repo layout
- `backend/`: Django project (`config/` plus apps: accounts, bookings, shop, wallet)
- `frontend/`: React app (three route areas, each with its own layout)
- `docs/`: notes and handoff files

## Requirements
- Python 3.12 or newer
- Node 20 or newer
- A Supabase project (free plan is fine)

## Run the backend
1. `cd backend`
2. `python3 -m venv .venv`
3. `source .venv/bin/activate`
4. `pip install -r requirements.txt`
5. Copy `.env.example` to `.env` and fill in your own values
6. `python3 manage.py migrate`
7. `python3 manage.py createsuperuser`
8. `python3 manage.py runserver`

The API health check is at http://127.0.0.1:8000/api/health/ and the admin is at http://127.0.0.1:8000/admin/.

## Run the frontend
1. `cd frontend`
2. `npm install`
3. Copy `.env.example` to `.env`
4. `npm run dev`

Open http://localhost:5173.

## Environment variables
Real values live in `.env` files, which are never committed. Each folder has a `.env.example` listing the keys it needs.

## Workflow
One task = one branch = one pull request. Branch names look like `feature/<project>-<what>` or `chore/<what>`.

## Status
In development. The Demo wallet is a simulation with no real money.
