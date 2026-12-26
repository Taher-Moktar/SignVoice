import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import './Demo.css';
import { PREDICT_API_URL } from '../config';

const WORD_SUGGESTIONS = {
  'A': ['Au revoir', 'Aide', 'Aller', 'Ami'],
  'B': ['Bonjour', 'Bonsoir', 'Bien', 'Besoin'],
  'C': ['Comment', 'Comprendre', 'Calme', 'Cafe'],
  'D': ['Douleur', 'Demain', 'Doucement', 'Dormir'],
  'E': ['Eau', 'Ecole', 'Ensemble', 'Enfant'],
  'F': ['Famille', 'Faim', 'Froid', 'Fatigue'],
  'G': ['Grand', 'Gauche', 'Gentil', 'Grave'],
  'H': ['Hopital', 'Heure', 'Heureux', 'Hier'],
  'I': ['Ici', 'Important', 'Impossible'],
  'J': ['Je', 'Joie', 'Journee', 'Jamais'],
  'K': ['Kilometre'],
  'L': ['Lent', 'Loin', 'Lumiere', 'Libre'],
  'M': ['Merci', 'Maison', 'Mange', 'Medecin'],
  'N': ['Non', 'Nom', 'Nuit', 'Nouveau'],
  'O': ['Oui', 'Ok', 'Ouvert'],
  'P': ['Partir', 'Parler', 'Peur', 'Police'],
  'Q': ['Quoi', 'Quand', 'Quelque'],
  'R': ['Rapide', 'Repos', 'Revenir', 'Rouge'],
  'S': ['Salut', 'Soin', 'Sortir', 'Soif'],
  'T': ['Toi', 'Tard', 'Telephone', 'Triste'],
  'U': ['Urgent', 'Utile'],
  'V': ['Vite', 'Venir', 'Voiture', 'Vouloir'],
  'W': ['Water', 'Wifi'],
  'X': [],
  'Y': ['Yeux'],
  'Z': ['Zero'],
};

