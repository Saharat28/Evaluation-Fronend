import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import AdminEvaluations from './pages/AdminEvaluations';
import AdminEvaluationDetail from './pages/AdminEvaluationDetail';
import EvaluatorEvaluations from './pages/EvaluatorEvaluations';
import EvaluatorAssignments from './pages/EvaluatorAssignments';
import EvaluateeEvaluations from './pages/EvaluateeEvaluations';
import EvaluatorScoring from './pages/EvaluatorScoring';
import EvaluateeDetail from './pages/EvaluateeDetail';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );

  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/home" />;

  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-grow container mx-auto px-4 py-8">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route path="/home" element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              } />

              <Route path="/admin/evaluations" element={
                <ProtectedRoute roles={['ADMIN']}>
                  <AdminEvaluations />
                </ProtectedRoute>
              } />

              <Route path="/admin/evaluations/:id" element={
                <ProtectedRoute roles={['ADMIN']}>
                  <AdminEvaluationDetail />
                </ProtectedRoute>
              } />

              <Route path="/evaluator/evaluations" element={
                <ProtectedRoute roles={['EVALUATOR']}>
                  <EvaluatorEvaluations />
                </ProtectedRoute>
              } />

              <Route path="/evaluator/evaluations/:id" element={
                <ProtectedRoute roles={['EVALUATOR']}>
                  <EvaluatorAssignments />
                </ProtectedRoute>
              } />

              <Route path="/evaluator/assignment/:id" element={
                <ProtectedRoute roles={['EVALUATOR']}>
                  <EvaluatorScoring />
                </ProtectedRoute>
              } />

              <Route path="/me/evaluations" element={
                <ProtectedRoute roles={['EVALUATEE']}>
                  <EvaluateeEvaluations />
                </ProtectedRoute>
              } />

              <Route path="/me/evaluations/:id" element={
                <ProtectedRoute roles={['EVALUATEE']}>
                  <EvaluateeDetail />
                </ProtectedRoute>
              } />

              <Route path="/" element={<Navigate to="/home" />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
