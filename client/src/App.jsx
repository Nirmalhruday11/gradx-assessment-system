import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import AssignmentPage from './pages/AssignmentPage';
import EvaluationPage from './pages/EvaluationPage';
import ResultPage from './pages/ResultPage';
import { Toaster } from 'react-hot-toast';

const ProtectedRoute = ({ children, role }) => {
    const { user, loading } = useAuth();
    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (role && user.role !== role) return <Navigate to="/" />;
    return children;
};

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
          <Toaster position="top-right" toastOptions={{
            style: {
              background: '#1e293b',
              color: '#fff',
              border: '1px solid #334155',
            },
          }} />
          <Navbar />
          <div className="flex-grow flex items-center justify-center p-4">
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                
                <Route path="/student-dashboard" element={
                    <ProtectedRoute role="STUDENT">
                        <StudentDashboard />
                    </ProtectedRoute>
                } />
                <Route path="/assignment/:id" element={
                    <ProtectedRoute role="STUDENT">
                        <AssignmentPage />
                    </ProtectedRoute>
                } />
                <Route path="/results/:id" element={
                  <ProtectedRoute role="STUDENT">
                      <ResultPage />
                  </ProtectedRoute>
                } />
                
                <Route path="/teacher-dashboard" element={
                    <ProtectedRoute role="TEACHER">
                        <TeacherDashboard />
                    </ProtectedRoute>
                } />
                <Route path="/evaluate/:submissionId" element={
                    <ProtectedRoute role="TEACHER">
                        <EvaluationPage />
                    </ProtectedRoute>
                } />

                <Route path="*" element={<Navigate to="/login" />} />
            </Routes>
          </div>
      </div>
    </AuthProvider>
  )
}

export default App
