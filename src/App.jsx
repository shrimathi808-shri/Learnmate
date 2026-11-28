import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LearningProvider } from './context/LearningContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import BeginnerPage from './pages/BeginnerPage';
import PracticePage from './pages/PracticePage';
import TestPage from './pages/TestPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  return (
    <LearningProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/beginner" element={<BeginnerPage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/test" element={<TestPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </LearningProvider>
  );
}
