# Library Management System

A full-stack Library Management System built with NestJS, Prisma, PostgreSQL, and React. Patrons can browse and search the catalog, rate and review books, manage a reading list, submit borrow requests, and book study spaces, while Librarians manage inventory, approve/return loans, and oversee facility bookings.

## Live Demo
- **Frontend (Vercel):** https://your-app.vercel.app
- **Backend API (Render):** https://your-api.onrender.com

## Features
- **Authentication & RBAC:** JWT authentication with `PATRON` and `LIBRARIAN` role guards.
- **Catalog & Search:** Filter books by title, author, and genre with real-time copy availability.
- **Book Reviews & Star Ratings (Advanced Feature):** Patrons can post 1–5 star ratings and reviews (one per book), dynamically updating each book's average score.
- **Reading List & Borrow Tracking:** Save books for later, request loans, track due dates, and calculate overdue fines automatically.
- **Study Space Booking:** Reserve study rooms with backend conflict detection preventing overlapping time slots.
- **Admin Dashboard:** Librarian-only routes for CRUD book management, loan approvals/returns, and booking oversight.

## Tech Stack
- **Backend:** NestJS, TypeScript, Prisma ORM, PostgreSQL, Passport JWT, class-validator
- **Frontend:** React, Vite, React Router, Context API, Tailwind CSS
- **Testing:** Jest, Supertest

## Local Setup

### 1. Backend (`api/`)
```bash
cd api
npm install
cp .env.example .env # Set DATABASE_URL and JWT_SECRET
npx prisma generate
npx prisma migrate dev
npm run start:dev
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
cp .env.example .env # Set VITE_API_URL=http://localhost:3000
npm run dev
```

### 3. Running Tests
```bash
cd api
npm run test      # Unit tests
npm run test:e2e  # End-to-end tests
```
