import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Courses from './pages/Courses';
import LearningPaths from './pages/LearningPaths';
import PracticePage from './pages/PracticePage';
import CodingPracticePage from './pages/CodingPracticePage';
import SqlPracticePage from './pages/SqlPracticePage';
import McqPracticePage from './pages/McqPracticePage';
import QuizPracticePage from './pages/QuizPracticePage';
import CareerArenaPage from './pages/CareerArenaPage';
import CourseDetail from './pages/CourseDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import MyCourses from './pages/MyCourses';
import LessonViewer from './pages/LessonViewer';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Courses />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/learning-paths" element={<LearningPaths />} />

          {/* Practice Arena Routes */}
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/practice/coding" element={<CodingPracticePage />} />
          <Route path="/practice/coding/:slug" element={<CodingPracticePage />} />
          <Route path="/practice/sql" element={<SqlPracticePage />} />
          <Route path="/practice/sql/:slug" element={<SqlPracticePage />} />
          <Route path="/practice/mcq" element={<McqPracticePage />} />
          <Route path="/practice/quiz" element={<QuizPracticePage />} />
          <Route path="/practice/quiz/:quizId" element={<QuizPracticePage />} />

          <Route path="/career-arena" element={<CareerArenaPage />} />
          <Route path="/courses/:slug" element={<CourseDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route
            path="/my-courses"
            element={
              <ProtectedRoute>
                <MyCourses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses/:slug/lessons"
            element={
              <ProtectedRoute>
                <LessonViewer />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/courses" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
