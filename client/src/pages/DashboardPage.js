import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { useGame } from '../context/GameContext';

const DIFFICULTY_ORDER = { EASY: 0, MEDIUM: 1, HARD: 2, EXPERT: 3 };

const ACHIEVEMENTS = [
  { id: 'FIRST_BLOOD', icon: '🎯', name: 'First Blood',   desc: 'Complete your first level' },
  { id: 'DEFENDER',    icon: '🛡️', name: 'Defender',      desc: 'Complete 5 levels' },
  { id: 'MASTERMIND',  icon: '🧠', name: 'Mastermind',    desc: 'Complete all 10 levels' },
  { id: 'PERFECT',     icon: '💯', name: 'Perfect Score',  desc: '100% on any level' },
  { id: 'SPEED',       icon: '⚡', name: 'Speed Demon',   desc: 'Answer in under 5 seconds' },
  { id: 'STREAK',      icon: '🔥', name: 'On Fire',       desc: '5 correct answers in a row' },
];

const DashboardPage = () => {
  const { user } = useAuth();
  const { levels, fetchLevels, startLevel, loading } = useGame();
  const navigate = useNavigate();
  const [starting, setStarting] = useState(null);

  useEffect(() => { fetchLevels(); }, []);

  const handleStartLevel = async (level) => {
    if (level.locked) { toast.error(`Need ${level.unlockScore} pts to unlock this level`); return; }
    try {
      setStarting(level.levelNumber);
      await startLevel(level);
      navigate(`/game/${level.levelNumber}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load level');
    } finally { setStarting(null); }
  };

  const score = user?.totalScore || 0;
  const completed = user?.completedLevels || [];
  const accuracy = user?.totalAttempts > 0 ? Math.round((user.totalCorrect / user.totalAttempts) * 100) : 0;
  const tier = score < 200 ? 'RECRUIT' : score < 500 ? 'AGENT' : score < 1000 ? 'SPECIALIST' : score < 2000 ? 'ANALYST' : score < 5000 ? 'EXPERT' : 'GRANDMASTER';
  const tierColor = score < 200 ? 'var(--text3)' : score < 500 ? 'var(--text2)' : score < 1000 ? 'var(--blue)' : score < 2000 ? 'var(--amber)' : 'var(--green)';

  return (
    <div className="page" style={{ position: 'relative', zIndex: 1 }}>
      <div className="container">
        {/* Header */}
        <div className="flex items-center justify-between mb-3 animate-fade">
          <div>
            <div style={{ fontFamily: 'var(--font-head)', fontSize: '0.7rem', color: 'var(--text3)', letterSpacing: 2 }}>AGENT STATUS</div>
            <h1 style={{ fontSize: '1.5rem', color: tierColor }}>{tier} CLEARANCE</h1>
          </div>
          <div className="text-right" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text2)' }}>
            <div>{completed.length}/{levels.length} levels cleared</div>
            <div style={{ color: 'var(--green)' }}>Agent: {user?.username}</div>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {[
            { val: score.toLocaleString(), label: 'TOTAL POINTS',    color: 'var(--amber)'  },
            { val: completed.length,        label: 'LEVELS CLEARED', color: 'var(--green)'  },
            { val: `${accuracy}%`,          label: 'ACCURACY',       color: 'var(--blue)'   },
            { val: user?.totalAttempts || 0, label: 'SCENARIOS FACED', color: 'var(--purple)'},
          ].map(s => (
            <div key={s.label} className="card text-center">
              <div style={{ fontFamily: 'var(--font-head)', fontSize: '2rem', color: s.color, marginBottom: '0.2rem' }}>{s.val}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text3)', letterSpacing: 1 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Levels */}
        <div className="section-title">MISSION SELECT</div>
        {loading ? (
          <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text3)', padding: '2rem 0' }}>LOADING MISSIONS...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {levels.map((lvl) => {
              const isComplete = completed.includes(lvl.levelNumber);
              const isLocked   = lvl.locked;
              const isLoading  = starting === lvl.levelNumber;
              const typeColor  = { phishing: 'var(--red)', malware: 'var(--amber)', social: 'var(--purple)', wifi: 'var(--blue)', qr: 'var(--green2)', mixed: 'var(--green)', ransomware: 'var(--red)' }[lvl.type] || 'var(--text2)';

              return (
                <div
                  key={lvl.levelNumber}
                  className="card card-glow animate-fade"
                  onClick={() => handleStartLevel(lvl)}
                  style={{
                    cursor: isLocked ? 'not-allowed' : 'pointer',
                    opacity: isLocked ? 0.55 : 1,
                    borderColor: isComplete ? 'var(--green4)' : isLocked ? 'var(--border)' : 'var(--border2)',
                    position: 'relative', overflow: 'hidden',
                    transition: 'all 0.25s',
                  }}
                >
                  {isLocked && <div style={{ position: 'absolute', top: '1rem', right: '1rem', fontSize: '1.1rem', opacity: 0.5 }}>🔒</div>}
                  <div style={{ fontFamily: 'var(--font-head)', fontSize: '0.68rem', color: 'var(--text3)', letterSpacing: 2, marginBottom: '0.3rem' }}>
                    LEVEL {String(lvl.levelNumber).padStart(2, '0')}
                  </div>
                  <div style={{ fontFamily: 'var(--font-head)', fontSize: '0.95rem', color: isLocked ? 'var(--text3)' : 'var(--green)', marginBottom: '0.4rem', letterSpacing: 1 }}>{lvl.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text2)', marginBottom: '0.8rem', lineHeight: 1.5 }}>{lvl.description}</div>

                  <div className="flex items-center gap-1" style={{ flexWrap: 'wrap' }}>
                    <span className={`badge badge-${lvl.type}`}>{lvl.type?.toUpperCase()}</span>
                    <span className={`badge badge-${lvl.difficulty?.toLowerCase()}`}>{lvl.difficulty}</span>
                    <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: typeColor }}>+{lvl.xpReward} XP</span>
                  </div>

                  {isComplete && (
                    <div style={{ marginTop: '0.6rem', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#1d1dad' }}>✓ COMPLETE</div>
                  )}

                  {isLocked && (
                    <div style={{ marginTop: '0.6rem' }}>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${Math.min(100, Math.round((score / lvl.unlockScore) * 100))}%` }} />
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.67rem', color: 'var(--text3)', marginTop: 3 }}>
                        {score}/{lvl.unlockScore} pts needed
                      </div>
                    </div>
                  )}

                  {isLoading && (
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--green)' }}>
                      LOADING...
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Achievements */}
        <div className="section-title">ACHIEVEMENTS</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px,1fr))', gap: '0.8rem' }}>
          {ACHIEVEMENTS.map(a => {
            const earned = (user?.badges || []).includes(a.id);
            return (
              <div key={a.id} className="card text-center" style={{ opacity: earned ? 1 : 0.4, borderColor: earned ? 'var(--amber)' : 'var(--border)', transition: 'all 0.2s' }} title={a.desc}>
                <div style={{ fontSize: '1.8rem', marginBottom: '0.4rem' }}>{a.icon}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text2)' }}>{a.name}</div>
                {earned && <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--amber)', marginTop: '0.25rem' }}>EARNED</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
