# TaskMaster API

A REST API for a project management app. Users sign up, log in, and manage their own **projects**, and each project has **tasks** with a status. Every route checks ownership, so a user can only see and change their own projects and tasks.

Built with **Node, Express, MongoDB (Mongoose), bcrypt, and JWT**.

## Features

- Register and log in with a hashed password (bcrypt) and get a JWT token
- Full CRUD for projects, scoped to the logged-in user
- Full CRUD for tasks inside a project, with status `To Do`, `In Progress`, or `Done`
- Ownership checks on every route:
  - no token or a bad token: **401**
  - someone else's project or task: **403**
  - bad id or missing item: **404**
- Deleting a project also deletes its tasks
- Hashed passwords are never sent back in responses

## Setup

```bash
git clone https://github.com/DimsuCodes/TaskMaster-API.git
cd TaskMaster-API/backend
npm install
```

Make a `.env` file in `backend` (see `.env.example`):

```
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/taskmaster
JWT_SECRET=any-long-random-string
PORT=3001
```

Start the server:

```bash
npm run dev     # with nodemon
npm start       # without nodemon
```

You should see `🌍 Now listening on localhost:3001`.

## Folder Structure

```
backend/
  config/connection.js      MongoDB connection
  models/                   User, Project, Task
  routes/index.js           mounts /api
  routes/api/               userRoutes, projectRoutes, taskRoutes
  utils/auth.js             authMiddleware + signToken (JWT)
  utils/ownership.js        findOwnedProject helper (404 / 403)
  server.js
```

## API Endpoints

All project and task routes need this header:

```
Authorization: Bearer <token>
```

### Users

| Method | Route | Body | What it does |
|---|---|---|---|
| POST | `/api/users/register` | `username`, `email`, `password` | Create an account, returns a token |
| POST | `/api/users/login` | `email`, `password` | Log in, returns a token |

### Projects

| Method | Route | Body | What it does |
|---|---|---|---|
| GET | `/api/projects` | | Get all of **my** projects |
| GET | `/api/projects/:id` | | Get one project (owner only) |
| POST | `/api/projects` | `name`, `description` | Create a project |
| PUT | `/api/projects/:id` | `name`, `description` | Update a project (owner only) |
| DELETE | `/api/projects/:id` | | Delete a project and its tasks (owner only) |

### Tasks

| Method | Route | Body | What it does |
|---|---|---|---|
| GET | `/api/projects/:projectId/tasks` | | Get all tasks in my project |
| POST | `/api/projects/:projectId/tasks` | `title`, `description`, `status` | Add a task to my project |
| PUT | `/api/tasks/:taskId` | `title`, `description`, `status` | Update a task (project owner only) |
| DELETE | `/api/tasks/:taskId` | | Delete a task (project owner only) |

`status` must be `To Do`, `In Progress`, or `Done` (default is `To Do`).

## How Ownership Works

- **Projects** store the `user` who created them. Before reading, updating, or deleting, the API checks that `project.user` matches the logged-in user.
- **Tasks** belong to a project, not directly to a user. So for task routes, the API loads the task's parent project and checks that **the project's owner** is the logged-in user.
- On create and update, only the allowed fields are copied from the request body, so nobody can change a project's owner or move a task to someone else's project.

## Testing (Postman)

I tested with two users, A and B:

| Test | Expected | Result |
|---|---|---|
| Any project or task route with no token | 401 | ✅ |
| A creates a project and tasks | 201 | ✅ |
| B lists projects (doesn't see A's) | 200 `[]` | ✅ |
| B gets, updates, or deletes A's project | 403 | ✅ |
| B lists or adds tasks in A's project | 403 | ✅ |
| B updates or deletes A's task | 403 | ✅ |
| A updates task status to `Done` | 200 | ✅ |
| Invalid status like `Nope` | 400 | ✅ |
| Project or task with an invalid id | 404 | ✅ |
| A deletes a project, its tasks are gone too | 200, then 404 | ✅ |

## What I Reused

The auth part (User model with bcrypt, `authMiddleware`, `signToken`, register and login) comes from my Secure Web Portal lab in module 14. TaskMaster extends that owner check from one level (user → bookmark) to two levels (user → project → task).
