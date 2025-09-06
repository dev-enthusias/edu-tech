# Z1LMS (Portal) - Onboarding Existing Students

## Overview

The Z1LMS Onboarding Existing Students Portal is a tool for onboarding existing students and lecturers onto the Z1LMS platform. It is designed to be used for a one-time migration of existing users into the new system.

## Architecture

This portal is a full-stack application built with [Next.js](https://nextjs.org). It provides a simple interface for existing users to complete their registration and be onboarded onto the platform.

-   **Database**: It connects to the main Z1LMS MongoDB database to find and update user records.
-   **Email**: It uses an email service (e.g., SendGrid) to send out welcome emails with login credentials.

## Project Structure

-   `src/app/[email]`: A dynamic route for the student onboarding form.
-   `src/app/lecturer/[email]`: A dynamic route for the lecturer onboarding form.
-   `src/app/api/onboard`: The API endpoint for onboarding students.
-   `src/app/api/lecturers/onboard`: The API endpoint for onboarding lecturers.
-   `src/lib/student-list.json`: A list of existing students to be onboarded.

## Getting Started

Create a `.env` file with the following variables:
```
NEXT_PUBLIC_SCHOOL_LOGO=
NEXT_PUBLIC_SCHOOL_NAME=
NEXT_PUBLIC_SCHOOL_EMAIL=
NEXT_PUBLIC_BASE_URL=
NEXT_PUBLIC_STUDENT_URL=
MONGODB_URI=
SENDGRID_API_KEY=
```

Then, run the development server:
```bash
npm install
npm run dev
```

## Data Models

This portal interacts with the following Mongoose schemas in the main Z1LMS database:

-   **User**: To find and update the user's record.
-   **Student**: To update the student's profile information.
-   **Lecturer**: To update the lecturer's profile information.

## API Endpoints

### Student Onboarding

-   `POST /api/onboard`: Onboards an existing student.
    -   **Request Body**: `{ "fullName": "string", "email": "string", "phone": "string", "matricNo": "string", "department": "string" }`
-   `GET /api/student`: Retrieves a list of students, likely from `student-list.json`.

### Lecturer Onboarding

-   `POST /api/lecturers/onboard`: Onboards an existing lecturer.
-   `GET /api/lecturers`: Retrieves a list of lecturers.

### Other

-   `GET /api/department`: Get a list of all departments.
