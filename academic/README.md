# Z1LMS (Portal) - Academic

## Overview

The Z1LMS Academic Portal is a comprehensive platform for managing academic information within the institution. It provides a centralized system for administrators to manage programmes, courses, resources, and timetables. This portal is a key component of the Z1LMS ecosystem, providing the academic backbone for the entire platform.

## Architecture

The Academic Portal is a full-stack application built with [Next.js](https://nextjs.org), a React framework that enables server-side rendering and static site generation. The backend is powered by Node.js and the frontend is built with React.

-   **Database**: The portal uses MongoDB as its database, with [Mongoose](https://mongoosejs.com/) as the Object Data Modeling (ODM) library.
-   **Authentication**: User authentication is handled by [NextAuth.js](https://next-auth.js.org/), which provides a flexible and secure authentication system.
-   **API**: The backend exposes a RESTful API for managing academic data.

## Project Structure

The project follows a standard Next.js application structure:

-   `src/app`: Contains the application's routes and pages.
    -   `src/app/api`: Contains the backend API routes.
    -   `src/app/me`: Contains the user-facing pages of the portal, such as the dashboard and settings.
-   `src/components`: Contains reusable React components.
-   `src/functions`: Contains server-side functions that encapsulate the business logic for each resource.
-   `src/lib`: Contains utility functions, the database connection, and other shared libraries.
-   `src/models`: Contains the Mongoose schemas for the database models.
-   `src/types`: Contains TypeScript type definitions for the application.

## Getting Started

First, you need to set up the environment variables. Create a `.env` file in the root of the `academic` directory and add the following variables:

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

The Academic Portal uses the following Mongoose schemas to model its data:

-   **User**: Represents a user of the system.
    -   `fullName` (String, required)
    -   `email` (String, required, unique)
    -   `phone` (String, required, unique)
    -   `password` (String, required)
    -   `role` (String, enum, default: "General Academics Officer")
    -   ...and other fields for authentication and profile information.
-   **Faculty**: Represents a faculty in the institution.
    -   `name` (String, required, unique)
-   **Department**: Represents a department within a faculty.
    -   `name` (String, required)
    -   `faculty` (ObjectId, ref: "Faculty", required)
-   **Course**: Represents a course offered by a department.
    -   `title` (String, required)
    -   `code` (String, required, unique)
    -   `department` (ObjectId, ref: "Department", required)
    -   ...and other fields for course details.
-   **Resource**: Represents an academic resource, such as a book or video.
    -   `title` (String, required)
    -   `url` (String, required)
    -   `type` (String, enum: ["Book", "Video"])
-   **Timetable**: Represents the timetable for a programme.
    -   `programme` (ObjectId, ref: "Department", required)
    -   `session` (ObjectId, ref: "Session", required)
    -   `semester` (ObjectId, ref: "Semester", required)
    -   `events` (Array of objects)
-   ...and other models for managing sessions, semesters, fees, etc.

## API Endpoints

The Academic Portal provides a comprehensive set of API endpoints for managing academic data. Here is a summary of the main endpoints.

### Authentication

-   `POST /api/login`: Authenticate a user and return a JWT.
-   `POST /api/register`: Register a new user.
-   `POST /api/logout`: Log out the current user.
-   `POST /api/forgot-password`: Send a password reset email.
-   `POST /api/reset`: Reset the user's password.
-   `GET /api/activate`: Activate a user's account.
-   `GET /api/me`: Get the profile of the currently authenticated user.
-   `PATCH /api/me`: Update the profile of the currently authenticated user.
-   `POST /api/me/change-password`: Change the password of the currently authenticated user.

### Academic Structure

-   `GET, POST /api/faculty`: Get a list of all faculties or create a new faculty.
-   `GET, POST /api/department`: Get a list of all departments or create a new department.
-   `GET, POST /api/course`: Get a list of all courses or create a new course.
-   `GET, POST /api/session`: Get a list of all sessions or create a new session.
-   `POST /api/session/activate`: Activate a session.
-   `GET, POST /api/period`: Get a list of all periods or create a new period.
-   `POST /api/period/activate`: Activate a period.

### Academic Resources

-   `GET, POST /api/book`: Get a list of all books or create a new book.
-   `GET /api/book/unpublished`: Get a list of all unpublished books.
-   `GET, POST /api/video`: Get a list of all videos or create a new video.
-   `GET /api/video/unpublished`: Get a list of all unpublished videos.

### Other

-   `GET, POST /api/announcement`: Get a list of all announcements or create a new announcement.
-   `GET, POST /api/application`: Get a list of all applications or create a new application.
-   `GET, POST /api/fee`: Get a list of all fees or create a new fee.
-   `GET, POST /api/grade-scheme`: Get a list of all grade schemes or create a new grade scheme.
-   `GET, POST /api/lecturer`: Get a list of all lecturers or create a new lecturer.
-   `GET, POST /api/timetable`: Get the timetable or create/update the timetable.
-   `GET /api/transaction`: Get a list of all transactions.
-   `GET /api/imagekit`: Get ImageKit authentication parameters.
