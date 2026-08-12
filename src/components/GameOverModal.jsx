import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Trophy, Flame, Timer, ShieldAlert } from 'lucide-react';

export default function GameOverModal({ stats, isNewHighScore, onRestart }) {
  useEffect(() => {
    if (isNewHighScore) {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 },
        colors: ['#00f0ff', '#ff007f', '#ffb700']
      });
    }
  }, [isNewHighScore]);

  if (!stats) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(5, 7, 15, 0.85)',
      backdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: '20px'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '380px',
        padding: '28px 24px',
        textAlign: 'center',
        boxShadow: '0 0 40px rgba(255, 51, 102, 0.3)',
        border: '1px solid rgba(255, 51, 102, 0.4)'
      }}>
        {/* Title */}
        <div style={{ marginBottom: '16px' }}>
          <h2 className="cyber-font glow-text-pink" style={{ fontSize: '2rem', letterSpacing: '2px' }}>
            GAME OVER
          </h2>
          {isNewHighScore ? (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              marginTop: '6px',
              padding: '4px 12px',
              borderRadius: '20px',
              background: 'rgba(255, 183, 0, 0.2)',
              border: '1px solid #ffb700',
              color: '#ffb700',
              fontSize: '0.85rem',
              fontWeight: 700
            }}>
              <Trophy size={14} /> NEW HIGH SCORE!
            </div>
          ) : (
            <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginTop: '4px' }}>
              장애물에 충돌했습니다!
            </p>
          )}
        </div>

        {/* Score Big Highlight */}
        <div style={{
          background: 'rgba(0, 0, 0, 0.4)',
          borderRadius: '12px',
          padding: '16px',
          margin: '16px 0',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>FINAL SCORE</div>
          <div className="cyber-font glow-text-cyan" style={{ fontSize: '2.5rem', fontWeight: 900 }}>
            {stats.score.toLocaleString()}
          </div>
        </div>

        {/* Detailed Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '8px',
          marginBottom: '24px'
        }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '10px 4px', borderRadius: '8px' }}>
            <ShieldAlert size={16} color="#00f0ff" style={{ margin: '0 auto 4px' }} />
            <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>피한 장애물</div>
            <div className="cyber-font" style={{ fontSize: '1.1rem', fontWeight: 700 }}>{stats.dodged}개</div>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '10px 4px', borderRadius: '8px' }}>
            <Flame size={16} color="#ff007f" style={{ margin: '0 auto 4px' }} />
            <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>최대 콤보</div>
            <div className="cyber-font" style={{ fontSize: '1.1rem', fontWeight: 700 }}>{stats.combo}x</div>
          </div>

          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '10px 4px', borderRadius: '8px' }}>
            <Timer size={16} color="#ffb700" style={{ margin: '0 auto 4px' }} />
            <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>생존 시간</div>
            <div className="cyber-font" style={{ fontSize: '1.1rem', fontWeight: 700 }}>{stats.survivalTime}초</div>
          </div>
        </div>

        {/* Action Button */}
        <button className="btn-cyber btn-cyber-pink" onClick={onRestart} style={{ width: '100%', padding: '14px' }}>
          <RotateCcw size={18} /> 다시 하기 (RETRY)
        </button>
      </div>
    </div>
  );
}
