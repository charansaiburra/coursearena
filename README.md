# CourseArena

CourseArena is a full-stack learning and career preparation platform that brings courses, coding practice, assessments, and placement preparation into one application. I built this project to combine structured documentation-style tutorials with hands-on coding environments, quizzes, and placement prep.

---

## Features

- **Course Catalog & Structured Curriculum**: 75 technology courses organized into beginner, intermediate, and advanced topics. Includes reference-depth curricula for core subjects like HTML, CSS, JavaScript, Java, and Python.
- **Interactive Tutorial Workspace**: 3-column tutorial layout with a syllabus sidebar, in-course keyword search, code snippets, and inline "Try It Yourself" buttons.
- **Course Progress & Course-Specific Assessments**: Tracks completed lessons per student and provides a course-specific assessment quiz for each course with server-side scoring (70% passing threshold) and answer reviews.
- **Online Compiler (Monaco + Docker)**: In-browser code editor using Monaco Editor that executes Java and Python code inside isolated, non-networked Docker containers. Supports stdin input, compile errors, runtime error stack traces, and execution timeouts.
- **Practice Arena**: Dedicated modules for algorithmic coding challenges, SQL query execution, and technical multiple-choice quizzes.
- **Career Arena & ArenaPro**: Placement preparation mock tests, project interview sessions, and cohort-based learning paths.
- **CourseArena AI Assistant**: Floating drawer chat assistant that reads current lesson or compiler context to give hints. Includes answer key protection during active quizzes and safe fallback notices when no API key is set.
- **Authentication & Security**: Student registration, JWT token authentication, BCrypt password hashing, 6-digit verification code password reset, and user data isolation.
- **Light & Dark Theme**: Toggleable theme with custom CSS variables ensuring readable text contrast across light and dark modes.

---

## Technology Stack

### Frontend
- **Framework**: React.js (Vite)
- **Language**: JavaScript (ES6+)
- **Code Editor**: `@monaco-editor/react`
- **Icons & UI**: `lucide-react`, custom CSS design system
- **Routing**: `react-router-dom`

### Backend
- **Framework**: Java 21, Spring Boot 3.5
- **Security**: Spring Security, JWT (`jjwt`), BCrypt
- **Data Access**: Spring Data JPA, Hibernate ORM
- **API Docs**: SpringDoc OpenAPI / Swagger UI

### Database & Environment
- **Database**: H2 (File-based default for local development) / MySQL-compatible schema
- **Code Sandbox**: Docker Engine (`eclipse-temurin:21-jdk` and `python:3.12-slim` images)

---

## Architecture Overview

```
[ React.js Frontend (Vite) ]
          │  HTTP / REST (JSON + JWT Bearer Header)
          ▼
[ Spring Boot Backend (Port 8080) ]
     ├── Spring Security & JWT Auth Filter
     ├── Business Logic Services & REST Controllers
     ├── Spring Data JPA ──► [ H2 / MySQL Database ]
     ├── Docker Code Execution Service ──► [ Docker Sandbox Containers ]
     └── OpenAI Service Provider ──► [ AI Provider API ]
```

---

## Project Structure

