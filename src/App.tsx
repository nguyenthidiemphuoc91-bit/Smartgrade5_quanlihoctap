import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';
import { Layout } from './components/Layout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import LearningCenter from './pages/LearningCenter';
import Assignments from './pages/Assignments';
import AssignmentDetail from './pages/AssignmentDetail';
import Tests from './pages/Tests';
import TestRunner from './pages/TestRunner';
import Ranking from './pages/Ranking';
import Students from './pages/Students';
import AIAssistant from './pages/AIAssistant';
import Games from './pages/Games';
import QuestionBank from './pages/QuestionBank';
import TestDetail from './pages/TestDetail';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="learning" element={<LearningCenter />} />
        <Route path="assignments" element={<Assignments />} />
        <Route path="assignments/:id" element={<AssignmentDetail />} />
        <Route path="tests" element={<Tests />} />
        <Route path="test-details/:id" element={<TestDetail />} />
        <Route path="tests/:id" element={<TestRunner />} />
        <Route path="ranking" element={<Ranking />} />
        <Route path="students" element={<Students />} />
        <Route path="assistant" element={<AIAssistant />} />
        <Route path="games" element={<Games />} />
        <Route path="questions" element={<QuestionBank />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppDataProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppDataProvider>
    </AuthProvider>
  );
}
