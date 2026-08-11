<div align="center">

# MERN Taskflow

**Production-style task app** — JWT auth, CRUD, validation, and a React client.

[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)

</div>

End-to-end MERN sample for senior full-stack review: auth, protected routes, consistent errors, and a clean Tailwind UI. Public architecture only — no client/company code.

```
mern-taskflow/
├── server/     Express + MongoDB + JWT
└── client/     React + Vite + Tailwind
```

## Auth gate

```js
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  req.userId = payload.sub;
  next();
}
```

## Features
- Register / login with JWT
- Create, update, delete, filter tasks
- Status workflow: `todo` → `in_progress` → `done`
- Protected routes + input validation

## Quick start

```bash
cd server && cp .env.example .env && npm install && npm run dev
cd ../client && npm install && npm run dev
```

## API

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/auth/register` | No | Create account |
| `POST` | `/api/auth/login` | No | Login |
| `GET` | `/api/tasks` | Yes | List tasks |
| `POST` | `/api/tasks` | Yes | Create task |
| `PATCH` | `/api/tasks/:id` | Yes | Update task |
| `DELETE` | `/api/tasks/:id` | Yes | Delete task |
