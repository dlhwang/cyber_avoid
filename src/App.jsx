import React, { useState, useEffect, useRef, useCallback } from 'react';
import AvoidGame from './components/AvoidGame';
import HUD from './components/HUD';
import GameOverModal from './components/GameOverModal';
import SkinSelector from './components/SkinSelector';
import { sound } from './utils/audio';
import { Gamepad2, Info } from 'lucide-react';

export default function App() {
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('cyber_avoid_highscore') || '0', 10);
  });

  const [difficulty, setDifficulty] = useState('normal');
  const [skin, setSkin] = useState('cyan');
  const [controlMode, setControlMode] = useState('relative'); // 'relative' | 'direct' | 'dpad'
  const [showGuide, setShowGuide] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [autoPilot, setAutoPilot] = useState(false);
  const [gameOverStats, setGameOverStats] = useState(null);
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [restartSignal, setRestartSignal] = useState(0);
  const [currentScore, setCurrentScore] = useState(0);
  const [currentCombo, setCurrentCombo] = useState(0);
  const [activeItems, setActiveItems] = useState({ shield: false, slowmo: false, multiplier: false });

  // Mute Handler
  const handleMuteToggle = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    sound.setMuted(nextMuted);
  };

  // Pause Handler
  const handlePauseToggle = () => {
    setIsPaused((prev) => !prev);
  };

  // Auto-Pilot Handler
  const handleAutoPilotToggle = () => {
    setAutoPilot((prev) => !prev);
  };

  // Score & Stats Callback from Game Loop
  const handleScoreUpdate = useCallback((score, combo, items) => {
    setCurrentScore(score);
    setCurrentCombo(combo);
    if (items) setActiveItems(items);
  }, []);

  // Game Over Event
  const handleGameOver = (stats) => {
    setGameOverStats(stats);
    if (stats.score > highScore) {
      setHighScore(stats.score);
      localStorage.setItem('cyber_avoid_highscore', stats.score.toString());
      setIsNewHighScore(true);
    } else {
      setIsNewHighScore(false);
    }
  };

  // Restart Handler - Trigger game reset and auto-start
  const handleRestart = () => {
    setGameOverStats(null);
    setIsNewHighScore(false);
    setIsPaused(false);
    setCurrentScore(0);
    setCurrentCombo(0);
    setActiveItems({ shield: false, slowmo: false, multiplier: false });
    setRestartSignal((prev) => prev + 1);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '10px 8px',
      width: '100%',
      maxWidth: '440px',
      margin: '0 auto'
    }}>
      {/* Title Bar */}
      <div style={{ textAlign: 'center', marginBottom: '8px' }}>
        <h1 className="cyber-font glow-text-cyan app-title-h1" style={{
          fontSize: '1.7rem',
          fontWeight: 900,
          letterSpacing: '2px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px'
        }}>
          <Gamepad2 size={26} color="#00f0ff" /> CYBER AVOID
        </h1>
        <p style={{ color: 'var(--text-dim)', fontSize: '0.78rem', marginTop: '2px' }}>
          모바일/데스크톱 완벽 최적화 아케이드
        </p>
      </div>

      {/* HUD Component */}
      <HUD
        score={currentScore}
        combo={currentCombo}
        highScore={highScore}
        muted={muted}
        onMuteToggle={handleMuteToggle}
        isPaused={isPaused}
        onPauseToggle={handlePauseToggle}
        autoPilot={autoPilot}
        onAutoPilotToggle={handleAutoPilotToggle}
        activeItems={activeItems}
      />

      {/* Canvas Game Component */}
      <AvoidGame
        difficulty={difficulty}
        skin={skin}
        controlMode={controlMode}
        muted={muted}
        isPaused={isPaused}
        autoPilot={autoPilot}
        restartSignal={restartSignal}
        onPauseToggle={handlePauseToggle}
        onScoreUpdate={handleScoreUpdate}
        onGameOver={handleGameOver}
      />

      {/* Settings / Skin & Difficulty & Control Panel */}
      <SkinSelector
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        skin={skin}
        setSkin={setSkin}
        controlMode={controlMode}
        setControlMode={setControlMode}
      />

      {/* Controls & Powerups Guide */}
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '400px',
        padding: '10px 14px',
        marginTop: '8px',
        fontSize: '0.78rem',
        color: 'var(--text-dim)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: 'var(--text-main)',
          fontWeight: 600,
          cursor: 'pointer'
        }}
        onClick={() => setShowGuide((prev) => !prev)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Info size={14} color="#00f0ff" /> 게임 가이드 및 모바일 조작법
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)' }}>
            {showGuide ? '접기 ▲' : '열기 ▼'}
          </span>
        </div>

        {showGuide && (
          <ul style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '8px' }}>
            <li><b>모바일 조작:</b> 화면 어느 곳이든 터치 후 상대적 드래그 (손가락으로 기체가 가려지지 않음)</li>
            <li><b>조작 방식:</b> 상대적 드래그 / 손가락 따라가기 / 가상 D-Pad 중 선택 가능</li>
            <li><b>키보드:</b> 방향키(↑ ↓ ← →) / WASD | <b>일시정지:</b> [P] / [ESC]</li>
            <li><b>아이템:</b> 🛡️ 쉴드(보호막) | ⏳ 슬로우모션 | 💣 폭탄 | 2X 점수2배</li>
          </ul>
        )}
      </div>

      {/* Game Over Modal */}
      {gameOverStats && (
        <GameOverModal
          stats={gameOverStats}
          isNewHighScore={isNewHighScore}
          onRestart={handleRestart}
        />
      )}
    </div>
  );

}
