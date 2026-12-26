import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';
import { AUTH_API_URL } from '../config';

function Dashboard() {
  const { user, logout, getToken } = useAuth();
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState(null);
  const [quizHistory, setQuizHistory] = useState([]);

  useEffect(() => {
    fetchChallenge();
  }, []);

  const fetchChallenge = async () => {
    try {
      const res = await fetch(`${AUTH_API_URL}/api/daily-challenge`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await res.json();
      if (data.success) setChallenge(data);
    } catch (e) {}
  };

  const completeChallenge = async () => {
    try {
      const res = await fetch(`${AUTH_API_URL}/api/daily-challenge/complete`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchChallenge();
        alert(data.message);
      }
    } catch (e) {}
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getLevelColor = (level) => {
    switch(level) {
      case 'Expert': return '#f59e0b';
      case 'Avancé': return '#8b5cf6';
      case 'Intermédiaire': return '#2563eb';
      default: return '#64748b';
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Bonjour, {user?.username} !</h1>
          <p>Continuez votre apprentissage de la langue des signes</p>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          Déconnexion
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-icon">✋</div>
          <div className="stat-val">{user?.total_signs || 0}</div>
          <div className="stat-lbl">Signes détectés</div>
        </div>
        <div className="stat-box">
          <div className="stat-icon">🏆</div>
          <div className="stat-val">{user?.quiz_score || 0}</div>
          <div className="stat-lbl">Points quiz</div>
        </div>
        <div className="stat-box">
          <div className="stat-icon">🔥</div>
          <div className="stat-val">{user?.streak || 0}</div>
          <div className="stat-lbl">Jours consécutifs</div>
        </div>
        <div className="stat-box highlight">
          <div className="stat-icon">⭐</div>
          <div className="stat-val" style={{ color: getLevelColor(user?.level) }}>
            {user?.level || 'Débutant'}
          </div>
          <div className="stat-lbl">Niveau actuel</div>
        </div>
      </div>

      {/* Défi du jour */}
      {challenge && (
        <div className="challenge-card">
          <div className="challenge-header">
            <div>
              <div className="challenge-tag">Défi du jour</div>
              <h2>Faites le signe de la lettre</h2>
            </div>
            {challenge.completed && (
              <div className="completed-badge">Complété !</div>
            )}
          </div>
          <div className="challenge-letter">{challenge.letter}</div>
          <div className="challenge-actions">
            <Link to="/demo" className="challenge-btn primary">
              Pratiquer maintenant
            </Link>
            {!challenge.completed && (
              <button className="challenge-btn" onClick={completeChallenge}>
                Marquer comme complété (+10 pts)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Navigation rapide */}
      <div className="quick-nav">
        <h2>Que voulez-vous faire ?</h2>
        <div className="nav-grid">
          <Link to="/demo" className="nav-card">
            <div className="nav-icon">📷</div>
            <div className="nav-title">Démonstration</div>
            <div className="nav-desc">Traduire en temps réel</div>
          </Link>
          <Link to="/dictionnaire" className="nav-card">
            <div className="nav-icon">📖</div>
            <div className="nav-title">Dictionnaire</div>
            <div className="nav-desc">Apprendre les signes</div>
          </Link>
          <Link to="/quiz" className="nav-card">
            <div className="nav-icon">🎯</div>
            <div className="nav-title">Quiz</div>
            <div className="nav-desc">Tester vos connaissances</div>
          </Link>
          <Link to="/classement" className="nav-card">
            <div className="nav-icon">🏅</div>
            <div className="nav-title">Classement</div>
            <div className="nav-desc">Voir le top mondial</div>
          </Link>
        </div>
      </div>

      {/* Progression niveau */}
      <div className="progress-card">
        <h2>Progression vers le prochain niveau</h2>
        <div className="progress-levels">
          {[
            { name: 'Débutant', min: 0, max: 100, color: '#64748b' },
            { name: 'Intermédiaire', min: 100, max: 300, color: '#2563eb' },
            { name: 'Avancé', min: 300, max: 600, color: '#8b5cf6' },
            { name: 'Expert', min: 600, max: 1000, color: '#f59e0b' },
          ].map((lvl, i) => {
            const score = user?.quiz_score || 0;
            const isActive = score >= lvl.min && score < lvl.max;
            const isDone = score >= lvl.max;
            const pct = isActive ? Math.min(((score - lvl.min) / (lvl.max - lvl.min)) * 100, 100) : isDone ? 100 : 0;
            return (
              <div key={i} className={`level-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}>
                <div className="level-name" style={{ color: isDone || isActive ? lvl.color : '#94a3b8' }}>
                  {lvl.name}
                </div>
                <div className="level-bar">
                  <div className="level-fill" style={{ width: `${pct}%`, background: lvl.color }}></div>
                </div>
                <div className="level-pts">{lvl.max} pts</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;