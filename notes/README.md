# Z1LMS (Portal) - Notes

## Overview

The Z1LMS Notes Portal is a tool for generating PowerPoint presentations from a topic and description, using the Google Gemini AI. It is designed to help lecturers and students quickly create presentations for their lectures and studies.

## Architecture

The Notes Portal is a full-stack application built with [Next.js](https://nextjs.org).

-   **AI Integration**: It uses the Google Gemini API to generate slide content.
-   **Presentation Generation**: It uses the `pptxgenjs` library to create PowerPoint presentations.
-   **API**: It has a simple backend with two API endpoints for generating slide content and exporting presentations.

## Project Structure

-   `src/app/page.tsx`: The main page of the application, containing the slide generator form and previewer.
-   `src/app/api/route.ts`: The backend API route that handles slide generation and export.
-   `src/components`: Contains the `slide-generator` and `slide-preview` components.
-   `src/lib`: Contains utility functions, including the `export-pptx.ts` module.
-   `src/lib/types.ts`: Contains TypeScript type definitions.

## Getting Started

Create a `.env` file with the following variables:
```
NEXT_PUBLIC_SCHOOL_LOGO=
NEXT_PUBLIC_SCHOOL_NAME=
GOOGLE_GEMINI_API_KEY=
GOOGLE_GEMINI_API_URL=
```

Then, run the development server:
```bash
npm install
npm run dev
```

## API Endpoints

The Notes Portal has two main API endpoints:

### `POST /api`

This endpoint generates the content for the slides.

-   **Method**: `POST`
-   **Request Body**:
    ```json
    {
      "topic": "string",
      "description": "string",
      "numberOfSlides": "number"
    }
    ```
-   **Response**:
    ```json
    {
      "message": "Slides generated",
      "slides": [
        {
          "title": "string",
          "bullets": ["string"]
        }
      ]
    }
    ```

### `PATCH /api`

This endpoint generates the PowerPoint presentation.

-   **Method**: `PATCH`
-   **Request Body**:
    ```json
    {
      "slides": [
        {
          "title": "string",
          "bullets": ["string"]
        }
      ],
      "topic": "string"
    }
    ```
-   **Response**: A PowerPoint (PPTX) file.
