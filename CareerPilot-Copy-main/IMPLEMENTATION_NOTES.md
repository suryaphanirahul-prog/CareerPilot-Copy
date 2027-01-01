# CareerPilot update

## Included
- Workspace appearance settings: Light, Dark, Glass and a persistent custom accent colour.
- Redesigned Settings page with account, theme, resume library, billing and payment history sections.
- Role-aware login. Users land on the user dashboard; accounts matching `ADMIN_EMAIL` land on the separate admin console.
- Resume uploads are stored in PostgreSQL as file bytes. Each upload creates a new immutable version; older uploads remain downloadable from Settings.
- Razorpay order creation and server-side signature verification. Successful verified payments grant 30 days of Pro access.
- Admin-only API and dashboard for users, subscriptions and payment monitoring.

## Required environment variables
Set `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and (when cross-origin) `FRONTEND_URL` on the backend hosting service. Use Razorpay TEST keys to validate checkout first. Do not put `RAZORPAY_KEY_SECRET` in frontend variables or source control.

## Admin setup
1. Create the admin account through the normal signup page.
2. Set `ADMIN_EMAIL` to that exact email on the backend.
3. Restart/redeploy the backend. Startup migration promotes that matching account to `admin`.
4. Sign out and sign in again so the new role is included in the JWT and browser session.

## Database
The backend applies `backend/schema.sql` at startup. It creates `resumes` and `payments` tables and adds role/subscription fields to existing `users` tables. Back up the database before production migration.

## Razorpay
Checkout is real only after valid Razorpay keys are configured. The current Pro product is a one-time ₹499 payment granting 30 days of access (not an auto-renewing Razorpay recurring subscription). Payment is activated only after signature verification on the backend. Configure Razorpay webhooks separately if asynchronous reconciliation is required.
