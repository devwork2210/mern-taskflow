# MERN Taskflow

Production-style full-stack task management API + web client.

## Why this exists
Demonstrates end-to-end MERN skills: auth, CRUD, validation, pagination, and a clean React UI—without depending on company code.

## Stack
- **Frontend:** React + Vite + Tailwind
- **Backend:** Node.js + Express
- **Database:** MongoDB + Mongoose
- **Auth:** JWT (access token)

## Features
- Register / login
- Create, update, delete, filter tasks
- Status workflow: `todo` → `in_progress` → `done`
- Protected routes
- Input validation + consistent error shapes

## Quick start
```bash
# API
cd server
cp .env.example .env
npm install
npm run dev

# Web
cd ../client
npm install
npm run dev
```

## API overview
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/tasks` | Yes | List tasks |
| POST | `/api/tasks` | Yes | Create task |
| PATCH | `/api/tasks/:id` | Yes | Update task |
| DELETE | `/api/tasks/:id` | Yes | Delete task |

## Status
Active demo · safe for public GitHub
