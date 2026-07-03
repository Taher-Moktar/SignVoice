import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      let result;
      if (mode === 'login') {
        if (!form.email || !form.password) {
          setError('Veuillez remplir tous les champs');
          setLoading(false);
          return;
        }
        result = await login(form.email, form.password);
      } else {
        if (!form.username || !form.email || !form.password) {
          setError('Tous les champs sont requis');
          setLoading(false);
          return;
        }
        if (form.password.length < 6) {
          setError('Mot de passe trop court (minimum 6 caractères)');
          setLoading(false);
          return;
        }
        result = await register(form.username, form.email, form.password);
      }
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.message);
      }
    } catch (e) {
      setError('Erreur de connexion au serveur.');
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="login-bg-grid"></div>
        <div className="login-bg-glow"></div>
      </div>

      <div className="login-card">
        <Link to="/" className="login-brand">
          <div className="login-logo">SV</div>
          <span>SignVoice</span>
        </Link>

        <h1>{mode === 'login' ? 'Bon retour !' : 'Créer un compte'}</h1>
        <p className="login-sub">
          {mode === 'login'
            ? 'Connectez-vous pour accéder à votre espace'
            : 'Rejoignez la communauté SignVoice gratuitement'}
        </p>

        <div className="login-tabs">
          <button
            className={mode === 'login' ? 'active' : ''}
            onClick={() => { setMode('login'); setError(''); setForm({ username: '', email: '', password: '' }); }}>
            Connexion
          </button>
          <button
            className={mode === 'register' ? 'active' : ''}
            onClick={() => { setMode('register'); setError(''); setForm({ username: '', email: '', password: '' }); }}>
            Inscription
          </button>
        </div>

        {mode === 'register' && (
          <div className="login-benefits">
            <div className="benefit-item">
              <span className="benefit-icon">📖</span>
              <span>Accès au dictionnaire ASL complet</span>
            </div>
            <div className="benefit-item">
              <span className="benefit-icon">🎯</span>
              <span>Quiz et progression sauvegardés</span>
            </div>
            <div className="benefit-item">
              <span className="benefit-icon">🏆</span>
              <span>Classement mondial et défis quotidiens</span>
            </div>
          </div>
        )}

        {mode === 'register' && (
          <div className="form-group">
            <label>Nom d'utilisateur</label>
            <div className="input-wrap">
              <svg className="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <input
                type="text"
                placeholder="ex: taher123"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>
          </div>
        )}

        <div className="form-group">
          <label>Adresse email</label>
          <div className="input-wrap">
            <svg className="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
            <input
              type="email"
              placeholder="votre@email.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />
          </div>
        </div>

        <div className="form-group">
          <div className="label-row">
            <label>Mot de passe</label>
            {mode === 'login' && (
              <Link to="/forgot-password" className="forgot-btn">
                Mot de passe oublié ?
              </Link>
            )}
          </div>
          <div className="input-wrap">
            <svg className="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <input
              type={showPwd ? 'text' : 'password'}
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />
            <button type="button" className="pwd-toggle" onClick={() => setShowPwd(!showPwd)}>
              {showPwd ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              )}
            </button>
          </div>
          {mode === 'register' && (
            <div className="pwd-hint">Minimum 6 caractères</div>
          )}
        </div>

        {error && (
          <div className="login-error">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}

        <button className="login-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? (
            <span className="login-spinner"></span>
          ) : mode === 'login' ? 'Se connecter' : 'Créer mon compte gratuitement'}
        </button>

        <div className="login-footer">
          <Link to="/">← Retour à l'accueil</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;