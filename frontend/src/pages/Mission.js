import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './Mission.css';

function Mission() {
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

  const steps = [
    {
      num: '01',
      title: t('mission.step1'),
      desc: t('mission.step1desc'),
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
          <circle cx="12" cy="13" r="4"/>
        </svg>
      )
    },
    {
      num: '02',
      title: t('mission.step2'),
      desc: t('mission.step2desc'),
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
          <line x1="8" y1="21" x2="16" y2="21"/>
          <line x1="12" y1="17" x2="12" y2="21"/>
        </svg>
      )
    },
    {
      num: '03',
      title: t('mission.step3'),
      desc: t('mission.step3desc'),
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
      )
    },
    {
      num: '04',
      title: t('mission.step4'),
      desc: t('mission.step4desc'),
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="18" cy="5" r="3"/>
          <circle cx="6" cy="12" r="3"/>
          <circle cx="18" cy="19" r="3"/>
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
        </svg>
      )
    }
  ];

  const values = [
    {
      title: 'Accessibilité',
      desc: 'SignVoice est gratuit et fonctionne sur tout appareil avec une caméra — smartphone, tablette ou ordinateur.'
    },
    {
      title: 'Inclusion',
      desc: 'Nous croyons que chaque personne mérite de communiquer librement, sans barrières technologiques ou linguistiques.'
    },
    {
      title: 'Innovation',
      desc: 'En utilisant les dernières avancées en deep learning, nous repoussons les limites de ce qui est possible.'
    },
    {
      title: 'Impact social',
      desc: 'Notre objectif final est de réduire l\'isolement des personnes sourdes et malentendantes dans la société.'
    }
  ];

  return (
    <div className="mission-page">

      {/* HERO */}
      <section className="mission-hero">
        <div className="mission-hero-bg"></div>
        <div className="mission-hero-content">
          <div className="section-tag reveal">Notre mission</div>
          <h1 className="reveal">{t('mission.title')}</h1>
          <p className="reveal">{t('mission.subtitle')}</p>
        </div>
      </section>

      {/* PIPELINE */}
      <section className="pipeline-section">
        <div className="pipeline-inner">
          <div className="section-tag reveal">Comment ça marche</div>
          <h2 className="section-title reveal">{t('mission.how')}</h2>

          <div className="pipeline-steps">
            {steps.map((step, i) => (
              <React.Fragment key={i}>
                <div className="pipeline-step reveal">
                  <div className="step-icon-wrap">{step.icon}</div>
                  <div className="step-num-badge">{step.num}</div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="pipeline-arrow reveal">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="values-section">
        <div className="values-inner">
          <div className="values-header">
            <div className="section-tag reveal">Nos valeurs</div>
            <h2 className="section-title reveal">Ce qui nous guide</h2>
          </div>
          <div className="values-grid">
            {values.map((v, i) => (
              <div key={i} className="value-card reveal">
                <div className="value-line"></div>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INNOVATION */}
      <section className="innovation-section">
        <div className="innovation-inner">
          <div className="innovation-text reveal">
            <div className="section-tag">Innovation</div>
            <h2>Au-delà de la reconnaissance de lettres</h2>
            <p>
              SignVoice permet aux personnes sourdes de construire des mots
              et des phrases complètes, de les entendre lus à voix haute,
              et de les partager instantanément via WhatsApp ou SMS.
            </p>
            <p>
              Cette approche transforme une simple démonstration technique
              en un outil de communication réel et quotidien.
            </p>
            <div className="innovation-features">
              <div className="inno-feature">
                <div className="inno-dot"></div>
                <span>Construction de mots lettre par lettre</span>
              </div>
              <div className="inno-feature">
                <div className="inno-dot"></div>
                <span>Synthèse vocale en temps réel</span>
              </div>
              <div className="inno-feature">
                <div className="inno-dot"></div>
                <span>Partage via WhatsApp en un clic</span>
              </div>
              <div className="inno-feature">
                <div className="inno-dot"></div>
                <span>Interface multilingue FR / EN / AR</span>
              </div>
              <div className="inno-feature">
                <div className="inno-dot"></div>
                <span>Compatible mobile et desktop</span>
              </div>
            </div>
            <Link to="/demo" className="btn-primary">
              Voir la démonstration
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
          </div>

          <div className="innovation-visual reveal">
            <div className="inno-card">
              <div className="inno-card-header">
                <div className="inno-dots">
                  <span></span><span></span><span></span>
                </div>
                <span>SignVoice — Session active</span>
              </div>
              <div className="inno-card-body">
                <div className="inno-word-display">
                  {['B', 'O', 'N', 'J', 'O', 'U', 'R'].map((l, i) => (
                    <span key={i} className="inno-letter" style={{ animationDelay: `${i * 0.1}s` }}>{l}</span>
                  ))}
                </div>
                <div className="inno-actions">
                  <button className="inno-btn primary">Lire à voix haute</button>
                  <button className="inno-btn">WhatsApp</button>
                  <button className="inno-btn">Copier</button>
                </div>
                <div className="inno-confidence">
                  <span>Confiance moyenne</span>
                  <div className="inno-bar">
                    <div className="inno-bar-fill"></div>
                  </div>
                  <span>97.8%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

export default Mission;