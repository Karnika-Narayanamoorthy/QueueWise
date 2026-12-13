# QueueWise

QueueWise is a campus queue and wait-time tracker. Students can view recent reports for campus services, sign in to submit queue updates, and administrators can remove reports.

## Features

- Dashboard summaries for cafeteria, library help desk, student office, health center, and IT support.
- Estimated wait times, five-report trend comparisons, and a stale-data warning after two hours.
- Recent reports with service filtering.
- Account registration and sign-in using bcrypt password hashing and JWT sessions.
- Authenticated report submission and an admin-only report management page.
- Server-side validation in the API and Mongoose schema.
- Health endpoint reports MongoDB connection status.
- Responsive React interface with loading and error feedback.

## Technologies

- Client: React, Vite, React Router, JavaScript, CSS.
- Server: Node.js, Express, Mongoose, MongoDB.
- Authentication: bcryptjs and JSON Web Tokens.

## Architecture

The React client calls the Express JSON API through a single API helper. Express routes delegate to controllers, which validate requests and use Mongoose models to read and write MongoDB documents. JWT middleware protects report creation and admin deletion. The service summary endpoint computes trend and stale status on the server.

```text
Browser (React + Vite)
  └── /api requests → Express routes → controllers → Mongoose → MongoDB
                          └── JWT middleware for protected actions
```

## Requirements

- Node.js 18 or newer
- MongoDB local instance or MongoDB connection string

## Setup

From the repository root:

```sh
npm run install:all
```

Copy `.env.example` to `server/.env`. Set a strong, unique `JWT_SECRET`, your MongoDB URI, and the admin seed values before using the admin account. Do not commit `server/.env` or real credentials.

Example local settings:

```env
MONGO_URI=mongodb://localhost:27017/queuewise
PORT=5000
CORS_ORIGINS=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES=7d
ADMIN_NAME=QueueWise Admin
ADMIN_EMAIL=admin@example.test
ADMIN_PASS=replace-with-a-strong-password
```

Create the initial admin account once MongoDB is running:

```sh
npm run seed:admin --prefix server
```

## Run the application

Open two terminals at the repository root:

```sh
npm run dev:server
```

```sh
npm run dev:client
```

Open [http://localhost:5173](http://localhost:5173). Register a regular account to submit reports. Sign in using the admin account configured for the seed script to manage reports at `/admin`.

For a production client build, run `npm run build:client`. The API can be started with `npm run start:server`.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API and database health |
| GET | `/api/services/summary` | Public | Latest service reports, trend, and stale state |
| GET | `/api/reports` | Public | Recent reports, with optional `serviceId` and `limit` query parameters |
| POST | `/api/reports` | Signed in | Create a queue report |
| POST | `/api/auth/register` | Public | Register an account |
| POST | `/api/auth/login` | Public | Sign in and receive a JWT |
| GET | `/api/auth/me` | Signed in | Return the current account |
| DELETE | `/api/reports/:id` | Admin | Delete a report |

## Screenshots and demonstration

No screenshots or hosted demonstration are included in this repository yet. Add screenshots here after capturing the running application, or link a short demo recording and hosted instance when available.

## Testing and verification status

The project folder's prior development notes report JavaScript syntax checks and a Vite production build. Those checks were not rerun while preparing this submission. Database-backed flows and deployment are not verified as part of this documentation update.

## AI development experience and Code0 activity report

The submitted project contains AI-generated development notes, but this preparation session could not independently confirm the listed Code0 interactions. The VS Code window was not available for inspection, and no Code0 session record was accessible. To keep this report accurate, no prompts, recommendations, or Code0-assisted outcomes are attributed as completed activities.

**Code0 activities verified for this submission: 0.** The requested 3–5 activity log remains to be completed with actual Code0 sessions. For each activity, record the task and prompt, Code0's contribution, what you checked independently, and the resulting change. Suitable project tasks include reviewing the auth flow, tracing API request handling, checking Mongoose validation, debugging dashboard data loading, and reviewing admin-only access.

## Security and limitations

- Set unique production values for `JWT_SECRET` and admin seed credentials; the example values are placeholders for local setup only.
- The application has no rate limiting or spam protection.
- Queue reports are user-submitted estimates, not live sensor data.
- The trend is a simple comparison against the average of up to four earlier reports.
- A deployment needs a MongoDB service and matching `CORS_ORIGINS` configuration.

