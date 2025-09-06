# Z1LMS (Portal) - Login

## Overview

The Z1LMS Login Portal serves as a central hub or a "splash screen" that directs users to the various other portals within the system. It is not a login page in the traditional sense, but rather a simple page with a dropdown menu that allows users to select a portal and be redirected to it.

## Architecture

This is a simple frontend-only portal built with [Next.js](https://nextjs.org). It does not have a backend or a database.

## Project Structure

The project has a very simple structure:

-   `src/app/page.tsx`: The main and only page of the application.
-   `src/components`: Contains a few UI components used on the page.
-   `src/lib`: Contains utility functions.

## Getting Started

Create a `.env` file with the following variable:
```
NEXT_PUBLIC_SCHOOL_LOGO=
```

Then, run the development server:
```bash
npm install
npm run dev
```

## How it Works

The page displays a dropdown menu with a list of all the available portals. When a user selects a portal and clicks the "Continue" button, they are redirected to the URL of the selected portal. The list of portals is hardcoded in the `login/src/app/page.tsx` file.
