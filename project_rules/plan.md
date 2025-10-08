# Project Workflow: Planning

This document outlines the standard process for planning new features or development sprints.

## 1. Analyze Requirements

-   **Objective:** Before writing any code, clearly understand the "why" behind a feature.
-   **Process:**
    -   Review the high-level goals in the `memory/docs/product_requirements.md` document.
    -   Define the specific user stories. Who is this feature for? What problem does it solve for them?
    -   Identify the acceptance criteria. How do we know when the feature is done and working correctly?

## 2. Break Into Sub-tasks

-   **Objective:** Decompose large, abstract features into small, concrete, and actionable tasks.
-   **Process:**
    -   Identify all components that need to be created or modified (e.g., UI components, pages, API endpoints, database tables).
    -   Create a task for each piece of work. For example, "Create the `CompanyApprovalButton` component" is a better task than "Build the admin dashboard".
    -   Update the `memory/tasks/tasks_plan.md` with the new, detailed tasks.

## 3. Estimate Effort & Prioritize

-   **Objective:** To create a realistic timeline and ensure the team is working on the most valuable features first.
-   **Process:**
    -   Provide a rough effort estimate for each sub-task (e.g., using T-shirt sizes: S, M, L).
    -   Identify any dependencies between tasks.
    -   Prioritize the list of tasks based on a balance of business value, user impact, and development effort.
