import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Leaderboard.css';
import { AUTH_API_URL } from '../config';

function Leaderboard() {
  const { user } = useAuth();
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${AUTH_API_URL}/api/leaderboard`)
      .then(r => r.json())
      .then(data => {
        if (data.success) setBoard(data.leaderboard);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const getMedal = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank;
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
    <div className="lb-page">
      <div className="lb-hero">
        <div className="lb-hero-bg"></div>
        <div className="lb-hero-content">
          <div className="dict-tag">Classement mondial</div>
          <h1>Top apprenants</h1>
          <p>Les meilleurs utilisateurs de SignVoice dans le monde</p>
        </div>
      </div>

      <div className="lb-body">
        {loading ? (
          <div className="lb-loading">Chargement...</div>
        ) : board.length === 0 ? (
          <div className="lb-empty">
            <div className="empty-icon">🏆</div>
            <h2>Soyez le premier !</h2>
            <p>Faites des quiz pour apparaître dans le classement</p>
            <a href="/quiz" className="lb-btn">Commencer un quiz</a>
          </div>
        ) : (
          <>
            {board.length >= 3 && (
              <div className="podium">
                <div className="podium-item second">
                  <div className="podium-medal">🥈</div>
                  <div className="podium-avatar" style={{ background: '#94a3b8' }}>
                    {board[1].username[0].toUpperCase()}
                  </div>
                  <div className="podium-name">{board[1].username}</div>
                  <div className="podium-score">{board[1].quiz_score} pts</div>
                  <div className="podium-bar second-bar"></div>
                </div>
                <div className="podium-item first">
                  <div className="podium-medal">🥇</div>
                  <div className="podium-avatar" style={{ background: '#f59e0b' }}>
                    {board[0].username[0].toUpperCase()}
                  </div>
                  <div className="podium-name">{board[0].username}</div>
                  <div className="podium-score">{board[0].quiz_score} pts</div>
                  <div className="podium-bar first-bar"></div>
                </div>
                <div className="podium-item third">
                  <div className="podium-medal">🥉</div>
                  <div className="podium-avatar" style={{ background: '#cd7c3a' }}>
                    {board[2].username[0].toUpperCase()}
                  </div>
                  <div className="podium-name">{board[2].username}</div>
                  <div className="podium-score">{board[2].quiz_score} pts</div>
                  <div className="podium-bar third-bar"></div>
                </div>
              </div>
            )}

            <div className="lb-table">
              <div className="lb-table-header">
                <span>#</span>
                <span>Utilisateur</span>
                <span>Niveau</span>
                <span>Points</span>
                <span>Signes</span>
                <span>Série</span>
              </div>
              {board.map((u, i) => (
                <div
                  key={i}
                  className={`lb-row ${user?.username === u.username ? 'me' : ''}`}
                >
                  <span className="lb-rank">{getMedal(u.rank)}</span>
                  <span className="lb-user">
                    <div className="lb-avatar">
                      {u.username[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="lb-username">{u.username}</div>
                      {user?.username === u.username && (
                        <div className="lb-you">Vous</div>
                      )}
                    </div>
                  </span>
                  <span>
                    <div className="lb-level" style={{ color: getLevelColor(u.level) }}>
                      {u.level}
                    </div>
                  </span>
                  <span className="lb-pts">{u.quiz_score}</span>
                  <span className="lb-signs">{u.total_signs}</span>
                  <span className="lb-streak">🔥 {u.streak}</span>
                </div>
              ))}
            </div>

            {!user && (
              <div className="lb-join">
                <h2>Rejoignez le classement !</h2>
                <p>Créez un compte et faites des quiz pour apparaître ici</p>
                <a href="/login" className="lb-btn">Créer un compte</a>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Leaderboard;