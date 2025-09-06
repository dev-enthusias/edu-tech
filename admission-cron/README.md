# Z1LMS (Portal) - Admission Cron Job

## Overview

The Z1LMS Admission Cron Job is a scheduled task that runs periodically to check for applications that have missed their acceptance fee deadline. If an application's deadline has passed and the acceptance fee has not been paid, the application status is automatically changed to "Rejected", and an email is sent to the applicant to inform them of the change.

## Architecture

This service is a standalone Node.js application that runs as a cron job. It uses the `node-cron` library to schedule the task. It connects to the same MongoDB database as the other Z1LMS portals to access and update application data.

## Project Structure

The project has a simple structure:

-   `src/index.ts`: The main entry point of the application, where the cron job is defined and scheduled.
-   `src/lib`: Contains utility functions, the database connection, and email sending logic.
-   `src/models`: Contains the Mongoose schemas for the database models that the cron job interacts with.
-   `src/templates`: Contains the email template used for sending notifications.

## Getting Started

First, you need to set up the environment variables. Create a `.env` file in the root of the `admission-cron` directory and add the following variables:

```
MONGODB_URI=
SENDGRID_API_KEY=
NEXT_PUBLIC_SCHOOL_LOGO=
NEXT_PUBLIC_SCHOOL_NAME=
NEXT_PUBLIC_SCHOOL_EMAIL=
NEXT_PUBLIC_BASE_URL=
CRON_SCHEDULE=
```

Then, run the cron job:

```bash
npm install
npm start
```

## Data Models

The Admission Cron Job interacts with the following Mongoose schemas:

-   **Application**: To find applications that have missed their deadline and to update their status.
-   **User**: To get the email address of the applicant to send a notification.

## Functionality

The cron job is scheduled to run based on the `CRON_SCHEDULE` environment variable. By default, it runs every minute. When it runs, it performs the following steps:

1.  Connects to the MongoDB database.
2.  Finds all applications with a status of "Accepted" where the acceptance fee deadline has passed.
3.  For each application found, it changes the status to "Rejected".
4.  It sends an email to the applicant to inform them that their admission has been revoked due to the missed deadline.

The cron schedule can be configured using the `CRON_SCHEDULE` environment variable. The format is a standard cron expression. For example, to run the job every day at midnight, you would set the variable to `0 0 * * *`.
