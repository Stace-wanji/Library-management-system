# Capstone Contributions

## Wanja Stacey Wanjiru (Solo Full-Stack Engineer)
Executed the full-stack integration, feature engineering, automated testing, and cloud deployment across feature branches merged into `main` via Pull Requests:

- **Core Integration (`feat/core-integration`):** Unified authentication (JWT + Role-Based Guards for `PATRON` and `LIBRARIAN`), catalog browsing with search/genre filters, persistent reading list context, borrow request lifecycle with overdue fine calculation, and study space booking with time-slot overlap validation.
- **Advanced Feature (`feat/reviews-and-ratings`):** Designed and shipped the end-to-end Book Reviews & Star Ratings system (`Review` Prisma model with `@@unique([userId, bookId])`, NestJS `ReviewsModule` with aggregate rating calculation, and `BookReviews.jsx` UI).
- **Automated Test Suite (`test/unit-and-e2e-suite`):** Implemented isolated Jest unit tests for booking conflict detection (`bookings.service.spec.ts`) and Supertest E2E tests verifying role authorization and DTO validation (`app.e2e-spec.ts`).
- **Production Deployment (`docs/capstone-submission`):** Configured Render (NestJS + Prisma migrations) and Vercel (React SPA routing + CORS) and authored `README.md` and `DEPLOYMENT.md`.
