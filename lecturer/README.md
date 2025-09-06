# Z1LMS (Portal) - Lecturer

## Overview

The Z1LMS Lecturer Portal is a feature-rich platform that provides lecturers with all the tools they need to manage their courses, interact with students, and handle their administrative tasks.

## Architecture

The Lecturer Portal is a full-stack application built with [Next.js](https://nextjs.org).

-   **Database**: MongoDB with [Mongoose](https://mongoosejs.com/).
-   **Authentication**: [NextAuth.js](https://next-auth.js.org/).
-   **API**: RESTful API for managing lecturer and course data.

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

-   **User**: Represents a user (lecturer, student, etc.).
-   **Lecturer**: Represents a lecturer's profile.
-   **Course**: Represents a course taught by a lecturer.
-   **Assessment**: Represents an assessment (assignment, quiz, etc.) for a course.
-   **Submission**: Represents a student's submission for an assessment.
-   **StudentResult**: Represents a student's result for a course.
-   **GradeScheme**: Represents the grading scheme for a course.
-   **Resource**: Represents a course resource (book, video, etc.).
-   **Timetable**: Represents the timetable for a course.
-   **CommunityPost**, **ForumPost**, **Message**: For communication and interaction.
-   ...and other models for academic structure and administration.

## API Endpoints

### Authentication & Profile

-   `POST /api/login`, `POST /api/register`, `POST /api/logout`
-   `POST /api/forgot-password`, `POST /api/reset`
-   `GET /api/activate`, `GET /api/me`, `PATCH /api/me`, `POST /api/me/change-password`

### Course Management

-   `GET, POST /api/course`: Manage courses.
-   `GET, POST /api/assessment`: Manage assessments.
-   `GET, POST /api/submission`: Manage submissions.
-   `GET, POST /api/result`: Manage results.
-   `POST /api/result/add-blank-assessment`: Add a blank assessment to the results.
-   `GET, POST /api/grade-scheme`: Manage grade schemes.
-   `GET, POST /api/book`, `GET, POST /api/video`: Manage resources.
-   `GET, POST /api/timetable`: Manage timetables.

### Student Management

-   `GET /api/student`: Get a list of all students.
-   `POST /api/register-course/student`: Register a student for a course.

### Communication

-   `GET, POST /api/community`: Manage community posts.
-   `POST /api/community/like`: Like a community post.
-   `GET /api/community/random3`: Get three random community posts.
-   `GET, POST /api/forum`: Manage forum posts.
-   `GET, POST /api/message`: Manage messages.
-   `GET /api/message/conversation`: Get a message conversation.
-   `GET, POST /api/notification`: Manage notifications.
-   `GET /api/notification/count`: Get the number of unread notifications.

### Other

-   `GET /api/dashboard`: Get dashboard data.
-   `GET /api/department`, `GET /api/department/stats`, `GET /api/faculty`, `GET /api/session`, `POST /api/session/activate`, `GET /api/period`, `POST /api/period/activate`
-   `GET /api/live/start`: Start a live session.
-   `GET /api/imagekit`: Get ImageKit authentication parameters.
