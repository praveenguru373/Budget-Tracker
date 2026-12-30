# Clarity — Student Budget Tracker

> **Understand your spending. Control your money.**

A full-stack, responsive personal student budget tracker built with **React + Vite + TypeScript + Tailwind CSS + Framer Motion + Recharts + Supabase (PostgreSQL)**, implementing all **22 Stitch screens** and additional management flows.

## Features

- **Authentication & Onboarding:** Splash, Welcome, Login, Registration, Forgot Password, and Financial Setup.
- **Home Dashboard:** Real-time Total Balance, Income, Expenses, Remaining Budget, Safe-to-Spend daily allowance, Quick Actions, Category Breakdown, Weekly Spending Trend (Recharts), and Recent Transactions.
- **Click-Triggered Bubble Card Animation:** Powered by **Framer Motion** — clicking any card pops it forward (`scale(1.05)`, elevated shadow, emerald border highlight, and a circular ripple at the exact click position). Clicking another card resets the previous one; clicking the same card toggles it off.
- **Transaction CRUD:** Create, read, update, and delete transactions with search, type/category filters, sorting, and automatic recalculation of all dashboard totals and charts.
- **Budget Management:** Weekly, monthly, and custom budgets with automatic alerts at **70%** (Warning), **90%** (High warning), and **100%** (Limit reached).
- **Analytics & Reports:** Income vs Expenses bar chart, Category donut chart, Daily spending line chart, Previous-month comparison, and printable/PDF monthly report.
- **Savings Goals:** Track goals (e.g., New Laptop, Emergency Fund) with separate contribution history to avoid double-counting against expenses.
- **Account & Settings:** Profile, Dark Mode toggle, Security & Privacy (RLS overview & password reset), and Logout.

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

## Supabase Setup (PostgreSQL + Auth)

1. Create a new project in [Supabase](https://supabase.com/).
2. Open **SQL Editor** and run `supabase/migrations/001_initial_schema.sql` to create all 6 tables (`profiles`, `transactions`, `budgets`, `savings_goals`, `savings_contributions`, `notifications`) with Row Level Security (RLS).
3. Copy `.env.example` to `.env` and fill in your credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

> **Note:** When `.env` is not configured, the app runs seamlessly in **Local Storage Mode** so you can immediately test every screen and calculation locally.

## Functional Verification Test

1. Register a new user and log in.
2. Open **Dashboard** and note initial totals.
3. Add expense **Food — ₹100** and **Travel — ₹50** → verify Food ₹100, Travel ₹50, Total Expenses ₹150.
4. Edit **Food** from **₹100** to **₹200** → verify Food ₹200, Travel ₹50, Total Expenses ₹250.
5. Delete **Travel** → verify Food ₹200, Travel ₹0, Total Expenses ₹200.
