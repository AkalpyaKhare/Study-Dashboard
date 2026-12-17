# FocusFlow — MERN Study Dashboard

A single-workspace study productivity app built with React, Node.js, Express and MongoDB. It intentionally has **no authentication, login, signup, JWT or user accounts**. Anyone who can access the app uses the same workspace and data.

## Features
- Overview with daily/weekly study totals and charts
- Create and delete subjects
- Create, complete and delete study tasks
- Log study sessions with duration and notes
- Weekly study activity chart
- 25-minute Pomodoro and 50-minute deep-focus timer
- Responsive dark dashboard UI

## Requirements
- Node.js 18+
- MongoDB Community Server or MongoDB Atlas

## Run locally

### 1. Backend
```bash
cd server
npm install
cp .env.example .env
```
Set `MONGODB_URI` in `.env` if you use MongoDB Atlas or a different local database.

```bash
npm run dev
```
API: `http://localhost:5000`

### 2. Frontend
In another terminal:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`.

If the API is hosted elsewhere, create `client/.env`:
```env
VITE_API_URL=https://your-api-domain.com/api
```

## API routes
| Method | Endpoint | Purpose |
|---|---|---|
| GET/POST | `/api/subjects` | List/create subjects |
| DELETE | `/api/subjects/:id` | Delete a subject |
| GET/POST | `/api/tasks` | List/create tasks |
| PATCH/DELETE | `/api/tasks/:id` | Update/delete tasks |
| GET/POST | `/api/sessions` | List/log study sessions |
| GET | `/api/dashboard` | Dashboard summary |
| GET | `/api/health` | API health check |

**Note:** This is a shared, unauthenticated workspace. Do not expose it publicly with sensitive data; anyone who can reach the API can read or modify its records.
