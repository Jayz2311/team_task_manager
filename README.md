# Team Task Manager

A task management web app with role-based access control (Admin/Member), project teams, task assignment, and progress tracking.

## Features

- Signup / Login
- Role-based access (Admin and Member)
- Project creation and team management
- Task creation, assignment, status updates
- Dashboard for task status, overdue tasks, and team overview

## Stack

- Node.js + Express
- Sequelize ORM
- PostgreSQL / SQLite compatible
- JWT authentication

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file at the project root:
   ```env
   DATABASE_URL=postgres://user:password@localhost:5432/team_task_manager
   JWT_SECRET=supersecret
   NODE_ENV=development
   PORT=4000
   CORS_ORIGIN=*
   ```
3. Initialize the database and start the app:
   ```bash
   npm install
   npm start
   ```
4. Open in browser: `http://localhost:4000`

## Railway Deployment

1. Connect this repository to Railway.
2. Add the PostgreSQL plugin.
3. Set Railway environment variables:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `NODE_ENV=production`
   - `CORS_ORIGIN=*`
   - `PORT` (optional, Railway assigns one automatically)
4. Add `railway.json` to the project root so Railway uses the Node build process.
5. Deploy the service.

Railway will use the existing `start` script from `package.json` to launch the app and the backend will connect to PostgreSQL via `DATABASE_URL`.

## API Endpoints

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/projects`
- `POST /api/projects`
- `POST /api/projects/:projectId/team`
- `GET /api/projects/:projectId/tasks`
- `POST /api/projects/:projectId/tasks`
- `PATCH /api/tasks/:taskId/status`
- `GET /api/dashboard`
