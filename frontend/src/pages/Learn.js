import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import './Learn.css';

const VIDEOS = [
  {
    id: 'v1',
    title: "L'alphabet ASL complet",
    description: "Apprenez les 26 lettres de l'alphabet américain en langue des signes.",
    youtubeId: 'tkMg8g8vVUo',
    youtubeUrl: 'https://www.youtube.com/watch?v=tkMg8g8vVUo',
    category: 'Débutant',
    duration: '13 min',
    level: 'Débutant'
  },
  {
    id: 'v2',
    title: '25 signes ASL essentiels',
    description: 'Les 25 signes les plus utilisés pour débuter une conversation en ASL.',
    youtubeId: 'koOvrKENdH8',
    youtubeUrl: 'https://www.youtube.com/watch?v=koOvrKENdH8',
    category: 'Débutant',
    duration: '8 min',
    level: 'Débutant'
  },
  {
    id: 'v3',
    title: 'Apprendre ASL en 31 jours — Introduction',
    description: 'Programme complet pour apprendre ASL en 31 jours. Commencez ici.',
    youtubeId: 'y9Rj_X0IsKY',
    youtubeUrl: 'https://www.youtube.com/watch?v=y9Rj_X0IsKY',
    category: 'Débutant',
    duration: '15 min',
    level: 'Débutant'
  },
  {
    id: 'v4',
    title: 'Les émotions et sentiments en ASL',
    description: 'Heureux, triste, en colère, surpris, fatigué... Les émotions du quotidien.',
    youtubeId: 'QYYMBAEs6Vg',
    youtubeUrl: 'https://www.youtube.com/watch?v=QYYMBAEs6Vg',
    category: 'Intermédiaire',
    duration: '12 min',
    level: 'Intermédiaire'
  },
  {
    id: 'v5',
    title: 'La famille en ASL',
    description: 'Père, mère, frère, sœur, enfant, grand-parents... Le vocabulaire de la famille.',
    youtubeId: 'VOnHnaNiVSM',
    youtubeUrl: 'https://www.youtube.com/watch?v=VOnHnaNiVSM',
    category: 'Intermédiaire',
    duration: '10 min',
    level: 'Intermédiaire'
  },
  
];

const LEVELS = ['Tous', 'Débutant', 'Intermédiaire', 'Avancé'];

function Learn() {
  const { user } = useAuth();
  const [filter, setFilter] = useState('Tous');

  const filtered = filter === 'Tous'
    ? VIDEOS
    : VIDEOS.filter(v => v.level === filter);

  const getLevelStyle = (level) => {
    switch(level) {
      case 'Avancé': return { bg: '#faf5ff', color: '#7c3aed', border: '#e9d5ff' };
      case 'Intermédiaire': return { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe' };
      default: return { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' };
    }
  };

  return (
    <div className="learn-page">
      <div className="learn-hero">
        <div className="learn-hero-bg"></div>
        <div className="learn-hero-content">
          <div className="learn-tag">Vidéos d'apprentissage</div>
          <h1>Apprendre la langue des signes</h1>
          <p>Des vidéos sélectionnées pour apprendre l'ASL à votre rythme</p>
          {!user && (
            <div className="learn-lock-notice">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Les 2 premières vidéos sont gratuites. Créez un compte pour tout débloquer.
              <Link to="/login" className="learn-lock-btn">S'inscrire gratuitement</Link>
            </div>
          )}
        </div>
      </div>

      <div className="learn-body">
        <div className="learn-filters">
          {LEVELS.map(level => (
            <button
              key={level}
              className={`filter-btn ${filter === level ? 'active' : ''}`}
              onClick={() => setFilter(level)}
            >
              {level}
            </button>
          ))}
        </div>

        <div className="videos-grid">
          {filtered.map((video, i) => {
            const lvlStyle = getLevelStyle(video.level);
            const isLocked = !user && i >= 2;

            return (
              <div
                key={video.id}
                className={`video-card ${isLocked ? 'locked' : ''}`}
                onClick={() => {
                  if (!isLocked) window.open(video.youtubeUrl, '_blank');
                }}
              >
                <div className="video-thumb">
                  <img
                    src={`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`}
                    alt={video.title}
                  />
                  {isLocked ? (
                    <div className="video-overlay locked-overlay">
                      <div className="lock-icon">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                        </svg>
                      </div>
                      <div className="lock-text">Compte requis</div>
                    </div>
                  ) : (
                    <div className="video-overlay play-overlay">
                      <div className="play-btn">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
                          <polygon points="5,3 19,12 5,21"/>
                        </svg>
                      </div>
                      <div className="play-text">Ouvrir sur YouTube</div>
                    </div>
                  )}
                  <div className="video-duration">{video.duration}</div>
                </div>

                <div className="video-info">
                  <div
                    className="video-level-badge"
                    style={{
                      background: lvlStyle.bg,
                      color: lvlStyle.color,
                      border: `1px solid ${lvlStyle.border}`
                    }}
                  >
                    {video.level}
                  </div>
                  <h3>{video.title}</h3>
                  <p>{video.description}</p>

                  {isLocked ? (
                    <Link
                      to="/login"
                      className="unlock-btn"
                      onClick={e => e.stopPropagation()}
                    >
                      Créer un compte pour débloquer
                    </Link>
                  ) : (
                    <div className="video-open-hint">
                      Cliquer pour ouvrir sur YouTube →
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="learn-info-box">
          <h2>Comment apprendre efficacement ?</h2>
          <div className="learn-steps">
            <div className="learn-step">
              <div className="learn-num">1</div>
              <div>Regardez la vidéo et observez attentivement les gestes</div>
            </div>
            <div className="learn-step">
              <div class="learn-num">2</div>
              <div>Pratiquez devant un miroir en imitant les signes</div>
            </div>
            <div className="learn-step">
              <div className="learn-num">3</div>
              <div>Consultez le Dictionnaire pour revoir les lettres individuelles</div>
            </div>
            <div className="learn-step">
              <div className="learn-num">4</div>
              <div>Testez vos connaissances avec le Quiz pour progresser</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Learn;