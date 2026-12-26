import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Admin.css';
import { AUTH_API_URL } from '../config';

function Admin() {
  const { user, getToken } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchUsers();
    fetchStats();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${AUTH_API_URL}/api/admin/users`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await res.json();
      if (data.success) setUsers(data.users);
    } catch (e) {}
    setLoading(false);
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${AUTH_API_URL}/api/admin/stats`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await res.json();
      if (data.success) setStats(data.stats);
    } catch (e) {}
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    try {
      const res = await fetch(`${AUTH_API_URL}/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await res.json();
      if (data.success) fetchUsers();
    } catch (e) {}
  };

  const resetPassword = async (userId) => {
    const newPwd = prompt('Nouveau mot de passe :');
    if (!newPwd) return;
    try {
      const res = await fetch(`${AUTH_API_URL}/api/admin/users/${userId}/reset-password`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ password: newPwd })
      });
      const data = await res.json();
      alert(data.message);
    } catch (e) {}
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1>Panel Administration</h1>
          <p>Gestion des comptes SignVoice</p>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="admin-stats">
          <div className="admin-stat">
            <div className="admin-stat-val">{stats.total_users}</div>
            <div className="admin-stat-lbl">Utilisateurs total</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-val">{stats.total_quizzes}</div>
            <div className="admin-stat-lbl">Quiz complétés</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-val">{stats.active_today}</div>
            <div className="admin-stat-lbl">Actifs aujourd'hui</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-val">{stats.experts}</div>
            <div className="admin-stat-lbl">Experts</div>
          </div>
        </div>
      )}

      {/* Table utilisateurs */}
      <div className="admin-card">
        <div className="admin-card-title">Tous les comptes</div>
        {loading ? (
          <div className="admin-loading">Chargement...</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Utilisateur</th>
                  <th>Email</th>
                  <th>Niveau</th>
                  <th>Points</th>
                  <th>Signes</th>
                  <th>Inscription</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className={u.id === user.id ? 'me' : ''}>
                    <td>#{u.id}</td>
                    <td>
                      <div className="admin-user">
                        <div className="admin-avatar">
                          {u.username[0].toUpperCase()}
                        </div>
                        {u.username}
                        {u.id === user.id && <span className="admin-you">Vous</span>}
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`admin-level level-${u.level.toLowerCase()}`}>
                        {u.level}
                      </span>
                    </td>
                    <td>{u.quiz_score}</td>
                    <td>{u.total_signs}</td>
                    <td>{u.created_at}</td>
                    <td>
                      <div className="admin-actions">
                        <button
                          className="admin-btn reset"
                          onClick={() => resetPassword(u.id)}
                          title="Réinitialiser le mot de passe"
                        >
                          🔑
                        </button>
                        {u.id !== user.id && (
                          <button
                            className="admin-btn delete"
                            onClick={() => deleteUser(u.id)}
                            title="Supprimer"
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;