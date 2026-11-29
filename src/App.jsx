import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LearningProvider } from './context/LearningContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import TutorChatPage from './pages/TutorChatPage';
import BeginnerPage from './pages/BeginnerPage';
import PracticePage from './pages/PracticePage';
import TestPage from './pages/TestPage';
import ProgressPage from './pages/ProgressPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  return (
    <LearningProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/tutor" element={<TutorChatPage />} />
            <Route path="/beginner" element={<BeginnerPage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/quiz" element={<TestPage />} />
            <Route path="/test" element={<TestPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </LearningProvider>
  );
}
