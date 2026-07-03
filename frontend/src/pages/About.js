import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './About.css';

function About() {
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

  const techs = [
    { name: 'EfficientNetB0', category: 'Deep Learning', color: '#2563eb' },
    { name: 'TensorFlow', category: 'Framework IA', color: '#f59e0b' },
    { name: 'MediaPipe', category: 'Vision par ordinateur', color: '#10b981' },
    { name: 'Flask', category: 'Backend API', color: '#6366f1' },
    { name: 'React', category: 'Frontend', color: '#0ea5e9' },
    { name: 'TFLite', category: 'Déploiement', color: '#ec4899' },
    { name: 'Web Speech API', category: 'Synthèse vocale', color: '#8b5cf6' },
    { name: 'i18next', category: 'Internationalisation', color: '#14b8a6' },
  ];

  const metrics = [
    { value: '98.44%', label: t('about.accuracy') },
    { value: '87 000', label: t('about.dataset') },
    { value: '29', label: t('about.signs') },
    { value: 'EfficientNetB0', label: t('about.model') },
  ];

  return (
    <div className="about-page">

      {/* HERO */}
      <section className="about-hero">
        <div className="about-hero-bg"></div>
        <div className="about-hero-content">
          <div className="section-tag reveal">À propos</div>
          <h1 className="reveal">{t('about.title')}</h1>
          <p className="reveal">{t('about.subtitle')}</p>
          <div className="school-badge reveal">
            <div className="school-icon">EN</div>
            <div className="school-info">
              <div className="school-name">ENET'Com Sfax</div>
              <div className="school-full">{t('about.school')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* METRICS */}
      <section className="about-metrics reveal">
        <div className="about-metrics-inner">
          {metrics.map((m, i) => (
            <div key={i} className="about-metric">
              <div className="about-metric-value">{m.value}</div>
              <div className="about-metric-label">{m.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* TEAM */}
      <section className="team-section">
        <div className="team-inner">
          <div className="section-tag reveal">Équipe</div>
          <h2 className="section-title reveal">Réalisé par</h2>

          <div className="team-grid">
            <div className="team-card reveal">
              <div className="team-avatar">TM</div>
              <div className="team-details">
                <div className="team-name">Taher Mokhtar</div>
                <div className="team-role">{t('about.student')}</div>
                <div className="team-specialty">Génie Informatique Industrielle</div>
                <div className="team-school">ENET'Com Sfax — 2024/2025</div>
                <div className="team-tags">
                  <span>Deep Learning</span>
                  <span>Computer Vision</span>
                  <span>React</span>
                  <span>Flask</span>
                </div>
              </div>
            </div>

            <div className="team-card supervisor reveal">
              <div className="team-avatar supervisor-avatar">NE</div>
              <div className="team-details">
                <div className="team-name">Nebrasse Ellouze</div>
                <div className="team-role">{t('about.supervisor')}</div>
                <div className="team-specialty">Encadrante du projet PFA</div>
                <div className="team-school">ENET'Com Sfax</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TECH STACK */}
      <section className="tech-section">
        <div className="tech-inner">
          <div className="section-tag reveal">Stack technique</div>
          <h2 className="section-title reveal">{t('about.tech')}</h2>

          <div className="tech-grid">
            {techs.map((tech, i) => (
              <div key={i} className="tech-card reveal">
                <div className="tech-color-bar" style={{ background: tech.color }}></div>
                <div className="tech-content">
                  <div className="tech-name">{tech.name}</div>
                  <div className="tech-category">{tech.category}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="about-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="footer-logo">SV</div>
            <span>SignVoice</span>
          </div>
          <div className="footer-divider"></div>
          <div className="footer-info">
            <div>Projet de Fin d'Année — Cycle Ingénieur</div>
            <div>ENET'Com Sfax — 2025/2026</div>
            <div>Taher Mokhtar · Encadrante : Nebrasse Ellouze</div>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default About;