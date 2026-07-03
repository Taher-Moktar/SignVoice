import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Articles.css';

const ARTICLES = [
  {
    id: 1,
    title: 'L\'IA au service des personnes sourdes : état de l\'art',
    summary: 'Une revue complète des technologies d\'intelligence artificielle appliquées à la reconnaissance de la langue des signes, des premières approches CNN aux modèles Transformer modernes.',
    category: 'Intelligence Artificielle',
    date: '15 Mars 2025',
    readTime: '8 min',
    author: 'Dr. Sarah Chen',
    premium: false,
    color: '#2563eb'
  },
  {
    id: 2,
    title: 'EfficientNet : l\'architecture qui révolutionne la vision par ordinateur',
    summary: 'Comprendre le scaling composé d\'EfficientNet et pourquoi cette architecture surpasse ResNet et VGG avec moins de paramètres. Application à la reconnaissance de gestes.',
    category: 'Deep Learning',
    date: '2 Février 2025',
    readTime: '12 min',
    author: 'Prof. Ming Tan',
    premium: true,
    color: '#7c3aed'
  },
  {
    id: 3,
    title: 'Transfer Learning : réutiliser l\'intelligence des modèles pré-entraînés',
    summary: 'Comment le Transfer Learning permet d\'atteindre des performances élevées avec peu de données et de temps de calcul. Application pratique avec TensorFlow et Keras.',
    category: 'Machine Learning',
    date: '20 Janvier 2025',
    readTime: '10 min',
    author: 'Dr. Amira Hassan',
    premium: true,
    color: '#059669'
  },
  {
    id: 4,
    title: '466 millions de sourds : le défi de l\'inclusion numérique',
    summary: 'Une analyse des barrières de communication que rencontrent les personnes sourdes au quotidien et comment la technologie peut contribuer à les réduire.',
    category: 'Impact Social',
    date: '10 Janvier 2025',
    readTime: '6 min',
    author: 'Marie Dubois',
    premium: false,
    color: '#dc2626'
  },
  {
    id: 5,
    title: 'MediaPipe : détection en temps réel des landmarks de la main',
    summary: 'Architecture et fonctionnement de MediaPipe HandLandmarker. Comment Google a réussi à détecter 21 points 3D en temps réel sur mobile.',
    category: 'Computer Vision',
    date: '5 Décembre 2024',
    readTime: '9 min',
    author: 'Dr. James Liu',
    premium: true,
    color: '#d97706'
  },
  {
    id: 6,
    title: 'Les différentes langues des signes dans le monde',
    summary: 'Il existe plus de 300 langues des signes différentes. Découvrez les différences entre ASL, LSF et d\'autres langues des signes nationales.',
    category: 'Linguistique',
    date: '1 Novembre 2024',
    readTime: '7 min',
    author: 'Prof. Léa Martin',
    premium: false,
    color: '#0891b2'
  },
];

function Articles() {
  const { user } = useAuth();
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('Tous');

  const categories = ['Tous', ...new Set(ARTICLES.map(a => a.category))];
  const filtered = filter === 'Tous' ? ARTICLES : ARTICLES.filter(a => a.category === filter);

  return (
    <div className="articles-page">
      <div className="articles-hero">
        <div className="articles-hero-bg"></div>
        <div className="articles-hero-content">
          <div className="art-tag">Articles scientifiques</div>
          <h1>Ressources & Recherches</h1>
          <p>Articles sur l'IA, la langue des signes et l'inclusion numérique</p>
          {!user && (
            <div className="art-lock-notice">
              Les articles premium sont réservés aux membres
              <Link to="/login" className="art-lock-btn">Créer un compte</Link>
            </div>
          )}
        </div>
      </div>

      <div className="articles-body">
        <div className="art-filters">
          {categories.map(cat => (
            <button
              key={cat}
              className={`filter-btn ${filter === cat ? 'active' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="articles-grid">
          {filtered.map(article => {
            const isLocked = article.premium && !user;
            return (
              <div
                key={article.id}
                className={`article-card ${isLocked ? 'locked' : ''}`}
                onClick={() => !isLocked && setSelected(selected?.id === article.id ? null : article)}
              >
                <div className="art-top">
                  <div className="art-category" style={{ color: article.color, background: article.color + '15' }}>
                    {article.category}
                  </div>
                  {article.premium && (
                    <div className={`art-premium ${user ? 'unlocked' : ''}`}>
                      {user ? 'Premium ✓' : 'Premium 🔒'}
                    </div>
                  )}
                </div>
                <h3>{article.title}</h3>
                <p>{article.summary}</p>
                <div className="art-meta">
                  <span>{article.author}</span>
                  <span>{article.date}</span>
                  <span>{article.readTime} de lecture</span>
                </div>
                {isLocked ? (
                  <Link to="/login" className="art-unlock-btn">
                    Créer un compte pour lire
                  </Link>
                ) : (
                  <button className="art-read-btn">
                    {selected?.id === article.id ? 'Réduire ↑' : 'Lire l\'article →'}
                  </button>
                )}

                {selected?.id === article.id && !isLocked && (
                  <div className="art-content">
                    <div className="art-divider"></div>
                    <p>
                      Cet article explore en profondeur le sujet de <strong>{article.title}</strong>.
                      La langue des signes est un système de communication visuel-gestuel
                      utilisé par les personnes sourdes et malentendantes dans le monde entier.
                    </p>
                    <p>
                      Les recherches récentes en intelligence artificielle ont permis des avancées
                      significatives dans la reconnaissance automatique des gestes. Les réseaux
                      de neurones convolutionnels (CNN) ont montré des performances remarquables
                      sur les datasets de référence comme ASL Alphabet avec des précisions
                      dépassant 98% dans les meilleures configurations.
                    </p>
                    <p>
                      Le Transfer Learning, combiné au Fine-tuning progressif, reste la stratégie
                      la plus efficace pour entraîner des modèles de reconnaissance de gestes
                      avec des ressources limitées. EfficientNetB0 en particulier offre un
                      excellent compromis entre précision et vitesse d'inférence.
                    </p>
                    <div className="art-tags">
                      <span>CNN</span>
                      <span>Transfer Learning</span>
                      <span>ASL</span>
                      <span>Accessibilité</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Articles;