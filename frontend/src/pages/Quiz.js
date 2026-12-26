import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './Quiz.css';
import { AUTH_API_URL } from '../config';

const QUESTIONS = [
  { q: 'Quel geste représente la lettre A ?', options: ['Poing fermé', 'Main ouverte', 'Index pointé', 'Deux doigts en V'], answer: 0 },
  { q: 'La lettre V en ASL ressemble à quoi ?', options: ['Un poing', 'Deux doigts écartés', 'Pouce levé', 'Main plate'], answer: 1 },
  { q: 'Combien de classes reconnaît SignVoice ?', options: ['26', '28', '29', '30'], answer: 2 },
  { q: 'Quelle est la précision du modèle SignVoice ?', options: ['88.44%', '95.44%', '98.44%', '99.44%'], answer: 2 },
  { q: 'La lettre L en ASL se fait avec...', options: ['Petit doigt levé', 'Pouce et index en L', 'Poing fermé', 'Trois doigts'], answer: 1 },
  { q: 'Que signifie ASL ?', options: ['African Sign Language', 'American Sign Language', 'Arabic Sign Language', 'Australian Sign Language'], answer: 1 },
  { q: 'La lettre O en ASL ressemble à...', options: ['Un V', 'Un cercle avec tous les doigts', 'Un poing ouvert', 'Index courbé'], answer: 1 },
  { q: 'Combien de personnes sourdes dans le monde ?', options: ['100 millions', '200 millions', '466 millions', '1 milliard'], answer: 2 },
  { q: 'La lettre I en ASL se fait avec...', options: ['L\'index', 'Le majeur', 'Le petit doigt', 'Le pouce'], answer: 2 },
  { q: 'Quel outil de Google utilise SignVoice pour détecter la main ?', options: ['TensorFlow', 'MediaPipe', 'Firebase', 'OpenCV'], answer: 1 },
];

function Quiz() {
  const { user, getToken, updateUser } = useAuth();
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [timerActive, setTimerActive] = useState(true);

  useEffect(() => {
    if (!timerActive || finished) return;
    if (timeLeft === 0) {
      handleAnswer(-1);
      return;
    }
    const t = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, timerActive, finished]);

  const handleAnswer = (idx) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    setTimerActive(false);
    if (idx === QUESTIONS[current].answer) {
      setScore(prev => prev + 1);
    }
  };

  const next = () => {
    if (current + 1 >= QUESTIONS.length) {
      setFinished(true);
      saveScore();
    } else {
      setCurrent(prev => prev + 1);
      setSelected(null);
      setAnswered(false);
      setTimeLeft(15);
      setTimerActive(true);
    }
  };

  const saveScore = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${AUTH_API_URL}/api/quiz/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify({ score, total: QUESTIONS.length, category: 'général' })
      });
      const data = await res.json();
      if (data.success) {
        updateUser({ quiz_score: data.new_score, level: data.level });
      }
    } catch (e) {}
  };

  const restart = () => {
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
    setAnswered(false);
    setTimeLeft(15);
    setTimerActive(true);
  };

  const pct = Math.round((score / QUESTIONS.length) * 100);

  if (finished) {
    return (
      <div className="quiz-page">
        <div className="quiz-result">
          <div className="result-emoji">
            {pct >= 80 ? '🏆' : pct >= 60 ? '👏' : '💪'}
          </div>
          <h1>Quiz terminé !</h1>
          <div className="result-score">
            <div className="score-big">{score}/{QUESTIONS.length}</div>
            <div className="score-pct">{pct}% de bonnes réponses</div>
          </div>
          <div className="result-msg">
            {pct >= 80 ? 'Excellent ! Vous maîtrisez bien la langue des signes !'
              : pct >= 60 ? 'Bien ! Continuez à pratiquer !'
              : 'Continuez à apprendre ! Consultez le dictionnaire.'}
          </div>
          {user && (
            <div className="result-points">
              +{score} points ajoutés à votre compte !
            </div>
          )}
          <div className="result-actions">
            <button className="quiz-btn primary" onClick={restart}>
              Rejouer
            </button>
            <a href="/dictionnaire" className="quiz-btn">
              Voir le dictionnaire
            </a>
          </div>
        </div>
      </div>
    );
  }

  const q = QUESTIONS[current];
  const progress = ((current) / QUESTIONS.length) * 100;

  return (
    <div className="quiz-page">
      <div className="quiz-hero">
        <div className="quiz-hero-bg"></div>
        <div className="quiz-hero-content">
          <div className="dict-tag">Quiz SignVoice</div>
          <h1>Testez vos connaissances</h1>
          <p>10 questions sur la langue des signes ASL</p>
        </div>
      </div>

      <div className="quiz-body">
        <div className="quiz-card">
          <div className="quiz-top">
            <div className="quiz-progress-wrap">
              <div className="quiz-progress-bar">
                <div className="quiz-progress-fill" style={{ width: `${progress}%` }}></div>
              </div>
              <span className="quiz-counter">{current + 1}/{QUESTIONS.length}</span>
            </div>
            <div className={`timer ${timeLeft <= 5 ? 'urgent' : ''}`}>
              {timeLeft}s
            </div>
          </div>

          <div className="quiz-score-display">Score : {score}</div>

          <h2 className="quiz-question">{q.q}</h2>

          <div className="options-grid">
            {q.options.map((opt, i) => {
              let cls = 'option';
              if (answered) {
                if (i === q.answer) cls += ' correct';
                else if (i === selected) cls += ' wrong';
              } else if (i === selected) {
                cls += ' selected';
              }
              return (
                <button key={i} className={cls} onClick={() => handleAnswer(i)} disabled={answered}>
                  <span className="opt-letter">{String.fromCharCode(65 + i)}</span>
                  {opt}
                </button>
              );
            })}
          </div>

          {answered && (
            <div className={`feedback ${selected === q.answer ? 'correct' : 'wrong'}`}>
              {selected === q.answer
                ? '✓ Bonne réponse !'
                : `✗ La bonne réponse était : ${q.options[q.answer]}`}
              <button className="next-btn" onClick={next}>
                {current + 1 >= QUESTIONS.length ? 'Voir les résultats' : 'Question suivante →'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Quiz;