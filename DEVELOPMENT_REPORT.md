# QueueWise — Development and Submission Report

**Project:** QueueWise campus queue and wait-time tracker  
**Report date:** 14 December 2026  
**Source project:** `E:\QueueWise`

## Project summary

QueueWise is a React and Express application backed by MongoDB. It displays reports for five campus services, calculates a trend from recent reports, and marks reports stale after two hours. Accounts can be registered and used to submit reports. An admin account can access the admin page to delete reports.

## Implementation at a glance

- React/Vite client with dashboard, report form, login, registration, and admin pages.
- Express API with service summaries, reports, authentication, and health routes.
- Mongoose models for queue reports and users.
- bcrypt password hashing and JWT authentication middleware.
- Server and schema validation for queue report inputs.

## Verification status

The project README that existed in the source folder recorded previous syntax-check and client-build results for an earlier project state. The submitted source now includes authentication and admin features, and those earlier check counts do not describe this exact tree. I did not rerun tests or a production build while preparing this documentation.

## Code0 use record

**Verified Code0 activities in this work session: none.** Access to inspect the VS Code window was unavailable, so this report cannot confirm use of Code0 or independently substantiate the Code0-specific usage claims previously present in the project README. No invented prompts or outcomes are included.

The assignment asks for three to five Code0 activities. Complete this section from actual Code0 sessions before representing the requirement as met:

| Activity | Prompt/task used in Code0 | What Code0 contributed | Independent verification | Outcome |
|---|---|---|---|---|
| 1 | Record after actual use | Record the observed suggestion | Record files/behavior checked | Record actual result |
| 2 | Record after actual use | Record the observed suggestion | Record files/behavior checked | Record actual result |
| 3 | Record after actual use | Record the observed suggestion | Record files/behavior checked | Record actual result |
| 4 (optional) | Record after actual use | Record the observed suggestion | Record files/behavior checked | Record actual result |
| 5 (optional) | Record after actual use | Record the observed suggestion | Record files/behavior checked | Record actual result |

## Submission status

- README includes project overview, features, technologies, architecture, setup, run instructions, demo/screenshot status, and the Code0 report status.
- No screenshot, hosted demo, or deployment link was available in the supplied project folder.
- The project is not yet a Git repository in `E:\QueueWise`; a public GitHub repository link is therefore not available from the current source state.
