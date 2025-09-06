# Z1LMS (Portal) - Admission

## Overview

The Z1LMS Admission Portal is a platform for managing student applications. It allows administrators to review and manage applications, and it provides a user-friendly interface for applicants to track their application status.

## Architecture

The Admission Portal is a full-stack application built with [Next.js](https://nextjs.org), a React framework that enables server-side rendering and static site generation. The backend is powered by Node.js and the frontend is built with React.

-   **Database**: The portal uses MongoDB as its database, with [Mongoose](https://mongoosejs.com/) as the Object Data Modeling (ODM) library.
-   **Authentication**: User authentication is handled by [NextAuth.js](https://next-auth.js.org/), which provides a flexible and secure authentication system.
-   **API**: The backend exposes a RESTful API for managing admission data.

## Project Structure

The project follows a standard Next.js application structure:

-   `src/app`: Contains the application's routes and pages.
    -   `src/app/api`: Contains the backend API routes.
    -   `src/app/me`: Contains the user-facing pages of the portal, such as the application dashboard and settings.
-   `src/components`: Contains reusable React components.
-   `src/functions`: Contains server-side functions that encapsulate the business logic for each resource.
-   `src/lib`: Contains utility functions, the database connection, and other shared libraries.
-   `src/models`: Contains the Mongoose schemas for the database models.
-   `src/types`: Contains TypeScript type definitions for the application.

## Getting Started

First, you need to set up the environment variables. Create a `.env` file in the root of the `admission` directory and add the following variables:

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

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Data Models

The Admission Portal uses the following Mongoose schemas to model its data:

-   **User**: Represents a user of the system (applicant or administrator).
-   **Application**: Represents a student's application for admission.
-   **Department**: Represents a department within a faculty.
-   **Faculty**: Represents a faculty in the institution.
-   **Campus**: Represents a campus of the institution.
-   **Fee**: Represents a fee associated with an application.
-   **Transaction**: Represents a payment transaction.
-   **Session**: Represents an academic session.
-   **OTP**: Represents a One-Time Password for verification.
-   **Student**: Represents a student record, which is created after an application is successful.

## API Endpoints

The Admission Portal provides a comprehensive set of API endpoints for managing the admission process.

### Authentication

-   `POST /api/login`: Authenticate a user.
-   `POST /api/register`: Register a new user.
-   `POST /api/logout`: Log out the current user.
-   `POST /api/forgot-password`: Send a password reset email.
-   `POST /api/reset`: Reset the user's password.
-   `GET /api/activate`: Activate a user's account.
-   `GET /api/me`: Get the profile of the currently authenticated user.
-   `PATCH /api/me`: Update the profile of the currently authenticated user.
-   `POST /api/me/change-password`: Change the password of the currently authenticated user.

### Application

-   `GET, POST /api/application`: Get a list of all applications or create a new application.

### Other

-   `GET /api/department`: Get a list of all departments.
-   `POST /api/otp`: Send a One-Time Password.
-   `GET /api/imagekit`: Get ImageKit authentication parameters.
