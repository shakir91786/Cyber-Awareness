import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';

const TYPE_LABELS = { phishing: 'PHISHING', malware: 'MALWARE', social: 'SOCIAL ENG.', wifi: 'WIFI ATTACK', qr: 'QR SCAM', ransomware: 'RANSOMWARE', mixed: 'MIXED' };
const OPTION_KEYS = ['A', 'B', 'C', 'D', 'E'];

const HackedOverlay = () => (
  <div className="hacked-overlay">
    <div className="hacked-text animate-glitch">SYSTEM COMPROMISED</div>
    <div style={{ fontFamily: 'var(--font-mono)', color: '#ff0000', marginTop: '1rem', fontSize: '0.9rem' }}>WRONG CHOICE — SECURITY BREACH</div>
    <div style={{ fontFamily: 'var(--font-mono)', color: '#555', marginTop: '0.5rem', fontSize: '0.78rem' }}>Resuming simulation in 2s...</div>
  </div>
);

const QuestionVisual = ({ visual }) => {
  if (!visual?.type) return null;
  if (visual.type === 'email') return (
    <div style={{ background: '#0d1117', borderRadius: 8, overflow: 'hidden', marginBottom: '1rem', border: '1px solid #222', fontSize: '0.8rem' }}>
      <div style={{ background: '#161b22', padding: '0.5rem 0.9rem', color: '#8b949e' }}>
        From: <span style={{ color: '#ff8888' }}>{visual.from}</span> &nbsp;|&nbsp; To: you@company.com
      </div>
      <div style={{ background: '#0f3460', padding: '0.4rem 0.9rem', color: '#ff6b6b', fontWeight: 700 }}>{visual.subject}</div>
      <div style={{ padding: '0.9rem', color: '#cdd9e5', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{visual.body}</div>
    </div>
  );
  if (visual.type === 'chat') return (
    <div style={{ background: '#1c1f26', borderRadius: 8, padding: '0.9rem', marginBottom: '1rem', border: '1px solid #333' }}>
      <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#4a3060', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', flexShrink: 0 }}>{visual.name?.[0]}</div>
        <div>
          <div style={{ fontSize: '0.72rem', color: '#888', marginBottom: '0.25rem' }}>{visual.name}</div>
          <div style={{ background: '#1e3a2a', borderRadius: '4px 12px 12px 12px', padding: '0.6rem 0.9rem', fontSize: '0.82rem', color: 'var(--text)', maxWidth: 300, lineHeight: 1.5 }}>{visual.msg}</div>
        </div>
      </div>
    </div>
  );
  return null;
};

const LevelComplete = ({ results, score, level, totalScore, onRetry, onDashboard }) => {
  const correct = results.filter(r => r.correct).length;
  const total = results.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const grade = pct >= 90 ? 'S' : pct >= 75 ? 'A' : pct >= 60 ? 'B' : pct >= 40 ? 'C' : 'D';
  const gradeColor = pct >= 90 ? 'var(--green)' : pct >= 75 ? 'var(--amber)' : pct >= 60 ? 'var(--blue)' : 'var(--red)';

  return (
    <div className="page-center" style={{ zIndex: 1, position: 'relative' }}>
      <div className="card animate-fade" style={{ maxWidth: 560, width: '100%', textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--font-head)', fontSize: '0.7rem', color: 'var(--text3)', letterSpacing: 2, marginBottom: '0.5rem' }}>MISSION COMPLETE</div>
        <div style={{ fontFamily: 'var(--font-head)', fontSize: '5rem', color: gradeColor, letterSpacing: 4, lineHeight: 1 }}>{grade}</div>
        <div style={{ fontFamily: 'var(--font-head)', fontSize: '1.3rem', color: 'var(--green)', margin: '0.5rem 0 0.25rem' }}>{level?.name}</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--text2)', marginBottom: '1.5rem' }}>{correct}/{total} correct — {pct}% accuracy</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <div className="card text-center"><div style={{ fontFamily: 'var(--font-head)', fontSize: '1.8rem', color: 'var(--amber)' }}>{score}</div><div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text3)' }}>POINTS EARNED</div></div>
          <div className="card text-center"><div style={{ fontFamily: 'var(--font-head)', fontSize: '1.8rem', color: 'var(--green)' }}>{totalScore.toLocaleString()}</div><div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text3)' }}>TOTAL SCORE</div></div>
        </div>

        <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', borderRadius: 8, padding: '1rem', marginBottom: '1.5rem', textAlign: 'left', maxHeight: 200, overflowY: 'auto' }}>
          {results.map((r, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', padding: '0.4rem 0', borderTop: i > 0 ? '1px solid rgba(26,74,42,0.3)' : 'none' }}>
              <span style={{ flexShrink: 0 }}>{r.correct ? '✓' : '✗'}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.73rem', color: r.correct ? 'var(--green2)' : 'var(--text3)', flex: 1 }}>{r.question?.substring(0, 65)}...</span>
              <span style={{ fontFamily: 'var(--font-head)', fontSize: '0.73rem', color: 'var(--amber)', flexShrink: 0 }}>+{r.points}</span>
            </div>
          ))}
        </div>

        <button className="btn btn-primary mb-1" onClick={onDashboard}>RETURN TO HQ</button>
        <button className="btn btn-secondary" onClick={onRetry}>RETRY MISSION</button>
      </div>
    </div>
  );
};

const GamePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    currentLevel, questions, currentQIdx,
    sessionScore, sessionCorrect, sessionTotal,
    selectedAnswer, showFeedback, answerResult,
    timer, levelResults, gamePhase, loading,
    submitAnswer, nextQuestion, resetGame, startLevel, levels,
  } = useGame();

  const [showHacked, setShowHacked] = useState(false);

  // If game not started, redirect to dashboard
  useEffect(() => {
    if (!currentLevel && !loading && gamePhase === 'idle') {
      navigate('/dashboard');
    }
  }, [currentLevel, loading, gamePhase]);

  const handleAnswer = async (optionIdx) => {
    if (showFeedback) return;
    if (!answerResult?.correct && optionIdx !== -1 && currentLevel?.difficulty === 'EXPERT') {
      // Preview: we'll know after submit
    }
    const q = questions[currentQIdx];
    await submitAnswer(q._id || q.id, optionIdx, timer);

    // Show hacked screen for wrong on hard/expert levels
    const correct = optionIdx === q.correct;
    if (!correct && optionIdx !== -1 && ['HARD', 'EXPERT'].includes(currentLevel?.difficulty)) {
      setShowHacked(true);
      setTimeout(() => setShowHacked(false), 2000);
    }
  };

  const handleRetry = async () => {
    if (currentLevel) {
      try { await startLevel(currentLevel); }
      catch { navigate('/dashboard'); }
    }
  };

  if (gamePhase === 'complete') {
    return <LevelComplete
      results={levelResults} score={sessionScore}
      level={currentLevel} totalScore={user?.totalScore || 0}
      onRetry={handleRetry}
      onDashboard={() => { resetGame(); navigate('/dashboard'); }}
    />;
  }

  if (!questions.length || currentQIdx >= questions.length) {
    return <div className="page-center" style={{ zIndex: 1, position: 'relative', fontFamily: 'var(--font-mono)', color: 'var(--green)' }}>LOADING...</div>;
  }

  const q = questions[currentQIdx];
  const timerPct = (timer / 30) * 100;
  const timerUrgent = timer <= 8;

  return (
    <div className="page" style={{ zIndex: 1, position: 'relative' }}>
      {showHacked && <HackedOverlay />}
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '0 1rem' }}>
        {/* Game Header */}
        <div className="card flex items-center justify-between mb-2 animate-fade" style={{ padding: '0.75rem 1.2rem' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text2)' }}>{currentLevel?.name}</div>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.2rem' }}>
              <span className={`badge badge-${currentLevel?.type}`}>{currentLevel?.type?.toUpperCase()}</span>
              <span className={`badge badge-${currentLevel?.difficulty?.toLowerCase()}`}>{currentLevel?.difficulty}</span>
            </div>
          </div>
          <div className="text-center">
            <div style={{ fontFamily: 'var(--font-head)', fontSize: '1.6rem', color: timerUrgent ? 'var(--red)' : 'var(--green)', transition: 'color 0.3s' }}>{timer}s</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text3)' }}>TIME LEFT</div>
          </div>
          <div className="text-right">
            <div style={{ fontFamily: 'var(--font-head)', fontSize: '1.3rem', color: 'var(--amber)' }}>{sessionScore}</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text3)' }}>SESSION PTS</div>
          </div>
        </div>

        {/* Timer bar */}
        <div className="progress-bar mb-2" style={{ height: 4 }}>
          <div className="progress-fill" style={{ width: `${timerPct}%`, background: timerUrgent ? 'var(--red)' : undefined, transition: 'width 0.5s linear, background 0.3s' }} />
        </div>

        {/* Q counter */}
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text3)', marginBottom: '0.75rem' }}>
          SCENARIO {currentQIdx + 1} OF {questions.length}
          <span style={{ float: 'right', color: 'var(--green2)' }}>{sessionCorrect}/{sessionTotal} correct</span>
        </div>

        {/* Question card */}
        <div className="card animate-fade" style={{ borderColor: 'var(--border2)', marginBottom: '1rem' }}>
          {/* Header */}
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className={`badge badge-${q.type}`}>{TYPE_LABELS[q.type] || q.type}</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text3)' }}>REAL-WORLD SCENARIO</span>
          </div>

          {/* Question text */}
          <div style={{ fontSize: '0.92rem', color: 'var(--text)', lineHeight: 1.7, marginBottom: '1rem' }}>{q.question}</div>

          {/* Visual */}
          <QuestionVisual visual={q.visual} />

          {/* Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {q.options?.map((opt, i) => {
              let borderColor = 'var(--border)';
              let bg = 'rgba(0,255,136,0.02)';
              let color = 'var(--text)';
              if (showFeedback) {
                if (i === (answerResult?.correctAnswer ?? q.correct)) { borderColor = '#00cc44'; bg = 'rgba(0,200,68,0.08)'; color = '#00cc44'; }
                else if (i === selectedAnswer && i !== (answerResult?.correctAnswer ?? q.correct)) { borderColor = 'var(--red)'; bg = 'rgba(255,68,68,0.08)'; color = 'var(--red)'; }
              }
              return (
                <button
                  key={i}
                  disabled={showFeedback}
                  onClick={() => handleAnswer(i)}
                  style={{ background: bg, border: `1px solid ${borderColor}`, color, padding: '0.85rem 1.1rem', borderRadius: 8, cursor: showFeedback ? 'not-allowed' : 'pointer', textAlign: 'left', display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: '0.88rem', lineHeight: 1.5, transition: 'all 0.15s', fontFamily: 'inherit' }}
                  onMouseEnter={e => { if (!showFeedback) e.currentTarget.style.borderColor = 'var(--green3)'; }}
                  onMouseLeave={e => { if (!showFeedback) e.currentTarget.style.borderColor = 'var(--border)'; }}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', minWidth: 22, height: 22, border: '1px solid', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>{OPTION_KEYS[i]}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Feedback */}
          {showFeedback && (
            <div className="animate-fade" style={{ marginTop: '1rem', padding: '1rem', borderRadius: 8, background: answerResult?.correct ? 'rgba(0,200,68,0.07)' : 'rgba(255,68,68,0.07)', border: `1px solid ${answerResult?.correct ? '#00cc44' : 'var(--red)'}` }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', fontWeight: 700, color: answerResult?.correct ? 'var(--green)' : 'var(--red)', marginBottom: '0.4rem' }}>
                {answerResult?.timedOut ? '⏰ TIME OUT!' : answerResult?.correct ? `✓ CORRECT! +${answerResult.points} pts` : '✗ WRONG!'}
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text2)', lineHeight: 1.6 }}>{answerResult?.explanation || q.explanation}</div>
              <button className="btn btn-primary mt-2" style={{ marginTop: '0.9rem' }} onClick={nextQuestion}>
                {currentQIdx < questions.length - 1 ? 'NEXT SCENARIO ▶' : 'VIEW RESULTS ▶'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GamePage;
