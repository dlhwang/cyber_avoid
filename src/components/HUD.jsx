import React from 'react';
import { Volume2, VolumeX, Pause, Play, Shield, Clock, Zap, Bot } from 'lucide-react';

export default function HUD({
  score,
  combo,
  highScore,
  muted,
  onMuteToggle,
  isPaused,
  onPauseToggle,
  autoPilot,
  onAutoPilotToggle,
  activeItems
}) {
  return (
    <div style={{
      width: '100%',
      maxWidth: '400px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      marginBottom: '12px'
    }}>
      {/* Top Controls Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 16px',
        borderRadius: '12px',
        background: 'rgba(18, 22, 40, 0.75)',
        border: '1px solid rgba(0, 240, 255, 0.2)',
        backdropFilter: 'blur(10px)'
      }}>
        {/* Score & HighScore */}
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', letterSpacing: '1px' }}>SCORE</div>
          <div className="cyber-font glow-text-cyan" style={{ fontSize: '1.4rem', fontWeight: 800 }}>
            {score.toLocaleString()}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', letterSpacing: '1px', textAlign: 'right' }}>HIGH SCORE</div>
          <div className="cyber-font glow-text-gold" style={{ fontSize: '1.2rem', fontWeight: 700, textAlign: 'right' }}>
            {highScore.toLocaleString()}
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            className="btn-icon"
            onClick={onAutoPilotToggle}
            title={autoPilot ? 'AI 오토파일럿 끄기' : 'AI 오토파일럿 켜기 (Rule-Based)'}
            style={{
              borderColor: autoPilot ? '#00ff66' : 'rgba(255, 255, 255, 0.15)',
              color: autoPilot ? '#00ff66' : 'var(--text-main)',
              background: autoPilot ? 'rgba(0, 255, 102, 0.15)' : 'rgba(255, 255, 255, 0.05)',
              boxShadow: autoPilot ? '0 0 10px rgba(0, 255, 102, 0.4)' : 'none'
            }}
          >
            <Bot size={18} />
          </button>
          <button className="btn-icon" onClick={onMuteToggle} title={muted ? '음소거 해제' : '음소거'}>
            {muted ? <VolumeX size={18} color="#ff3366" /> : <Volume2 size={18} color="#00f0ff" />}
          </button>
          <button className="btn-icon" onClick={onPauseToggle} title="일시정지">
            {isPaused ? <Play size={18} color="#ffb700" /> : <Pause size={18} />}
          </button>
        </div>
      </div>

      {/* Active Items & Combo Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 4px',
        minHeight: '24px'
      }}>
        {/* Active Powerups */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {activeItems.shield && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              fontSize: '0.75rem', color: '#00f0ff', background: 'rgba(0, 240, 255, 0.15)',
              padding: '2px 8px', borderRadius: '12px', border: '1px solid #00f0ff'
            }}>
              <Shield size={12} /> SHIELD
            </span>
          )}
          {activeItems.slowmo && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              fontSize: '0.75rem', color: '#ffb700', background: 'rgba(255, 183, 0, 0.15)',
              padding: '2px 8px', borderRadius: '12px', border: '1px solid #ffb700'
            }}>
              <Clock size={12} /> SLOW-MO
            </span>
          )}
          {activeItems.multiplier && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              fontSize: '0.75rem', color: '#00ff66', background: 'rgba(0, 255, 102, 0.15)',
              padding: '2px 8px', borderRadius: '12px', border: '1px solid #00ff66'
            }}>
              <Zap size={12} /> 2X SCORE
            </span>
          )}
        </div>

        {/* Combo Indicator */}
        {combo > 2 && (
          <div className="cyber-font glow-text-pink" style={{ fontSize: '0.85rem', fontWeight: 700 }}>
            {combo}x COMBO!
          </div>
        )}
      </div>
    </div>
  );
}
