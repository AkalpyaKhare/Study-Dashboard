# FocusFlow — Study Productivity Dashboard

A full-stack study productivity tracker built with the **MERN stack**. FocusFlow provides a centralized workspace to manage study tasks, organize subjects, track focus sessions, and monitor productivity through analytics.

## ✨ Features

- **Dashboard Analytics:** Track daily and weekly study hours.
- **Subject Management:** Add, organize, and delete subjects.
- **Task Manager:** Create, complete, and delete study tasks.
- **Focus Timer:** 25-minute Pomodoro and 50-minute Deep Work modes.
- **Session Tracking:** Save study durations with custom notes.
- **Dark UI:** Responsive, distraction-free interface.

## 🛠️ Tech Stack

- **Frontend:** React, Vite, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **API:** RESTful APIs

## 📁 Project Structure

```text
FocusFlow/
├── client/       # React frontend
├── server/       # Express backend
└── README.md
```

## 🚀 Installation

**1. Clone the repository**
```bash
git clone <YOUR_REPOSITORY_URL>
cd FocusFlow
```

**2. Start the backend**
```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Configure your MongoDB URI in `server/.env`.

**3. Start the frontend**

In a new terminal:
```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard` | Dashboard analytics |
| GET, POST | `/api/subjects` | Fetch and create subjects |
| DELETE | `/api/subjects/:id` | Delete subject |
| GET, POST | `/api/tasks` | Fetch and create tasks |
| PATCH, DELETE | `/api/tasks/:id` | Update and delete tasks |
| GET, POST | `/api/sessions` | Fetch and save sessions |
| GET | `/api/health` | Server health check |

## 🔒 Note

FocusFlow currently uses a shared, unauthenticated workspace. All visitors access the same data. Authentication is required before using it with private information in a public deployment.

---

**FocusFlow — Plan Better. Focus Deeper. Learn Consistently.**
