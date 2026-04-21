# 🛡️ CyberGuard — Cyber Awareness Game Platform

> A full-stack MERN application that trains users to recognize real-world cyber threats through interactive simulations, quizzes, and scenario-based gameplay.

---

## 🗂️ Project Structure

```
cyberguard/
├── package.json              ← Root (runs both client + server)
├── client/                   ← React Frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js            ← Router + providers
│   │   ├── index.js
│   │   ├── assets/
│   │   │   └── global.css    ← Global dark cyber theme
│   │   ├── context/
│   │   │   ├── AuthContext.js  ← JWT auth state
│   │   │   └── GameContext.js  ← Game engine state
│   │   ├── components/
│   │   │   └── layout/
│   │   │       ├── Navbar.js
│   │   │       ├── Navbar.module.css
│   │   │       └── MatrixBackground.js
│   │   ├── pages/
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   ├── DashboardPage.js
│   │   │   ├── GamePage.js
│   │   │   ├── Pages.js       ← Learn, Leaderboard, ChatSim, Tools, Profile, Admin
│   │   │   └── ...re-exports
│   │   └── utils/
│   │       └── api.js         ← Axios instance + all API calls
│   └── package.json
│
└── server/                   ← Node.js + Express Backend
    ├── server.js             ← Entry point
    ├── seed.js               ← Database seeder
    ├── .env                  ← Environment variables
    ├── config/
    │   └── db.js             ← MongoDB connection
    ├── models/
    │   ├── User.js           ← User schema (bcrypt)
    │   ├── Question.js       ← Question schema
    │   └── GameModels.js     ← Level, Score, Leaderboard
    ├── controllers/
    │   ├── authController.js
    │   ├── gameController.js
    │   └── userController.js  ← User, Leaderboard, Admin
    ├── routes/
    │   ├── auth.js
    │   ├── game.js
    │   ├── user.js
    │   ├── leaderboard.js
    │   └── admin.js
    ├── middleware/
    │   └── auth.js           ← JWT protect + adminOnly
    └── package.json
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### 1. Clone & Install

```bash
# Clone the repository
git clone <your-repo-url>
cd cyberguard

# Install all dependencies (root + server + client)
npm run install-all
```

Or install manually:
```bash
# Root
npm install

# Server
cd server && npm install

# Client
cd ../client && npm install
```

### 2. Configure Environment

Edit `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/cyberguard
JWT_SECRET=your_strong_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

For MongoDB Atlas:
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/cyberguard
```

### 3. Seed the Database

```bash
cd server
node seed.js
```

This creates:
- ✅ 10 game levels
- ✅ 30+ scenario questions across all levels
- ✅ Demo users: `demo/demo123` and `admin/admin123`

### 4. Run the App

```bash
# From root — runs both server and client concurrently
cd ..
npm run dev
```

Or separately:
```bash
# Terminal 1 — API server (port 5000)
cd server && npm run dev

# Terminal 2 — React client (port 3000)
cd client && npm start
```

Open: **http://localhost:3000**

---

## 🔐 Demo Credentials

| Role  | Username | Password  |
|-------|----------|-----------|
| User  | `demo`   | `demo123` |
| Admin | `admin`  | `admin123`|

---

## 🎮 Features

| Feature | Description |
|---------|-------------|
| **JWT Auth** | Register/login with bcrypt password hashing |
| **10 Levels** | Progressive unlock system based on score |
| **30+ Questions** | Real-world phishing, malware, social engineering scenarios |
| **Timer** | 30-second countdown per question |
| **Points System** | Score based on correctness + speed |
| **Instant Feedback** | Correct/wrong + detailed explanation |
| **Chat Simulation** | WhatsApp-style social engineering scenario |
| **Dashboard** | Score, accuracy, level progress, achievements |
| **Leaderboard** | Global ranking with badges |
| **Learning Module** | 10 real-world case studies |
| **Security Tools** | Password strength + email phishing detector |
| **Admin Panel** | User management, question CRUD, analytics |
| **Matrix Background** | Animated canvas with falling characters |
| **"Hacked" Screen** | Dramatic animation on wrong answers (HARD/EXPERT) |
| **Responsive** | Mobile-friendly design |

---

## 📡 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login & get JWT |
| GET  | `/api/auth/me` | Get current user |
| PUT  | `/api/auth/password` | Change password |

### Game
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/game/levels` | Get all levels with user status |
| GET | `/api/game/level/:id/questions` | Get questions for level |
| POST | `/api/game/answer` | Submit an answer |
| POST | `/api/game/level/:id/complete` | Complete a level |

### User
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/user/profile` | Get profile + stats |
| PUT | `/api/user/profile` | Update profile |
| GET | `/api/user/scores` | Get score history |

### Leaderboard
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/leaderboard` | Get global rankings |

### Admin (admin role required)
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/users` | List all users |
| DELETE | `/api/admin/users/:id` | Delete user |
| GET | `/api/admin/questions` | List all questions |
| POST | `/api/admin/questions` | Create question |
| PUT | `/api/admin/questions/:id` | Update question |
| DELETE | `/api/admin/questions/:id` | Delete question |
| GET | `/api/admin/analytics` | Get analytics |

---

## 🗄️ MongoDB Collections

- **users** — username, email, hashed password, role, totalScore, completedLevels, badges, stats
- **questions** — levelId, type, question, options, correct, explanation, visual, stats
- **levels** — levelNumber, name, description, type, difficulty, xpReward, unlockScore
- **scores** — userId, levelId, score, correct, total, timeTaken
- **leaderboards** — computed rankings (via User aggregation)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, React Router v6, Context API |
| Styling | CSS Modules, CSS Variables, Google Fonts |
| HTTP | Axios with interceptors |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Validation | express-validator |
| Notifications | react-toastify |
| Dev Tools | nodemon, concurrently |

---

## 🔒 Security Features

- Passwords hashed with bcrypt (12 salt rounds)
- JWT tokens with expiry
- Protected routes (middleware)
- Role-based access control (user/admin)
- Input validation on all endpoints
- CORS configured for local development

---

## 🚀 Production Deployment

### Backend (Railway, Render, Heroku)
1. Set environment variables (`MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`)
2. Deploy `server/` directory
3. Run `node seed.js` once to populate DB

### Frontend (Vercel, Netlify)
1. Update `client/src/utils/api.js` — set `REACT_APP_API_URL` to your backend URL
2. `cd client && npm run build`
3. Deploy the `build/` folder

---

## 📝 Adding New Questions

Use the Admin panel (`/admin`) or insert directly via MongoDB:

```javascript
{
  levelId: 3,
  type: "social",        // phishing|malware|social|wifi|qr|ransomware|mixed
  difficulty: "MEDIUM",  // EASY|MEDIUM|HARD|EXPERT
  question: "Your question text here...",
  options: ["Option A", "Option B", "Option C", "Option D"],
  correct: 1,            // 0-indexed
  explanation: "Why this is the correct answer...",
  points: 120
}
```

---

*Built with the MERN stack — MongoDB, Express.js, React.js, Node.js*
