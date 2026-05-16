# TaskFlow — Smart Task Management App

A full-stack task management web application with user authentication, CRUD operations, real-time updates, and a premium responsive UI.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?style=for-the-badge&logo=socketdotio&logoColor=white)

## Features

- **User Authentication** — Secure register/login with JWT tokens & bcrypt password hashing
- **Task CRUD** — Create, read, update, and delete tasks with full validation
- **Real-Time Updates** — Socket.IO broadcasts for instant sync across tabs
- **Kanban View** — Filter tasks by status (To Do / In Progress / Done)
- **Priority & Due Dates** — High/Medium/Low priority badges with overdue indicators
- **Search & Filter** — Search tasks, filter by priority, and sort by multiple criteria
- **Responsive Design** — Works beautifully on desktop, tablet, and mobile
- **Premium Dark UI** — Glassmorphism theme with animations and micro-interactions

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT + bcrypt |
| Real-time | Socket.IO |

## Getting Started

### Prerequisites

- Node.js (v16+)
- MongoDB (local or Atlas)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Pawarmithun232/Task-Management-App.git
cd Task-Management-App
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Create a `.env` file in the `backend/` directory:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=your_secret_key_here
```

4. Start the server:
```bash
npm start
```

5. Open `http://localhost:5000` in your browser.

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and get JWT token |
| GET | `/api/auth/me` | Get current user profile |

### Tasks (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks (with filters) |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

## Project Structure

```
Task-Management-App/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Task.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── tasks.js
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── app.js
│   │   ├── auth.js
│   │   └── tasks.js
│   └── index.html
├── .gitignore
└── README.md
```

## Author

**Pawarmithun232**

## License

This project is open source and available under the [MIT License](LICENSE).
