# Z1LMS (Portal) - Student

## Overview

The Z1LMS Student Portal is a feature-rich platform that provides students with all the tools they need to manage their academic life, from accessing course materials and submitting assessments to making payments and interacting with lecturers and other students.

## Architecture

The Student Portal is a full-stack application built with [Next.js](https://nextjs.org).

-   **Database**: MongoDB with [Mongoose](https://mongoosejs.com/).
-   **Authentication**: [NextAuth.js](https://next-auth.js.org/).
-   **Payments**: Integrated with [Paystack](https://paystack.com/) for processing fees.
-   **API**: RESTful API for managing student data.

## Project Structure

-   `src/app`: Application routes and pages.
    -   `src/app/api`: Backend API routes.
    -   `src/app/dashboard`: User-facing pages (dashboard, settings, etc.).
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

-   **User**: Represents a user (student, lecturer, etc.).
-   **Student**: Represents a student's profile.
-   **Course**, **Elective**: Represents courses.
-   **Assessment**, **Submission**: For managing assessments.
-   **StudentResult**, **GradeScheme**: For managing results.
-   **Resource**, **Book**, **Video**: For course materials.
-   **Timetable**: For the course timetable.
-   **Fee**, **Charge**, **FixedFee**, **Installment**, **Transaction**: For financial management.
-   **CommunityPost**, **ForumPost**, **Message**: For communication.
-   ...and other models for academic structure and administration.

## API Endpoints

### Authentication & Profile

-   `POST /api/login`, `POST /api/register`, `POST /api/logout`
-   `POST /api/forgot-password`, `POST /api/reset`
-   `GET /api/activate`, `GET /api/me`, `PATCH /api/me`, `POST /api/me/change-password`

### Academic

-   `GET /api/course`: Get a list of all courses.
-   `POST /api/register-course`: Register for courses.
-   `GET /api/assessment`: Get a list of assessments.
-   `POST /api/assessment/submission`: Submit an assessment.
-   `GET /api/result`: Get results.
-   `GET /api/timetable`: Get the timetable.

### Financial

-   `GET /api/fee`, `GET /api/charge`, `GET /api/fixedFee`, `GET /api/installment`
-   `GET /api/fee/debt`, `GET /api/charge/debt`: Check for outstanding debts.
-   `POST /api/payment`: Initiate a payment.
-   `GET /api/paystack`: Verify a Paystack transaction.
-   `GET /api/transaction`: Get a list of transactions.

### Communication

-   `GET, POST /api/community`: Manage community posts.
-   `POST /api/community/like`: Like a community post.
-   `GET, POST /api/forum`: Manage forum posts.
-   `GET, POST /api/message`: Manage messages.
-   `GET /api/notification`: Get notifications.

### Other

-   `GET /api/dashboard`: Get dashboard data.
-   `GET /api/live/join`: Join a live session.
-   `GET /api/imagekit`: Get ImageKit authentication parameters.
