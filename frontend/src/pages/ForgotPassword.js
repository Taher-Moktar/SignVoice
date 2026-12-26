import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';
import './ForgotPassword.css';
import { AUTH_API_URL } from '../config';

function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const sendCode = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${AUTH_API_URL}/api/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (data.success) {
        setStep(2);
        setSuccess(data.message);
      } else {
        setError(data.message);
      }
    } catch (e) {
      setError('Erreur de connexion au serveur');
    }
    setLoading(false);
  };

  const verifyCode = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${AUTH_API_URL}/api/verify-reset-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
      });
      const data = await res.json();
      if (data.success) {
        setStep(3);
        setSuccess('');
      } else {
        setError(data.message);
      }
    } catch (e) {
      setError('Erreur de connexion au serveur');
    }
    setLoading(false);
  };

  const resetPassword = async () => {
    setError('');
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    if (password.length < 6) {
      setError('Mot de passe trop court (minimum 6 caractères)');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${AUTH_API_URL}/api/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, password })
      });
      const data = await res.json();
      if (data.success) {
        setStep(4);
      } else {
        setError(data.message);
      }
    } catch (e) {
      setError('Erreur de connexion au serveur');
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

        {/* Étapes */}
        <div className="fp-steps">
          {[1,2,3].map(s => (
            <div key={s} className={`fp-step ${step >= s ? 'active' : ''} ${step > s ? 'done' : ''}`}>
              <div className="fp-step-num">{step > s ? '✓' : s}</div>
              <div className="fp-step-label">
                {s === 1 ? 'Email' : s === 2 ? 'Code' : 'Nouveau mot de passe'}
              </div>
            </div>
          ))}
        </div>

        {/* Étape 1 - Email */}
        {step === 1 && (
          <>
            <h1>Mot de passe oublié</h1>
            <p className="login-sub">Entrez votre email pour recevoir un code de vérification</p>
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
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendCode()}
                />
              </div>
            </div>
            {error && <div className="login-error">{error}</div>}
            <button className="login-btn" onClick={sendCode} disabled={loading || !email}>
              {loading ? <span className="login-spinner"></span> : 'Envoyer le code'}
            </button>
          </>
        )}

        {/* Étape 2 - Code */}
        {step === 2 && (
          <>
            <h1>Vérification</h1>
            <p className="login-sub">Un code à 6 chiffres a été envoyé à <strong>{email}</strong></p>
            {success && <div className="fp-success">{success}</div>}
            <div className="form-group">
              <label>Code de vérification</label>
              <input
                type="text"
                placeholder="000000"
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="fp-code-input"
                maxLength={6}
                onKeyDown={e => e.key === 'Enter' && verifyCode()}
              />
            </div>
            {error && <div className="login-error">{error}</div>}
            <button className="login-btn" onClick={verifyCode} disabled={loading || code.length !== 6}>
              {loading ? <span className="login-spinner"></span> : 'Vérifier le code'}
            </button>
            <button className="fp-resend" onClick={() => { setStep(1); setError(''); setCode(''); }}>
              Renvoyer un code
            </button>
          </>
        )}

        {/* Étape 3 - Nouveau mot de passe */}
        {step === 3 && (
          <>
            <h1>Nouveau mot de passe</h1>
            <p className="login-sub">Choisissez un nouveau mot de passe sécurisé</p>
            <div className="form-group">
              <label>Nouveau mot de passe</label>
              <div className="input-wrap">
                <svg className="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Confirmer le mot de passe</label>
              <div className="input-wrap">
                <svg className="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && resetPassword()}
                />
              </div>
            </div>
            {error && <div className="login-error">{error}</div>}
            <button className="login-btn" onClick={resetPassword} disabled={loading || !password || !confirm}>
              {loading ? <span className="login-spinner"></span> : 'Réinitialiser le mot de passe'}
            </button>
          </>
        )}

        {/* Étape 4 - Succès */}
        {step === 4 && (
          <div className="fp-done">
            <div className="fp-done-icon">✓</div>
            <h1>Mot de passe modifié !</h1>
            <p>Votre mot de passe a été réinitialisé avec succès.</p>
            <button className="login-btn" onClick={() => navigate('/login')}>
              Se connecter
            </button>
          </div>
        )}

        <div className="login-footer" style={{ marginTop: 16 }}>
          <Link to="/login">← Retour à la connexion</Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;