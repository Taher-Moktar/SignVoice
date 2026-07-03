import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './Home.css';

function useCountUp(target, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
}

function Home() {
  const { t } = useTranslation();
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef = useRef(null);

  const deaf = useCountUp(466, 2000, statsVisible);
  const accuracy = useCountUp(98, 2000, statsVisible);
  const signs = useCountUp(29, 1500, statsVisible);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            if (e.target === statsRef.current) setStatsVisible(true);
          }
        });
      },
      { threshold: 0.15 }
    );
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="home-page">

      {/* HERO */}
      <section className="hero-section">
        <div className="hero-bg">
          <div className="hero-gradient"></div>
          <div className="hero-grid"></div>
        </div>

        <div className="hero-content">
          <div className="hero-badge reveal">
            <span className="badge-pulse"></span>
            {t('hero.badge')}
          </div>

          <h1 className="hero-title reveal">
            {t('hero.title1')}<br />
            <span className="hero-highlight">{t('hero.title2')}</span>
          </h1>

          <p className="hero-desc reveal">
            {t('hero.desc')}
          </p>

          <div className="hero-actions reveal">
            <Link to="/demo" className="btn-hero-primary">
              {t('hero.cta')}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
            <Link to="/impact" className="btn-hero-outline">
              {t('hero.learn')}
            </Link>
          </div>

          <div className="hero-metrics reveal">
            <div className="metric">
              <span className="metric-value">98.44%</span>
              <span className="metric-label">{t('hero.accuracy')}</span>
            </div>
            <div className="metric-divider"></div>
            <div className="metric">
              <span className="metric-value">&lt;1s</span>
              <span className="metric-label">{t('hero.realtime')}</span>
            </div>
            <div className="metric-divider"></div>
            <div className="metric">
              <span className="metric-value">3</span>
              <span className="metric-label">{t('hero.languages')}</span>
            </div>
          </div>
        </div>

        <div className="hero-visual reveal">
          <div className="phone-mockup">
            <div className="phone-screen">
              <div className="phone-header">
                <div className="phone-dots">
                  <span></span><span></span><span></span>
                </div>
                <span>SignVoice</span>
              </div>
              <div className="phone-camera">
                <div className="camera-hand">
                  <svg viewBox="0 0 100 120" fill="none">
                    <rect x="35" y="55" width="13" height="45" rx="6.5" fill="white" opacity="0.9"/>
                    <rect x="50" y="40" width="13" height="60" rx="6.5" fill="white" opacity="0.9"/>
                    <rect x="20" y="62" width="13" height="38" rx="6.5" fill="white" opacity="0.9"/>
                    <rect x="65" y="50" width="13" height="50" rx="6.5" fill="white" opacity="0.9"/>
                    <rect x="22" y="82" width="54" height="30" rx="10" fill="white" opacity="0.9"/>
                  </svg>
                </div>
                <div className="scan-anim"></div>
                <div className="corner-tl"></div>
                <div className="corner-tr"></div>
                <div className="corner-bl"></div>
                <div className="corner-br"></div>
              </div>
              <div className="phone-result">
                <div className="result-letter-big">A</div>
                <div className="result-bar-wrap">
                  <div className="result-bar-fill"></div>
                </div>
                <div className="result-conf">98.2%</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats-section reveal" ref={statsRef}>
        <div className="stats-inner">
          <div className="stat-card">
            <div className="stat-number">{deaf}M+</div>
            <div className="stat-label">{t('stats.deaf')}</div>
          </div>
          <div className="stat-card highlight">
            <div className="stat-number">{accuracy}.44%</div>
            <div className="stat-label">{t('stats.accuracy')}</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">&lt;1s</div>
            <div className="stat-label">{t('stats.realtime')}</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{signs}</div>
            <div className="stat-label">{t('stats.signs')}</div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section">
        <div className="how-inner">
          <div className="section-tag reveal">Comment ça marche</div>
          <h2 className="section-title reveal">Simple comme pointer un téléphone</h2>

          <div className="steps-grid">
            {[
              { num: '01', icon: '📷', title: 'Pointez', desc: 'Dirigez votre caméra vers la personne sourde' },
              { num: '02', icon: '🤖', title: 'Analyse IA', desc: 'Notre modèle EfficientNet analyse en temps réel' },
              { num: '03', icon: '💬', title: 'Traduction', desc: 'Le texte apparaît et est lu à voix haute' },
              { num: '04', icon: '📤', title: 'Partagez', desc: 'Copiez ou envoyez via WhatsApp' },
            ].map((step, i) => (
              <div key={i} className="step-card reveal">
                <div className="step-num">{step.num}</div>
                <div className="step-icon">{step.icon}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section reveal">
        <div className="cta-inner">
          <div className="cta-glow"></div>
          <h2>Prêt à essayer SignVoice ?</h2>
          <p>Commencez à comprendre la langue des signes en temps réel</p>
          <Link to="/demo" className="btn-hero-primary large">
            Lancer la démonstration
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </Link>
        </div>
      </section>

    </div>
  );
}

export default Home;