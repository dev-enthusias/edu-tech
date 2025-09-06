# Z1LMS (Portal) - Application

## Overview

The Z1LMS Application Portal is the main entry point for new applicants. It provides a comprehensive platform for managing the entire application process, from creating an application and making payments to tracking the application status.

## Architecture

The Application Portal is a full-stack application built with [Next.js](https://nextjs.org).

-   **Database**: MongoDB with [Mongoose](https://mongoosejs.com/).
-   **Authentication**: [NextAuth.js](https://next-auth.js.org/).
-   **Payments**: Integrated with [Paystack](https://paystack.com/) for processing application and other fees.
-   **API**: RESTful API for managing application data.

## Project Structure

-   `src/app`: Application routes and pages.
    -   `src/app/api`: Backend API routes.
    -   `src/app/me`: User-facing pages (dashboard, settings, etc.).
    -   `src/app/register`: The multi-step application form.
-   `src/components`: Reusable React components.
-   `src/functions`: Server-side business logic.
-   `src/lib`: Utility functions, database connection, etc.
-   `src/models`: Mongoose database schemas.
-   `src/types`: TypeScript type definitions.

## Getting Started

Create a `.env` file with the following variables:
```
NEXT_PUBLIC_SCHOOL_LOGO2=
NEXT_PUBLIC_SCHOOL_LOGO=
NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY=
IMAGEKIT_PRIVATE_KEY=
IMAGEKIT_URL_ENDPOINT=
MONGODB_URI=
NEXTAUTH_SECRET=
NEXT_PUBLIC_USER_VERIFICATION_URL=
SENDGRID_API_KEY=
PAYSTACK_SECRET_KEY=
NEXT_PUBLIC_ADMISSION_URL=
NEXT_PUBLIC_APPLICATION_URL=
NEXT_PUBLIC_ACADEMIC_URL=
NEXT_PUBLIC_FINANCE_URL=
NEXT_PUBLIC_LECTURER_URL=
NEXT_PUBLIC_STUDENT_URL=
NEXT_PUBLIC_SUPERADMIN_URL=
```

Then, run the development server:
```bash
npm install
npm run dev
```

## Data Models

-   **User**: Represents an applicant.
-   **Application**: The main application model.
-   **DraftApplication**: For saving partially completed applications.
-   **Department**, **Faculty**, **Campus**: For academic structure.
-   **Fee**, **FixedFee**, **Charge**, **Installment**: For financial information.
-   **Transaction**, **Paystack**: For payment processing.

## API Endpoints

### Authentication

-   `POST /api/login`, `POST /api/register`, `POST /api/logout`
-   `POST /api/forgot-password`, `POST /api/reset`
-   `GET /api/activate`, `GET /api/me`, `PATCH /api/me`, `POST /api/me/change-password`

### Application

-   `GET, POST /api/application`: Manage applications.
-   `POST /api/application/draft`: Save an application as a draft.
-   `POST /api/application/publish`: Submit a completed application.
-   `GET /api/application/pdf/admission-letter`: Generate an admission letter.
-   `GET /api/application/pdf/provisional-admission-letter`: Generate a provisional admission letter.

### Payments

-   `POST /api/payment`: Initiate a payment.
-   `GET /api/paystack`: Verify a Paystack transaction.
-   `GET /api/transaction`: Get a list of transactions.
-   `GET /api/transaction/fee`: Get a list of fee-related transactions.

### Other

-   `GET /api/campus`, `GET /api/department`, `GET /api/fee`, `GET /api/fixedFee`, `GET /api/charge`, `GET /api/installment`
-   `GET /api/imagekit`: Get ImageKit authentication parameters.
