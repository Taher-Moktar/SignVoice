import React, { useState } from 'react';
import './Dictionary.css';

const SIGNS = [
  { letter: 'A', description: 'Poing fermé, pouce sur le côté', tip: 'Le poing représente la lettre A' },
  { letter: 'B', description: 'Main ouverte, doigts joints, pouce plié', tip: 'Les 4 doigts droits = B' },
  { letter: 'C', description: 'Main courbée en forme de C', tip: 'La forme ressemble au C' },
  { letter: 'D', description: 'Index pointé, autres doigts forment un cercle', tip: 'Le cercle + index = D' },
  { letter: 'E', description: 'Doigts courbés vers la paume', tip: 'Doigts repliés = E' },
  { letter: 'F', description: 'Pouce et index forment un cercle, autres doigts droits', tip: 'Le cercle petit = F' },
  { letter: 'G', description: 'Index et pouce pointent horizontalement', tip: 'Comme pointer du doigt' },
  { letter: 'H', description: 'Index et majeur pointent horizontalement', tip: 'Deux doigts horizontaux = H' },
  { letter: 'I', description: 'Petit doigt levé', tip: 'Un seul doigt = I' },
  { letter: 'J', description: 'Petit doigt levé avec mouvement en J', tip: 'Tracez un J dans l\'air' },
  { letter: 'K', description: 'Index et majeur en V, pouce entre les deux', tip: 'Comme le V mais avec le pouce' },
  { letter: 'L', description: 'Pouce et index forment un L', tip: 'La forme = L' },
  { letter: 'M', description: 'Trois doigts sur le pouce replié', tip: 'M = 3 doigts sur le pouce' },
  { letter: 'N', description: 'Deux doigts sur le pouce replié', tip: 'N = 2 doigts sur le pouce' },
  { letter: 'O', description: 'Tous les doigts forment un cercle avec le pouce', tip: 'La forme = O' },
  { letter: 'P', description: 'Comme K mais pointé vers le bas', tip: 'K inversé = P' },
  { letter: 'Q', description: 'Comme G mais pointé vers le bas', tip: 'G inversé = Q' },
  { letter: 'R', description: 'Index et majeur croisés', tip: 'Doigts croisés = R' },
  { letter: 'S', description: 'Poing fermé, pouce sur les doigts', tip: 'Poing serré = S' },
  { letter: 'T', description: 'Pouce entre index et majeur', tip: 'Pouce caché = T' },
  { letter: 'U', description: 'Index et majeur joints et droits', tip: 'Deux doigts ensemble = U' },
  { letter: 'V', description: 'Index et majeur en V', tip: 'Signe de victoire = V' },
  { letter: 'W', description: 'Trois doigts écartés en W', tip: 'Trois doigts = W' },
  { letter: 'X', description: 'Index courbé en crochet', tip: 'Crochet = X' },
  { letter: 'Y', description: 'Pouce et petit doigt écartés', tip: 'Comme téléphoner = Y' },
  { letter: 'Z', description: 'Index trace un Z dans l\'air', tip: 'Tracez un Z = Z' },
];

const COLORS = [
  '#2563eb','#7c3aed','#059669','#dc2626','#d97706',
  '#0891b2','#be185d','#15803d','#1d4ed8','#9333ea'
];

function Dictionary() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const filtered = SIGNS.filter(s =>
    s.letter.toLowerCase().includes(search.toLowerCase()) ||
    s.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dict-page">
      <div className="dict-hero">
        <div className="dict-hero-bg"></div>
        <div className="dict-hero-content">
          <div className="dict-tag">Dictionnaire ASL</div>
          <h1>Apprenez les signes</h1>
          <p>26 lettres de l'alphabet américain en langue des signes</p>
          <div className="dict-search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Chercher une lettre..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="dict-body">
        <div className="dict-grid">
          {filtered.map((sign, i) => (
            <div
              key={sign.letter}
              className={`sign-card ${selected?.letter === sign.letter ? 'active' : ''}`}
              onClick={() => setSelected(selected?.letter === sign.letter ? null : sign)}
            >
              <div className="sign-letter-box" style={{ background: COLORS[i % COLORS.length] }}>
                {sign.letter}
              </div>
              <div className="sign-info">
                <div className="sign-letter-label">Lettre {sign.letter}</div>
                <div className="sign-desc">{sign.description}</div>
              </div>
              {selected?.letter === sign.letter && (
                <div className="sign-tip">
                  <div className="tip-label">Astuce</div>
                  <div className="tip-text">{sign.tip}</div>
                </div>
              )}
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="dict-empty">
            Aucun signe trouvé pour "{search}"
          </div>
        )}

        <div className="dict-info-box">
          <h2>Comment utiliser ce dictionnaire ?</h2>
          <div className="info-steps">
            <div className="info-step">
              <div className="info-num">1</div>
              <div>Regardez la lettre et lisez la description du geste</div>
            </div>
            <div className="info-step">
              <div className="info-num">2</div>
              <div>Pratiquez le geste devant un miroir</div>
            </div>
            <div className="info-step">
              <div className="info-num">3</div>
              <div>Allez dans la Démonstration pour tester avec la caméra</div>
            </div>
            <div className="info-step">
              <div className="info-num">4</div>
              <div>Faites le Quiz pour tester vos connaissances</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dictionary;