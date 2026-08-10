# CourseArena 2.0 MVP

CourseArena 2.0 is a production-quality, full-stack learning platform designed for students, software engineers, and job seekers to explore course catalogs, enroll in interactive courses, study text-based lessons, track lesson completion, and view personalized learning analytics via a student dashboard.

---

## 🌟 Features & Highlights

- **User Authentication & JWT Security**: Secure registration, login, and bearer JWT token handling.
- **Course Catalog**: Published course discovery, detail view, search filtering, and slug-based routing.
- **Course Enrollment**: Idempotent student course enrollment gating access to course materials.
- **Text-Based Lessons**: Enrolled student lesson viewer with syllabus navigation and progress tracking.
- **Lesson Completion & Progress**: Real-time lesson marking, idempotent completion, and percentage calculation.
- **Student Dashboard**: Overview metrics including total enrolled courses, completed lessons, and course progress bars.
- **Responsive Modern UI**: Modern dark-theme glassmorphism frontend built with React & Vite.
- **Swagger / OpenAPI 3.0 Documentation**: Live API discovery and JWT Bearer authorization testing interface.

---

## 🚀 Technology Stack

### Backend
- **Language & Runtime**: Java 25
- **Framework**: Spring Boot 3.5.16
- **Security**: Spring Security, JWT (io.jsonwebtoken 0.12.7)
- **Persistence**: Spring Data JPA, Hibernate, H2 Database (Dev), MySQL Connector (Production ready)
- **API Documentation**: SpringDoc OpenAPI 2.8.17 (Swagger UI)
- **Testing**: JUnit 5, Spring Security Test, MockMvc (32 Integration Tests)

### Frontend
- **Framework**: React 18, Vite
- **Routing**: React Router DOM v6
- **Styling**: Custom Modern Vanilla CSS (Glassmorphism, Dark Theme Design System, CSS Variables)
- **Icons**: Lucide React

---

## 📁 Repository Structure

```text
coursearena/
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions CI workflow
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/coursearena/
│   │   │   │   ├── auth/          # User entity, JwtService, AuthController
│   │   │   │   ├── config/        # SecurityConfig, CORS, OpenAPI setup
│   │   │   │   ├── course/        # Course entity, service, controller
│   │   │   │   ├── dashboard/     # Student dashboard DTOs, service, controller
│   │   │   │   ├── enrollment/    # Enrollment entity, service, controller
│   │   │   │   ├── lesson/        # Lesson entity, service, controller
│   │   │   │   ├── progress/      # LessonProgress entity, service, controller
│   │   │   │   └── user/          # UserRepository, CustomUserDetailsService
│   │   │   └── resources/
│   │   │       ├── application.yml
│   │   │       └── data.sql       # H2 dev seed data
│   │   └── test/java/com/coursearena/ # Integration tests for all modules
│   └── pom.xml
├── database/
│   ├── schema.sql                 # MySQL reference schema
│   └── seed.sql                   # MySQL initial seed data
├── frontend/
│   ├── src/
│   │   ├── components/            # Navbar, Footer, CourseCard, ProgressBar, ProtectedRoute
│   │   ├── context/               # AuthContext (JWT & User state management)
│   │   ├── pages/                 # Courses, CourseDetail, LessonViewer, Dashboard, Login, Register
│   │   ├── services/              # Centralized API fetch helper
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## 🔐 Authentication Flow

1. User registers via `POST /api/auth/register` or logs in via `POST /api/auth/login`.
2. Backend returns JSON with `accessToken` (JWT token) and `user` profile details.
3. Frontend stores JWT token securely in `localStorage` and attaches `Authorization: Bearer <token>` header to all subsequent API requests.
4. `GET /api/auth/me` validates the token and restores student session on page reload.

---

## 🔌 API Endpoints Summary

### Authentication
- `POST /api/auth/register`: Register new student account
- `POST /api/auth/login`: Authenticate student and get JWT token
- `GET /api/auth/me`: Retrieve current user profile (JWT protected)

### Course Catalog
- `GET /api/courses`: List published courses
- `GET /api/courses/{slug}`: Get course details by slug

### Enrollments
- `GET /api/enrollments`: List current user enrollments (JWT protected)
- `POST /api/enrollments`: Enroll current user in a course (JWT protected)

### Lessons
- `GET /api/courses/{slug}/lessons`: List course lessons (Requires enrollment)
- `GET /api/courses/{slug}/lessons/{lessonId}`: Get lesson detail (Requires enrollment)

### Progress & Dashboard
- `POST /api/courses/{slug}/lessons/{lessonId}/complete`: Mark lesson completed (Requires enrollment)
- `GET /api/courses/{slug}/progress`: Get course completion metrics (Requires enrollment)
- `GET /api/dashboard`: Get comprehensive student dashboard overview (JWT protected)

---

## ⚙️ Environment Variables

### Backend Configuration
- `DB_URL`: JDBC Database URL (Default: H2 file database `jdbc:h2:file:./data/coursearena`)
- `DB_USERNAME`: Database username (Default: `sa`)
- `DB_PASSWORD`: Database password (Default: empty)
- `JWT_SECRET`: Secret key for signing JWT tokens (Must be configured in production)
- `JWT_EXPIRATION_MS`: Token validity duration in milliseconds (Default: `86400000` = 24 hrs)

### Frontend Configuration
- `VITE_API_BASE_URL`: Backend API base URL (Default: `http://localhost:8080/api`)

---

## 🛠️ How to Run Locally

### 1. Run Backend Server

```bash
cd backend
mvn clean spring-boot:run
```
- API will be accessible at: `http://localhost:8080/api`
- Swagger UI Documentation: `http://localhost:8080/swagger-ui.html`

### 2. Run Frontend Web App

```bash
cd frontend
npm install
npm run dev
```
- Web Application will be accessible at: `http://localhost:5173`

---

## 🧪 Running Tests

### Backend Test Suite

```bash
cd backend
mvn clean test
```

### Frontend Build Verification

```bash
cd frontend
npm run build
```

---

## 🛠️ CI/CD

Automated testing is configured using GitHub Actions (`.github/workflows/ci.yml`), executing Java 25 Maven tests and Node.js frontend builds on every commit to main/feature branches.