function Demo() {
  const { t } = useTranslation();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);
  const pauseTimerRef = useRef(null);
  const recentPredictions = useRef([]);
  const lastStable = useRef(null);
  const stableCount = useRef(0);
  const lastAddedLetter = useRef(null);
  const lastAddedTime = useRef(0);
  const streamRef = useRef(null);
  const currentWordRef = useRef('');

  const [prediction, setPrediction] = useState(null);
  const [confidence, setConfidence] = useState(0);
  const [isDetecting, setIsDetecting] = useState(false);
  const [formedWord, setFormedWord] = useState('');
  const [fullText, setFullText] = useState('');
  const [top3, setTop3] = useState([]);
  const [cameraReady, setCameraReady] = useState(false);
  const [history, setHistory] = useState([]);
  const [copied, setCopied] = useState(false);
  const [autoMode, setAutoMode] = useState(true);
  const [status, setStatus] = useState('inactive');
  const [facingMode, setFacingMode] = useState('user');
  const [darkMode, setDarkMode] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  // Sync currentWordRef avec formedWord
  useEffect(() => {
    currentWordRef.current = formedWord;
  }, [formedWord]);

  // Camera
  const startCamera = useCallback(async (mode) => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode }
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      setCameraReady(true);
    } catch (err) {
      console.error('Erreur camera:', err);
    }
  }, []);

  useEffect(() => {
    startCamera('user');
  }, [startCamera]);

  const flipCamera = () => {
    const newMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(newMode);
    startCamera(newMode);
  };

  // Suggestions
  useEffect(() => {
    if (formedWord.length > 0) {
      const firstLetter = formedWord[0].toUpperCase();
      const suggs = WORD_SUGGESTIONS[firstLetter] || [];
      const filtered = suggs.filter(w =>
        w.toUpperCase().startsWith(formedWord.toUpperCase())
      );
      setSuggestions(filtered.slice(0, 4));
    } else {
      setSuggestions([]);
    }
  }, [formedWord]);

  // Synthèse vocale - lit le MOT COMPLET
  const speakText = useCallback((text) => {
    if (!text || !text.trim()) return;
    window.speechSynthesis.cancel();
    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(text.trim());
      utterance.lang = 'fr-FR';
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      window.speechSynthesis.speak(utterance);
    }, 100);
  }, []);

  const captureAndPredict = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = 224;
    canvas.height = 224;
    ctx.drawImage(videoRef.current, 0, 0, 224, 224);
    const imageData = canvas.toDataURL('image/jpeg', 0.8);

    try {
      const response = await fetch(`${PREDICT_API_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageData })
      });
      const data = await response.json();

      if (data.success) {
        if (data.confidence > 0.55 &&
            data.prediction !== 'nothing' &&
            data.prediction !== 'space') {

          recentPredictions.current.push(data.prediction);
          if (recentPredictions.current.length > 8)
            recentPredictions.current.shift();

          const counts = {};
          recentPredictions.current.forEach(p =>
            counts[p] = (counts[p] || 0) + 1
          );
          const majority = Object.keys(counts).reduce((a, b) =>
            counts[a] > counts[b] ? a : b
          );

          setPrediction(majority);
          setConfidence(data.confidence);
          setTop3(data.top3 || []);
          setStatus('detecting');

          if (counts[majority] >= 5) {
            if (majority === lastStable.current) {
              stableCount.current += 1;
            } else {
              lastStable.current = majority;
              stableCount.current = 1;
            }

            if (autoMode && stableCount.current === 5) {
              const now = Date.now();
              if (majority !== lastAddedLetter.current ||
                  now - lastAddedTime.current > 2000) {

                setFormedWord(prev => {
                  const newWord = prev + majority;
                  currentWordRef.current = newWord;
                  return newWord;
                });

                lastAddedLetter.current = majority;
                lastAddedTime.current = now;
                stableCount.current = 0;

                setHistory(prev => [
                  {
                    letter: majority,
                    confidence: data.confidence,
                    time: new Date().toLocaleTimeString()
                  },
                  ...prev.slice(0, 9)
                ]);

                setStatus('added');

                // Reset timer pause
                if (pauseTimerRef.current)
                  clearTimeout(pauseTimerRef.current);

                pauseTimerRef.current = setTimeout(() => {
                  const wordToSpeak = currentWordRef.current;
                  if (wordToSpeak && wordToSpeak.trim().length > 0) {
                    // Lit le MOT COMPLET - pas lettre par lettre
                    speakText(wordToSpeak);
                    setFullText(old =>
                      old + (old ? ' ' : '') + wordToSpeak
                    );
                    setStatus('speaking');
                    setTimeout(() => setStatus('detecting'), 2000);
                  }
                  setFormedWord('');
                  currentWordRef.current = '';
                  lastAddedLetter.current = null;
                  recentPredictions.current = [];
                  lastStable.current = null;
                  stableCount.current = 0;
                }, 2500);
              }
            }
          }
        } else {
          setStatus(data.hand_detected ? 'detecting' : 'searching');
        }
      }
    } catch (err) {
      setStatus('error');
    }
  }, [autoMode, speakText]);

  const toggleDetection = () => {
    if (isDetecting) {
      clearInterval(intervalRef.current);
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
      setIsDetecting(false);
      setStatus('inactive');
      recentPredictions.current = [];
      lastStable.current = null;
      stableCount.current = 0;
    } else {
      setIsDetecting(true);
      setStatus('searching');
      intervalRef.current = setInterval(captureAndPredict, 300);
    }
  };

  const speak = () => {
    const text = (fullText + (formedWord ? ' ' + formedWord : '')).trim();
    speakText(text);
  };

  const copyText = () => {
    const text = (fullText + (formedWord ? ' ' + formedWord : '')).trim();
    if (text) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareWhatsApp = () => {
    const text = (fullText + (formedWord ? ' ' + formedWord : '')).trim();
    if (text)
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareFacebook = () => {
    const text = (fullText + (formedWord ? ' ' + formedWord : '')).trim();
    if (text)
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(text)}`,
        '_blank'
      );
  };

  const shareMessenger = () => {
    const text = (fullText + (formedWord ? ' ' + formedWord : '')).trim();
    if (text)
      window.open(
        `https://www.facebook.com/dialog/send?link=${encodeURIComponent(window.location.href)}&app_id=291494977528556&redirect_uri=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(text)}`,
        '_blank'
      );
  };

  const clearAll = () => {
    setFormedWord('');
    setFullText('');
    setSuggestions([]);
    currentWordRef.current = '';
    recentPredictions.current = [];
    lastStable.current = null;
    stableCount.current = 0;
    lastAddedLetter.current = null;
    if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    window.speechSynthesis.cancel();
  };

  const applySuggestion = (word) => {
    setFormedWord('');
    currentWordRef.current = '';
    setFullText(prev => prev + (prev ? ' ' : '') + word);
    setSuggestions([]);
    speakText(word);
  };

  const getStatusLabel = () => {
    switch(status) {
      case 'inactive': return 'Inactif';
      case 'searching': return 'Recherche de main...';
      case 'detecting': return 'Analyse en cours...';
      case 'added': return 'Lettre ajoutée !';
      case 'speaking': return 'Lecture du mot...';
      case 'error': return 'Backend non disponible';
      default: return '';
    }
  };

  const getStatusColor = () => {
    switch(status) {
      case 'added': return '#4ade80';
      case 'speaking': return '#f59e0b';
      case 'error': return '#ef4444';
      case 'detecting': return '#60a5fa';
      default: return '#94a3b8';
    }
  };

  const combinedText = (
    fullText + (formedWord ? (fullText ? ' ' : '') + formedWord : '')
  ).trim();

  return (
    <div className={`demo-page ${darkMode ? 'dark' : ''}`}>
      <div className="demo-header">
        <div>
          <h1>{t('demo.title')}</h1>
          <p>{t('demo.subtitle')}</p>
        </div>
        <button
          className="dark-toggle"
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>

      <div className="demo-layout">

        {/* Camera */}
        <div className="camera-section">
          <div className="camera-wrap">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="camera-feed"
              style={{
                transform: facingMode === 'user' ? 'scaleX(-1)' : 'none'
              }}
            />
            <canvas ref={canvasRef} style={{ display: 'none' }} />

            {isDetecting && (
              <div className="scan-frame">
                <div className="scan-line"></div>
                <div className="corner tl"></div>
                <div className="corner tr"></div>
                <div className="corner bl"></div>
                <div className="corner br"></div>
              </div>
            )}

            <div
              className="status-pill"
              style={{ borderColor: getStatusColor() }}
            >
              <span
                className="status-dot"
                style={{ background: getStatusColor() }}
              ></span>
              {getStatusLabel()}
            </div>

            <button
              className="flip-btn"
              onClick={flipCamera}
              title="Inverser la caméra"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
            </button>
          </div>

          <button
            className={`btn-detect ${isDetecting ? 'stop' : 'start'}`}
            onClick={toggleDetection}
            disabled={!cameraReady}
          >
            {isDetecting ? t('demo.stop') : t('demo.start')}
          </button>

          <div className="mode-toggle">
            <span className="mode-label">Mode automatique</span>
            <button
              className={`toggle-btn ${autoMode ? 'on' : 'off'}`}
              onClick={() => setAutoMode(!autoMode)}
            >
              {autoMode ? 'ON' : 'OFF'}
            </button>
            <span className="mode-hint">
              {autoMode
                ? 'Lettres ajoutées automatiquement'
                : 'Mode manuel'}
            </span>
          </div>

          <div className="tips-box">
            <div className="tips-title">{t('demo.tips')}</div>
            <div className="tip">{t('demo.tip1')}</div>
            <div className="tip">{t('demo.tip2')}</div>
            <div className="tip">{t('demo.tip3')}</div>
            <div className="tip">{t('demo.tip4')}</div>
            <div className="tip">Pause 2.5s = lecture automatique du mot</div>
          </div>
        </div>

        {/* Results */}
        <div className="results-section">

          {/* Prédiction */}
          <div className="prediction-box">
            <div className="pred-label">{t('demo.detected')}</div>
            <div className="pred-letter">{prediction || '—'}</div>
            <div className="pred-confidence">
              <div className="conf-label">
                <span>{t('demo.confidence')}</span>
                <span>{(confidence * 100).toFixed(1)}%</span>
              </div>
              <div className="conf-track">
                <div
                  className="conf-fill"
                  style={{ width: `${confidence * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Top 3 */}
          <div className="results-box">
            <div className="box-title">{t('demo.top3')}</div>
            {top3.length > 0 ? top3.map((item, i) => (
              <div key={i} className="top3-row">
                <span className="rank">{i + 1}</span>
                <span className="t3-letter">{item.letter}</span>
                <div className="t3-track">
                  <div
                    className="t3-fill"
                    style={{ width: `${item.confidence * 100}%` }}
                  ></div>
                </div>
                <span className="t3-pct">
                  {(item.confidence * 100).toFixed(1)}%
                </span>
              </div>
            )) : (
              <div className="empty-state">{t('demo.placeholder')}</div>
            )}
          </div>

          {/* Texte traduit */}
          <div className="results-box translation-box">
            <div className="box-title">Texte traduit</div>

            {/* Mot en cours */}
            {formedWord && (
              <div className="current-word-wrap">
                <div className="current-word-label">En cours...</div>
                <div className="current-word">
                  {formedWord.split('').map((l, i) => (
                    <span key={i} className="word-char">{l}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Suggestions */}
            {suggestions.length > 0 && (
              <div className="suggestions-wrap">
                <div className="suggestions-label">Suggestions</div>
                <div className="suggestions-list">
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      className="suggestion-btn"
                      onClick={() => applySuggestion(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Texte complet */}
            <div className="full-text-display">
              {combinedText || (
                <span className="word-placeholder">
                  {t('demo.placeholder')}
                </span>
              )}
            </div>

            {/* Partage */}
            <div className="share-actions">
              <button
                className="share-btn whatsapp-btn"
                onClick={shareWhatsApp}
                disabled={!combinedText}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                WhatsApp
              </button>

              <button
                className="share-btn messenger-btn"
                onClick={shareMessenger}
                disabled={!combinedText}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.373 0 0 4.974 0 11.111c0 3.498 1.744 6.614 4.469 8.652V24l4.088-2.242c1.092.3 2.246.464 3.443.464 6.627 0 12-4.975 12-11.111S18.627 0 12 0zm1.191 14.963l-3.055-3.26-5.963 3.26L10.732 8l3.131 3.26L19.752 8l-6.561 6.963z"/>
                </svg>
                Messenger
              </button>

              <button
                className="share-btn facebook-btn"
                onClick={shareFacebook}
                disabled={!combinedText}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                Facebook
              </button>
            </div>

            {/* Actions */}
            <div className="word-actions">
              {!autoMode && (
                <button
                  className="word-btn primary"
                  onClick={() => {
                    if (prediction && prediction !== 'nothing') {
                      setFormedWord(prev => {
                        const newWord = prev + prediction;
                        currentWordRef.current = newWord;
                        return newWord;
                      });
                    }
                  }}
                  disabled={!prediction || prediction === 'nothing'}
                >
                  + {prediction || '?'}
                </button>
              )}
              <button
                className="word-btn speak"
                onClick={speak}
                disabled={!combinedText}
              >
                {t('demo.speak')}
              </button>
              <button
                className="word-btn copy"
                onClick={copyText}
                disabled={!combinedText}
              >
                {copied ? 'Copié !' : t('demo.copy')}
              </button>
              <button
                className="word-btn danger"
                onClick={clearAll}
                disabled={!combinedText}
              >
                {t('demo.clear')}
              </button>
            </div>
          </div>
        </div>

        {/* Historique */}
        <div className="history-section">
          <div className="box-title">{t('demo.history')}</div>
          {history.length === 0 && (
            <div className="empty-state">{t('demo.placeholder')}</div>
          )}
          {history.map((item, i) => (
            <div key={i} className="history-row">
              <span className="h-letter">{item.letter}</span>
              <span className="h-conf">
                {(item.confidence * 100).toFixed(0)}%
              </span>
              <span className="h-time">{item.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Demo;