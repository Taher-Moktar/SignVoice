import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './Impact.css';

function Impact() {
  const { t } = useTranslation();

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible');
      }),
      { threshold: 0.15 }
    );
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const regions = [
    { region: 'Asie du Sud', percent: 78, color: '#2563eb' },
    { region: 'Afrique Sub-Saharienne', percent: 65, color: '#0ea5e9' },
    { region: 'Asie du Pacifique', percent: 54, color: '#1e3a5f' },
    { region: 'Amérique Latine', percent: 42, color: '#3b82f6' },
    { region: 'Europe', percent: 28, color: '#60a5fa' },
    { region: 'Amérique du Nord', percent: 22, color: '#93c5fd' },
  ];

  const facts = [
    { number: '466M', desc: 'personnes souffrent de surdité invalidante dans le monde' },
    { number: '34M', desc: 'enfants sourds sans accès à l\'éducation adaptée' },
    { number: '80%', desc: 'des sourds vivent dans des pays à revenus faibles' },
    { number: '300+', desc: 'langues des signes différentes dans le monde' },
  ];

  return (
    <div className="impact-page">

      {/* HERO */}
      <section className="impact-hero">
        <div className="impact-hero-bg"></div>
        <div className="impact-hero-content">
          <div className="section-tag reveal">Impact mondial</div>
          <h1 className="reveal">{t('impact.title')}</h1>
          <p className="reveal">{t('impact.subtitle')}</p>
        </div>
      </section>

      {/* FACTS */}
      <section className="facts-section">
        <div className="facts-inner">
          {facts.map((f, i) => (
            <div key={i} className="fact-card reveal">
              <div className="fact-number">{f.number}</div>
              <div className="fact-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* REGIONS */}
      <section className="regions-section">
        <div className="regions-inner">
          <div className="regions-text reveal">
            <div className="section-tag">Répartition mondiale</div>
            <h2>La surdité ne connaît pas de frontières</h2>
            <p>
              Selon l'Organisation Mondiale de la Santé, la prévalence
              de la surdité varie selon les régions, mais reste un défi
              universel qui touche toutes les sociétés.
            </p>
            <p>
              SignVoice a été conçu pour être accessible dans toutes
              les langues et tous les contextes culturels.
            </p>
            <Link to="/demo" className="btn-primary">
              Découvrir la solution
            </Link>
          </div>

          <div className="regions-chart reveal">
            <div className="chart-title">Prévalence de la surdité par région (%)</div>
            {regions.map((r, i) => (
              <div key={i} className="region-row">
                <div className="region-name">{r.region}</div>
                <div className="region-bar-wrap">
                  <div
                    className="region-bar-fill"
                    style={{ width: `${r.percent}%`, background: r.color }}
                  ></div>
                </div>
                <div className="region-pct">{r.percent}%</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CARDS */}
      <section className="impact-cards-section">
        <div className="impact-cards-inner">
          <div className="impact-card reveal">
            <div className="impact-card-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <h3>{t('impact.card1title')}</h3>
            <p>{t('impact.card1desc')}</p>
          </div>

          <div className="impact-card reveal">
            <div className="impact-card-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <h3>{t('impact.card2title')}</h3>
            <p>{t('impact.card2desc')}</p>
          </div>

          <div className="impact-card highlight reveal">
            <div className="impact-card-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
            <h3>{t('impact.card3title')}</h3>
            <p>{t('impact.card3desc')}</p>
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <section className="quote-section reveal">
        <div className="quote-inner">
          <div className="quote-mark">"</div>
          <blockquote>{t('impact.quote').replace(/"/g, '')}</blockquote>
          <div className="quote-source">Organisation Mondiale de la Santé</div>
        </div>
      </section>

    </div>
  );
}

export default Impact;