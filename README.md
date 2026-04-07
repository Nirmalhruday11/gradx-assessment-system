# 🎓 GradX — Online Assessment & Assignment Evaluation System

A full-stack web application for conducting online exams, auto-grading student submissions, and evaluating assignments. Built for faculty and students with real-time anti-malpractice detection, AI question generation, and multi-question-type support.

---

## ✨ Features

### 👨‍🏫 Faculty (Teacher) Dashboard
- Create and manage assessments with custom deadlines and max marks
- **AI Question Generation** — generate MCQ, True/False, Short Answer, or Coding questions by topic using Gemini AI
- Manually add questions with full customization
- View all student submissions with live status (`STARTING`, `SUBMITTED`, `EVALUATED`)
- Evaluate student work question-by-question with inline feedback
- Analytics charts: marks spread and assessment status overview

### 👨‍🎓 Student Dashboard
- View active and past assessments
- Take timed exams with a countdown timer
- **Anti-Malpractice System**: detects tab switching, window blur, and copy/paste attempts (auto-submits after 3 violations)
- Real-time auto-save every 30 seconds
- Support for all question types:
  - **MCQ** — single correct option
  - **True/False** — binary choice
  - **Short Answer** — text response with keyword-based auto-grading
  - **Coding** — Monaco code editor with live test case execution (Java, Python, C++)
- View evaluated results and feedback

### 🔐 Authentication
- JWT-based login and registration
- Role-based access control: `STUDENT` vs `TEACHER`
- Secure routes on both frontend and backend

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, TailwindCSS, Framer Motion |
| **Backend** | Spring Boot 3, Java 17, Maven |
| **Database** | Firebase Firestore (via emulator locally) |
| **Auth** | JWT (JSON Web Tokens) |
| **AI** | Google Gemini API |
| **Code Editor** | Monaco Editor (`@monaco-editor/react`) |
| **Charts** | Recharts |

---

## 📁 Project Structure

```
assessment-system-master/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── pages/           # LoginPage, SignupPage, TeacherDashboard,
│   │   │                    # StudentDashboard, AssignmentPage,
│   │   │                    # EvaluationPage, ResultPage
│   │   ├── context/         # AuthContext (JWT + user state)
│   │   └── services/        # Axios API client
│   └── nginx.conf           # Production nginx config
│
├── server/                  # Spring Boot backend
│   └── src/main/java/com/example/assessment/
│       ├── controllers/     # REST API endpoints
│       ├── services/        # Business logic
│       ├── models/          # Firestore data models
│       ├── security/        # JWT filter, WebSecurityConfig
│       ├── config/          # FirebaseConfig
│       └── dto/             # Request/Response DTOs
│
├── LaunchSystem.bat         # One-click local launcher
├── firebase.json            # Emulator configuration
└── render.yaml              # Render.com deployment config
```

---

## 🚀 Getting Started (Local)

### Prerequisites

- **Node.js** v18+ and npm
- **Java 17+** (JDK)
- **Firebase CLI**: `npm install -g firebase-tools`
- A **Google Gemini API Key** (for AI question generation)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/assessment-system.git
cd assessment-system
```

### 2. Configure Environment

**Backend** — create `server/src/main/resources/firebase-service-account.json` with your Firebase service account credentials (download from Firebase Console → Project Settings → Service Accounts).

**Frontend** — create `client/.env`:
```
VITE_API_BASE_URL=http://localhost:8080/api
```

**Backend** `server/src/main/resources/application.properties` (already present — update as needed):
```properties
gemini.api.key=YOUR_GEMINI_API_KEY
jwt.secret=YOUR_JWT_SECRET
```

### 3. One-Click Launch (Windows)

Double-click **`LaunchSystem.bat`** — it will start all 3 services automatically:

| Service | URL |
|---------|-----|
| React Frontend | http://localhost:3000 |
| Spring Boot API | http://localhost:8080 |
| Firestore Emulator UI | http://localhost:4000 |

### 4. Manual Launch

```bash
# Terminal 1 — Firebase Emulator
firebase emulators:start --only firestore --project demo-dev-project

# Terminal 2 — Spring Boot Backend
cd server
set FIRESTORE_EMULATOR_HOST=localhost:8090
./mvnw spring-boot:run

# Terminal 3 — React Frontend
cd client
npm install
npm run dev
```

---

## 🌐 Network Access (Same Wi-Fi)

Once running, other devices on the same network can access the app at:
```
http://<YOUR_LOCAL_IP>:3000
```

To expose publicly via tunnel:
```bash
npx localtunnel --port 3000
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and receive JWT |

### Assignments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/assignments` | List all assignments |
| POST | `/api/assignments/create` | Create new assignment |
| GET | `/api/assignments/{id}` | Get assignment by ID |

### Questions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/questions/assignment/{id}` | Get questions for assignment |
| POST | `/api/questions/create` | Create question manually |
| POST | `/api/questions/generate-and-save` | AI-generate questions |
| DELETE | `/api/questions/{id}` | Delete question |

### Submissions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/submissions/start` | Start an assessment session |
| POST | `/api/submissions/submit` | Submit or auto-save answers |
| GET | `/api/submissions/student/{id}` | Get student's submissions |
| GET | `/api/submissions/assignment/{id}` | Get assignment submissions |

### Grading
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/grading/submit` | Grade a question response |

---

## 🛡️ Anti-Malpractice System

The exam interface actively monitors for:
- **Tab switching** — detected via `visibilitychange` event
- **Window blur** — detected via `blur` event  
- **Copy/Paste/Print shortcuts** — blocked via `keydown` interception
- **Right-click context menu** — disabled during exam

After **3 violations**, the exam is automatically submitted.

---

## 📦 Deployment (Render.com)

See `render.yaml` for the deployment configuration. The backend is a standard Spring Boot web service. The frontend can be deployed as a static site or via Docker with the included `nginx.conf`.

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.
