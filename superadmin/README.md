# Z1LMS (Portal) - Superadmin

## Overview

The Z1LMS Superadmin Portal is the central administration panel for the Z1LMS platform. It provides the highest level of control over the system, including the ability to manage programmes, users, and system-wide settings.

## Architecture

The Superadmin Portal is a full-stack application built with [Next.js](https://nextjs.org).

-   **Database**: MongoDB with [Mongoose](https://mongoosejs.com/).
-   **Authentication**: [NextAuth.js](https://next-auth.js.org/).
-   **API**: RESTful API for managing all aspects of the Z1LMS platform.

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

-   **User**: Represents any user of the system.
-   **Student**, **Lecturer**: Represents specific user roles.
-   **Faculty**, **Department**, **Campus**: For academic structure.
-   **Course**, **Semester**, **Session**, **Period**: For academic management.
-   **Fee**, **Transaction**: For financial management.
-   **Application**: For admission management.
-   **Notification**, **Config**: For system-wide settings and notifications.

## API Endpoints

### Authentication & Profile

-   `POST /api/login`, `POST /api/register`, `POST /api/logout`
-   `POST /api/forgot-password`, `POST /api/reset`
-   `GET /api/activate`, `GET /api/me`, `PATCH /api/me`, `POST /api/me/change-password`

### User Management

-   `GET, POST /api/user`: Manage users.
-   `GET, POST /api/student`: Manage students.
-   `GET, POST /api/lecturer`: Manage lecturers.

### Academic Management

-   `GET, POST /api/faculty`: Manage faculties.
-   `GET, POST /api/department`: Manage departments.
-   `GET, POST /api/campus`: Manage campuses.
-   `GET, POST /api/session`: Manage sessions.
-   `POST /api/session/activate`: Activate a session.
-   `GET, POST /api/period`: Manage periods.
-   `POST /api/period/activate`: Activate a period.

### Financial Management

-   `GET, POST /api/fee`: Manage fees.
-   `GET /api/transaction`: Get a list of all transactions.

### Other

-   `GET, POST /api/announcement`: Manage announcements.
-   `GET /api/application`: Get a list of all applications.
-   `GET /api/notification`: Get a list of all notifications.
-   `GET /api/imagekit`: Get ImageKit authentication parameters.
