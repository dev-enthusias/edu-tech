# Z1LMS (Portal) - Finance

## Overview

The Z1LMS Finance Portal is a comprehensive platform for managing all financial aspects of the institution. It provides a centralized system for administrators to manage different types of fees, installments, and payments.

## Architecture

The Finance Portal is a full-stack application built with [Next.js](https://nextjs.org).

-   **Database**: MongoDB with [Mongoose](https://mongoosejs.com/).
-   **Authentication**: [NextAuth.js](https://next-auth.js.org/).
-   **API**: RESTful API for managing financial data.

## Project Structure

-   `src/app`: Application routes and pages.
    -   `src/app/api`: Backend API routes.
    -   `src/app/me`: User-facing pages (dashboard, settings, etc.).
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

-   **User**: Represents a user of the system (financial officer or other administrator).
-   **Fee**: Represents a type of fee (e.g., tuition, accommodation).
-   **FixedFee**: Represents a fixed fee for a specific programme or session.
-   **Charge**: Represents a specific charge applied to a student.
-   **Installment**: Represents an installment plan for a fee.
-   **Transaction**: Represents a payment transaction.
-   **Department**, **Faculty**, **Session**, **Semester**: For academic structure.
-   **Application**: Represents a student's application.
-   **OTP**: Represents a One-Time Password for verification.

## API Endpoints

### Authentication

-   `POST /api/login`, `POST /api/register`, `POST /api/logout`
-   `POST /api/forgot-password`, `POST /api/reset`
-   `GET /api/activate`, `GET /api/me`, `PATCH /api/me`, `POST /api/me/change-password`

### Financial Management

-   `GET, POST /api/fee`: Manage fees.
-   `GET, POST /api/fixedFee`: Manage fixed fees.
-   `GET, POST /api/charge`: Manage charges.
-   `GET, POST /api/installment`: Manage installment plans.
-   `GET /api/transaction`: Get a list of all transactions.
-   `POST /api/payment`: Initiate a payment.

### Other

-   `GET /api/department`, `GET /api/session`, `GET /api/period`
-   `GET /api/application`: Get a list of all applications.
-   `POST /api/otp`: Send a One-Time Password.
-   `GET /api/imagekit`: Get ImageKit authentication parameters.
