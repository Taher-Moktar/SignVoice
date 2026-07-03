import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const LANGUAGES = [
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
  { code: 'ar', label: 'AR' }
];

function Navbar() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { darkMode, toggleDark } = useTheme();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [learnOpen, setLearnOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setLearnOpen(false);
    setMenuOpen(false);
  }, [location]);
useEffect(() => {
  const handleClick = (e) => {
    if (!e.target.closest('.nav-dropdown')) setLearnOpen(false);
  };
  document.addEventListener('click', handleClick);
  return () => document.removeEventListener('click', handleClick);
}, []);
  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  };

  const navLinks = [
    { path: '/', label: t('nav.home') },
    { path: '/demo', label: t('nav.demo') },
    { path: '/impact', label: t('nav.impact') },
    { path: '/about', label: t('nav.about') },
  ];

  const learnLinks = [
    { path: '/dictionnaire', label: 'Dictionnaire', icon: '📖', desc: 'Les 26 lettres ASL', locked: !user },
    { path: '/apprendre', label: 'Vidéos', icon: '🎬', desc: 'Tutoriels YouTube', locked: false },
    { path: '/quiz', label: 'Quiz', icon: '🎯', desc: 'Testez vos connaissances', locked: !user },
    { path: '/classement', label: 'Classement', icon: '🏆', desc: 'Top mondial', locked: !user },
    { path: '/articles', label: 'Articles', icon: '📄', desc: 'Ressources scientifiques', locked: false },
  ];

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''} ${darkMode ? 'dark' : ''}`}>
      <div className="nav-inner">
        <Link to="/" className="nav-brand">
          <div className="brand-logo">SV</div>
          <span className="brand-name">SignVoice</span>
        </Link>

        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {navLinks.map((link, i) => (
            <Link key={i} to={link.path}
              className={location.pathname === link.path ? 'active' : ''}>
              {link.label}
            </Link>
          ))}

         <div className="nav-dropdown">
  <button
    className={`nav-dropdown-btn ${learnLinks.some(l => l.path === location.pathname) ? 'active' : ''}`}
    onClick={() => setLearnOpen(!learnOpen)}
  >
    Apprendre
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
      style={{ marginLeft: 4, transition: 'transform 0.2s', transform: learnOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
      <path d="M6 9l6 6 6-6"/>
    </svg>
  </button>

  {learnOpen && (
    <div className="dropdown-menu">
      <div className="dropdown-title">Espace apprentissage</div>
      {learnLinks.map((link, i) => (
        <Link key={i} to={link.path} className="dropdown-item"
          onClick={() => setLearnOpen(false)}>
          <div className="dropdown-icon">{link.icon}</div>
          <div className="dropdown-text">
            <div className="dropdown-label">
              {link.label}
              {link.locked && <span className="dropdown-lock">🔒</span>}
            </div>
            <div className="dropdown-desc">{link.desc}</div>
          </div>
        </Link>
      ))}
      {!user && (
        <div className="dropdown-footer">
          <Link to="/login" onClick={() => setLearnOpen(false)}>
            Créer un compte pour tout débloquer →
          </Link>
        </div>
      )}
    </div>
  )}
</div>

          <div className="lang-switcher">
            {LANGUAGES.map(lang => (
              <button key={lang.code}
                className={`lang-btn ${i18n.language === lang.code ? 'active' : ''}`}
                onClick={() => changeLanguage(lang.code)}>
                {lang.label}
              </button>
            ))}
          </div>

          <button className="dark-toggle-nav" onClick={toggleDark}>
            {darkMode ? '☀️' : '🌙'}
          </button>

          {user ? (
            <Link to="/dashboard" className="nav-dashboard">
              {user.username}
            </Link>
          ) : (
            <Link to="/login" className="nav-login">Connexion</Link>
          )}

          <Link to="/demo" className="nav-cta">
            {t('nav.try')}
          </Link>
        </div>

        <button className={`burger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}>
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;