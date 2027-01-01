# CareerPilot

CareerPilot is a React + Vite career workspace with a Node/Express API and PostgreSQL storage.

## Main project folder

Deploy the files in this top-level folder (`CareerPilot-Copy-main`). The ZIP also includes older nested copies of the app; those are backups and should not be used as the Vercel Root Directory.

## Local setup

1. Install Node.js 22.18+.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in your PostgreSQL URL, JWT secret, admin email and Razorpay **Test Mode** credentials.
4. Run `npm run server` in one terminal.
5. Run `npm run dev` in another terminal.
6. Open the Vite URL shown in the terminal.

Resume uploads are limited to 3 MB so the original file and extracted text fit within serverless request limits. The API creates the required database tables on startup. Existing `users` tables are upgraded with a `role` column automatically.

## Admin access

Set `ADMIN_EMAILS` on the server to one or more comma-separated email addresses that should have administrator access. Sign in with an account using one of those addresses. The browser cannot grant itself an admin role; the API checks the role stored in PostgreSQL on every admin request. Public sign-up never accepts a role field.

## Razorpay test payments

Set these server-only variables in `.env` and in Vercel Project Settings → Environment Variables:

- `RAZORPAY_KEY_ID` — test key ID beginning with `rzp_test_`
- `RAZORPAY_KEY_SECRET` — matching test key secret
- `RAZORPAY_MODE=test`
- `CAREERPILOT_PRO_AMOUNT_PAISE=49900` (₹499; change this before checkout if required)

The secret must never use a `VITE_` prefix and must never be placed in frontend code. The server creates Razorpay orders and verifies the checkout signature before marking a payment paid and activating a one-month subscription. Use Razorpay's test credentials and test payment instruments until the full flow has been verified. Do not switch to Live Mode until the test flow and webhook/settlement configuration have been reviewed.

## Vercel environment variables

Configure `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAILS`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_MODE`, and `CAREERPILOT_PRO_AMOUNT_PAISE` for the correct Vercel environments. Set `VITE_API_URL` only when the API is hosted on a separate origin; for a same-project Vercel deployment, leave it empty. Redeploy after changing environment variables.

## Build

```bash
npm run build
```
