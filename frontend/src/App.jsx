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
import CompilerPage from './pages/CompilerPage';
import CareerArenaPage from './pages/CareerArenaPage';
import CareerCategoryPage from './pages/CareerCategoryPage';
import CareerCompanyPage from './pages/CareerCompanyPage';
import CareerMockTestsPage from './pages/CareerMockTestsPage';
import CareerProgressPage from './pages/CareerProgressPage';
import ProjectInterviewPage from './pages/ProjectInterviewPage';
import InterviewSessionPage from './pages/InterviewSessionPage';
import CareerAttemptsPage from './pages/CareerAttemptsPage';
import CourseDetail from './pages/CourseDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';
import MyCourses from './pages/MyCourses';
import LessonViewer from './pages/LessonViewer';
import Dashboard from './pages/Dashboard';
import ArenaProPage from './pages/ArenaProPage';
import ArenaProDetail from './pages/ArenaProDetail';
import ArenaProDashboard from './pages/ArenaProDashboard';

import CourseArenaAI from './components/CourseArenaAI';

function App() {
  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Courses />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/learning-paths" element={<LearningPaths />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />

          {/* Practice Arena Routes */}
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/practice/coding" element={<CodingPracticePage />} />
          <Route path="/practice/coding/:slug" element={<CodingPracticePage />} />
          <Route path="/practice/sql" element={<SqlPracticePage />} />
          <Route path="/practice/sql/:slug" element={<SqlPracticePage />} />
          <Route path="/practice/mcq" element={<McqPracticePage />} />
          <Route path="/practice/quiz" element={<QuizPracticePage />} />
          <Route path="/practice/quiz/:quizId" element={<QuizPracticePage />} />

          {/* Online Compiler Route */}
          <Route path="/compiler" element={<CompilerPage />} />

          {/* Career Arena V3 Routes */}
          <Route path="/career" element={<CareerArenaPage />} />
          <Route path="/career/category/:category" element={<CareerCategoryPage />} />
          <Route path="/career/company/:company" element={<CareerCompanyPage />} />
          <Route path="/career/mock-tests" element={<CareerMockTestsPage />} />
          <Route path="/career/progress" element={<CareerProgressPage />} />
          <Route path="/career/project-interview" element={<ProjectInterviewPage />} />
          <Route path="/career/interview-session" element={<InterviewSessionPage />} />
          <Route path="/career/attempts" element={<CareerAttemptsPage />} />

          {/* ArenaPro Routes */}
          <Route path="/arenapro" element={<ArenaProPage />} />
          <Route path="/arenapro/courses/:id" element={<ArenaProDetail />} />
          <Route
            path="/arenapro/dashboard"
            element={
              <ProtectedRoute>
                <ArenaProDashboard />
              </ProtectedRoute>
            }
          />

          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Course Details */}
          <Route path="/courses/:slug" element={<CourseDetail />} />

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
      <CourseArenaAI />
    </div>
  );
}

export default App;
