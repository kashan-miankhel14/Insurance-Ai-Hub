# Project Workflow: Debugging

This document outlines the standard process for debugging issues in the application.

## 1. Check Logs

-   **Objective:** To gather data and error messages to understand the root cause of a problem.
-   **Process:**
    -   **Frontend Issues:** Open the browser's developer tools and inspect the **Console** tab for any JavaScript errors, failed network requests, or warning messages.
    -   **Backend/Database Issues:**
        -   Go to the Supabase Dashboard for your project.
        -   Use the **Log Explorer** to view real-time logs from the API, database, and any serverless functions.
        -   Filter the logs to find specific error messages or inspect the details of a failed request.

## 2. Validate Against Requirements

-   **Objective:** To confirm whether the issue is a bug or a misunderstanding of the intended functionality.
-   **Process:**
    -   Review the relevant user story and acceptance criteria in `memory/docs/product_requirements.md` or `memory/tasks/tasks_plan.md`.
    -   Confirm that the application's actual behavior deviates from the documented expected behavior.

## 3. Isolate the Problem

-   **Objective:** To narrow down the source of the issue.
-   **Process:**
    -   Try to reproduce the bug consistently.
    -   If possible, create a minimal test case that triggers the bug.
    -   Use `console.log` statements or the debugger to trace the flow of data and identify where the state becomes incorrect.

## 4. Suggest Fixes with Explanation

-   **Objective:** To propose a clear and well-reasoned solution.
-   **Process:**
    -   Once the root cause is identified, outline the proposed code changes.
    -   Explain *why* the proposed change will fix the issue and what impact it might have on other parts of the application.
    -   Reference the logs or specific observations that led to this conclusion.
