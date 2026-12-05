# <img src="./images/logo/transafer-icon.png" alt="" width="40" align="center"> TranSafer: A Next.js Digital Wallet

**Live demo: [transafer.vercel.app](https://transafer.vercel.app)**

> The demo uses play money. Use "Try the demo" for a sample account, or create your own, and do not enter real personal or banking details, or a password you use elsewhere. The screenshots below show fictional sample data.

TranSafer is a modern digital wallet application built with Next.js, Tailwind CSS, and TypeScript. It allows users to sign up, sign in, transfer money to other users, and add money to their wallets. Bank deposits are simulated with a dummy webhook built with Express.js; no real bank is involved.

## Features

### 1. Sign Up / Sign In
![Sign-in page](./images/screenshots/signin.png)

Sign in with a phone number and password, or create an account. In demo mode, one click gives you a private account with sample data. Demo accounts can only pay each other and the sample contacts, and are deleted after a day.

### 2. Dashboard
![Dashboard](./images/screenshots/dashboard.png)

Your balance, 30-day money in and out, pending deposits, a six-month cash flow chart, recent activity and "Pay again" shortcuts.

### 3. Add Money
![Add money page](./images/screenshots/add-money.png)

Top up the wallet from a bank. A deposit stays in processing until the bank confirms it; in local development or demo mode you can approve it in the app.

### 4. Send Money
![Send money page](./images/screenshots/send-money.png)

Send money to another user by phone number. The recipient's name is shown for confirmation, and you can attach a note.

### 5. Transactions
![Transactions page](./images/screenshots/transactions.png)

Deposits and transfers in one list, 20 to a page, with filters and search. CSV export includes every matching transaction.

### 6. Request Money
![Request money page](./images/screenshots/request-money.png)

Ask another user to pay you, pay or decline their requests, and share a QR payment code.

### 7. Profile
![Profile page](./images/screenshots/profile.png)

Change your name and password, and set the 4-digit PIN that is required to send or pay money. Demo accounts use the PIN 1234.

### 8. Mobile
<img src="./images/screenshots/mobile.png" alt="Dashboard on a phone" width="320">

### 9. Dark Mode and Install
![Dashboard in dark mode](./images/screenshots/dark-mode.png)

Switch between light and dark from the header. On a phone, use "Add to Home Screen" to install TranSafer as an app.

## System Architecture
![TranSafer system architecture](./images/architecture.png)

- **User app (Next.js):** Server-rendered pages, server actions for sign-up, payments and profile, and API routes for authentication (NextAuth) and CSV statements. Deployed on Vercel.
- **Shared data layer (`packages/db`):** Prisma client, migrations and the money logic. Transfers use database transactions, row locks and idempotency keys, and each deposit is credited only once.
- **Database (PostgreSQL):** Neon in production, a local server in development.
- **Bank webhook (Express):** Simulates a bank confirming a deposit. It checks a shared secret and matches the transaction before crediting. It runs locally and is not part of the live deployment.
- **Bank simulator:** In demo mode, visitors approve or decline their own pending deposits. No real bank is involved.
- **Monorepo:** Turborepo with npm workspaces. GitHub Actions runs the type check, tests and build.

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/aadarsharma/TranSafer.git
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run PostgreSQL

You can run PostgreSQL either locally or on the cloud. For local development, you can use Docker with the following command:

```bash
docker run -e POSTGRES_PASSWORD=mysecretpassword -d -p 5432:5432 postgres
```

### 4. Copy and Update Environment Variables

Copy each `.env.example` file to `.env` in the same directory. Set the database URL in `packages/db/.env`, and replace the placeholder secrets with long random strings.

### 5. Run Prisma Migrations

Navigate to the `packages/db` directory and run the following commands:

```bash
npx prisma migrate dev
npx prisma db seed
```

If the client was not generated automatically, run `npx prisma generate`.

### Optional: Demo Data

From `packages/db`, run `npm run seed:demo` to add fictional users and about six months of activity. Their password is `demo123`.

### 6. Start the User App

Navigate to the `apps/user-app` directory and run the following command to start the application:

```bash
npm run dev
```

### 7. Login to the Application

Try logging in using the following credentials:

- Phone: 1111111111
- Password: alice (See `seed.ts` for more details)

New accounts are created on the sign-up page.

### 8. Start the Bank Webhook

Navigate to the `apps/bank-webhook` directory and run `npm run dev`. See [its README](./apps/bank-webhook/README.md) for how to confirm a deposit.

## Deploying to Vercel

Import the repository with the root directory set to `apps/user-app`, connect a PostgreSQL database, and set `DATABASE_URL`, `JWT_SECRET` and `NEXTAUTH_URL`. The `vercel-build` script applies migrations. `DEMO_MODE=true` lets visitors approve their own deposits, so use it only with play money. The bank webhook is not part of this deployment.

## Tests and CI

Tests for money movement need a throwaway PostgreSQL database whose name ends in `_test`:

```bash
createdb transafer_test
export DATABASE_URL="postgresql://localhost:5432/transafer_test"
npx prisma migrate deploy --schema packages/db/prisma/schema.prisma
npm test
```

GitHub Actions ([ci.yml](./.github/workflows/ci.yml)) runs the type check, tests and build on every push to `main` and on pull requests.

## Contributors

- [Aadarsh Sharma](https://github.com/aadarsharma)