```
coursearena/
├── backend/                        # Spring Boot Application
│   ├── src/main/java/com/coursearena/
│   │   ├── ai/                     # AI assistant controller & service
│   │   ├── arenapro/               # Cohort learning modules
│   │   ├── auth/                   # JWT auth, security, user details & password reset
│   │   ├── career/                 # Placement prep mock tests & interviews
│   │   ├── compiler/               # Online compiler endpoint & DTOs
│   │   ├── config/                 # SecurityConfig & CORS setup
│   │   ├── course/                 # Course model, repo & controller
│   │   ├── enrollment/             # Student enrollment logic
│   │   ├── lesson/                 # Lesson content & retrieval
│   │   ├── practice/               # Coding, SQL, MCQ & Assessment engines
│   │   ├── progress/               # Lesson completion tracking
│   │   └── user/                   # User entity & repository
│   ├── src/main/resources/
│   │   ├── application.yml         # Environment properties
│   │   └── data.sql                # Initial course catalog & lesson seed data
│   └── pom.xml                     # Maven dependencies
├── frontend/                       # React Single Page Application
│   ├── src/
│   │   ├── components/             # Reusable UI components & AI drawer
│   │   ├── context/                # AuthContext & ThemeContext
│   │   ├── pages/                  # Course, Lesson, Compiler, Practice & Career pages
│   │   ├── services/               # API fetch helper with JWT header handling
│   │   ├── App.jsx                 # App routing & layout
│   │   └── index.css               # Light/Dark design tokens
│   ├── package.json                # Frontend dependencies
│   └── vite.config.js              # Vite bundler configuration
├── database/
│   └── schema.sql                  # MySQL database schema DDL script
├── .env.example                    # Safe environment template
├── .gitignore                      # Git exclusion file
└── README.md                       # Documentation
```

---

## How to Run Locally

### Prerequisites
- **JDK 21** or later installed
- **Node.js** (v18+) and `npm` installed
- **Maven** installed (or Maven wrapper)
- **Docker Desktop** running (required for code execution in the online compiler)

### 1. Run the Backend

```bash
cd backend
mvn spring-boot:run
```

The Spring Boot backend will start at `http://localhost:8080`.

### 2. Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Open your browser and navigate to `http://localhost:5173`.

---

## Online Compiler Architecture

Code submitted through the browser IDE is sent to `POST /api/compiler/execute`. The backend `DockerCodeExecutionService`:
1. Verifies local Docker daemon availability.
2. Creates a temporary execution workspace directory with code files and optional `input.txt` stdin.
3. Spawns a non-networked Docker container (`--network none`, `--cpus 1.0`, `-m 256m`) running either JDK 21 or Python 3.12.
4. Enforces a 10-second timeout limit.
5. Captures `stdout.txt`, `compile_err.txt`, and `runtime_err.txt`, returning structured output or error stack traces to the frontend.

---

## AI Assistant Configuration

CourseArena includes a floating AI assistant (`CourseArenaAI.jsx`) available across lesson and compiler pages.

- **Configuration**: Set the `AI_API_KEY` environment variable before running the backend.
  ```bash
  export AI_API_KEY=your-openai-api-key-here
  ```
- **Fallback Handling**: If `AI_API_KEY` is not configured, the backend returns a clear status message (`"CourseArena AI is not configured yet..."`) without outputting fake responses.
- **Assessment Protection**: The AI service detects active quiz contexts and conceptual hint requests, refusing to reveal direct assessment answer keys.

---

## Authentication & Security

- **JWT Tokens**: Authentication requests (`POST /api/auth/login` and `POST /api/auth/register`) return a signed JWT token stored in client `localStorage`.
- **Password Hashing**: User passwords are encrypted using `BCryptPasswordEncoder`. Password fields are ignored during JSON serialization (`@JsonIgnore`).
- **Endpoint Authorization**: Unauthenticated users can view public course catalogs and compiler pages, but enrollment, progress tracking, and assessment submissions require a valid `Bearer` token.
- **Password Reset**: Generates a 6-digit verification code with a 15-minute expiration timestamp.

---

## Testing & Verification

The application includes automated integration tests and production build scripts.

```bash
# Run backend tests
cd backend
mvn clean test

# Run frontend build
cd frontend
npm run build

# Verify git diff formatting
cd ..
git diff --check
```

---

## Known Limitations

- **Docker Dependency**: The online compiler relies on a running local Docker daemon. If Docker Desktop is closed, the compiler returns a clear notification to start Docker.
- **AI Key Dependency**: Live AI responses require a valid OpenAI API key.
- **Payment Gateway**: Premium cohort enrollment workflows in ArenaPro currently mock payment confirmation.

---

## Future Improvements

- Container pooling to pre-warm Docker containers for faster cold-start compilation times.
- Additional compiler runtime containers for C, C++, and Go.
- Real SMTP integration for emailing password reset verification codes.
