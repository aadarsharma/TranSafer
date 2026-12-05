# TranSafer: A Next.js Digital Wallet

**Live demo: [transafer.vercel.app](https://transafer.vercel.app)**

> The demo uses play money. Sign in with any unused 10-digit number to create an account, and do not enter real personal or banking details, or a password you use elsewhere. The screenshots below show fictional sample data.

TranSafer is a modern digital wallet application built with Next.js, Tailwind CSS, and TypeScript. It allows users to sign up, sign in, transfer money to other users, and add money to their wallets. Bank deposits are simulated with a dummy webhook built with Express.js; no real bank is involved.

## Features

### 1. Sign Up / Sign In
![Sign-in page](./images/screenshots/signin.png)

Sign in with a phone number and password. Using an unused number creates a new account.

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

Deposits and transfers in one list, with filters, search and CSV export.

### 6. Profile
![Profile page](./images/screenshots/profile.png)

Change your name and password.

### 7. Mobile
<img src="./images/screenshots/mobile.png" alt="Dashboard on a phone" width="320">

## System Architecture
![system architecture](./images/system-architecture.png)

-  **Description:** The system architecture of the TranSafer digital wallet application consists of several key components that work together to provide a seamless and secure user experience.

- **Frontend (Next.js):** The frontend of the application is built using Next.js, a React framework. It provides the user interface for interacting with the application, including sign-in, sign-up, dashboard, transfer page, transactions page, and P2P transfer page.
- **Backend (Next.js):** Authentication (NextAuth) and transfers (server actions) run inside the Next.js user app.
- **Bank Webhook (Express.js):** A small Express server receives the bank's confirmation and credits the wallet.
- **Database (PostgreSQL):** The application uses PostgreSQL as the database to store user data, transaction history, and other relevant information. PostgreSQL provides a reliable and scalable solution for managing the application's data.
- **Prisma:** Prisma is used as the ORM (Object-Relational Mapping) tool to interact with the PostgreSQL database. It simplifies database access and management, allowing for efficient querying and data manipulation.
- **Dummy Endpoints:** Express.js is used to create dummy endpoints that simulate how banks add money to the digital wallet. These endpoints are used for testing and demonstration purposes only and do not interact with real banking systems.
- **Monorepo:** The application is structured as a monorepo, allowing for the management of multiple packages or modules within a single repository. This helps to organize the codebase and streamline the development process.
Overall, the system architecture of the TranSafer digital wallet application is designed to be scalable, secure, and efficient, providing users with a seamless and reliable platform for managing their finances online.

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

Signing in with an unused 10-digit number creates a new account.

### 8. Start the Bank Webhook

Navigate to the `apps/bank-webhook` directory and run `npm run dev`. See [its README](./apps/bank-webhook/README.md) for how to confirm a deposit.

## Deploying to Vercel

Import the repository with the root directory set to `apps/user-app`, connect a PostgreSQL database, and set `DATABASE_URL`, `JWT_SECRET` and `NEXTAUTH_URL`. The `vercel-build` script applies migrations. `DEMO_MODE=true` lets visitors approve their own deposits, so use it only with play money. The bank webhook is not part of this deployment.

## GitHub Actions

For GitHub Actions, you can set up workflows to automate tasks like testing, building, and deployment. Depending on your requirements, you can create workflows to run tests on pull requests, deploy to staging environments, or trigger deployments to production after successful tests.

For example, you can create a workflow YAML file in your `.github/workflows` directory to define a CI/CD pipeline. Here's a basic example:

```yaml
name: CI

on:
  push:
    branches:
      - main

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
    - name: Checkout code
      uses: actions/checkout@v2

    - name: Install dependencies
      run: npm install

    - name: Build
      run: npm run build
```

This workflow will trigger on every push to the `main` branch, install dependencies, and run tests. You can expand this workflow to include deployment steps or additional testing suites as needed.

## Contributors

- [Aadarsh Sharma](https://github.com/aadarsharma)
