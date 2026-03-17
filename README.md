# LOMIXA - Healthcare Visit Management Platform

A modern, frontend-first healthcare visit management prototype built with React, TypeScript, and Tailwind CSS.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Demo Accounts

All demo accounts use password: `demo123`

| Role | Email | Name |
|------|-------|------|
| Pharma Admin | sarah@medinova.com | Sarah Mitchell |
| Hospital Admin | michael@metrogeneral.com | Michael Chen |
| Doctor | dr.patel@metrogeneral.com | Dr. Aisha Patel |
| Sales Rep | alex@medinova.com | Alex Johnson |

You can also use the **Quick Demo Login** buttons on the sign-in page, or the **Switch User** menu from the top bar (profile dropdown).

## Features

- **4 Role-Based Dashboards** - Pharma Admin, Hospital Admin, Doctor, Sales Rep
- **Booking System** - Full booking lifecycle with status management
- **Video Calls** - Working meeting room with camera, chat, notes, and controls
- **Post-Call Analytics** - AI-generated call summaries with engagement scores
- **Schedule Management** - Calendar-based availability for doctors
- **Doctor Discovery** - Search and filter doctors by specialty
- **Products Module** - Manage pharmaceutical products
- **Bundle Purchasing** - Mock checkout flow for visit credits
- **Invoice Management** - Track earnings and payment status
- **Notifications** - Real-time notification system
- **Analytics Dashboards** - Charts and metrics for every role
- **User Switching** - Instant role/user switching for demos

## Local Persistence

All data is stored in `localStorage` under the key `lomixa-store`. The app ships with rich seed data including:
- 2 pharma companies, 2 hospitals
- 6 doctors, 6 sales reps
- 22+ bookings across all statuses
- Sample invoices, meetings, and analytics

### Reset Data

Click your profile icon in the top bar → **Reset Demo Data** to restore all seed data.

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS
- Zustand (state management)
- React Router
- Recharts
- Framer Motion (animations)
- Lucide React (icons)
