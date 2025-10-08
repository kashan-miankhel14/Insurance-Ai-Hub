# Project Workflow: Implementation

This document outlines the standard process for implementing new features.

## 1. Write Modular Code

-   **Objective:** To maintain a clean, scalable, and maintainable codebase.
-   **Process:**
    -   Adhere to the project's existing structure, placing files in their correct directories (`components`, `pages`, `hooks`, etc.).
    -   Create small, single-responsibility components and functions.
    -   Follow the coding standards outlined in `memory/docs/technical.md`.

## 2. Handle Database Changes Correctly

-   **Objective:** To ensure all database schema changes are version-controlled and repeatable.
-   **Process:**
    -   **Never** make schema changes (e.g., `CREATE TABLE`, `ALTER TABLE`) directly on the live database via the Supabase dashboard.
    -   All schema changes must be placed in a new migration file.
    -   Use the Supabase CLI to create a new, empty migration file:
        ```bash
        npx supabase migration new <a-short-description-of-changes>
        ```
    -   Add your SQL statements to the newly created file.

## 3. Add Comments

-   **Objective:** To explain complex or non-obvious parts of the code for future developers (including your future self).
-   **Process:**
    -   Add comments to explain the "why" of a piece of code, not the "what".
    -   Good comment: `// We use a Set here for faster lookups.`
    -   Bad comment: `// This is a loop that iterates over users.`

## 4. Test Locally

-   **Objective:** To catch bugs early and ensure the feature works as expected before deployment.
-   **Process:**
    -   Run the local development server (`npm run dev`).
    -   Manually test all acceptance criteria defined in the planning phase.
    -   Check the browser's developer console for any errors.
