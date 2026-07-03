import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from './context/ThemeContext';
import { useAuth } from './context/AuthContext';
import './i18n';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Demo from './pages/Demo';
import Impact from './pages/Impact';
import Mission from './pages/Mission';
import About from './pages/About';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Dictionary from './pages/Dictionary';
import Quiz from './pages/Quiz';
import Leaderboard from './pages/Leaderboard';
import Learn from './pages/Learn';
import Articles from './pages/Articles';
import Admin from './pages/Admin';
import './App.css';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ padding: '100px', textAlign: 'center', color: '#64748b' }}>
      Chargement...
    </div>
  );
  return user ? children : <Navigate to="/login" />;
}

function App() {
  const { i18n } = useTranslation();
  const { darkMode } = useTheme();

  useEffect(() => {
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  useEffect(() => {
    document.body.classList.toggle('dark', darkMode);
  }, [darkMode]);

  return (
    <Router>
      <div className={`app ${darkMode ? 'dark' : ''}`}>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/demo" element={<Demo />} />
          <Route path="/impact" element={<Impact />} />
          <Route path="/mission" element={<Mission />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/apprendre" element={<Learn />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/dictionnaire" element={
            <PrivateRoute><Dictionary /></PrivateRoute>
          } />
          <Route path="/quiz" element={
            <PrivateRoute><Quiz /></PrivateRoute>
          } />
          <Route path="/classement" element={
            <PrivateRoute><Leaderboard /></PrivateRoute>
          } />
          <Route path="/dashboard" element={
            <PrivateRoute><Dashboard /></PrivateRoute>
          } />
          <Route path="/admin" element={
            <PrivateRoute><Admin /></PrivateRoute>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;