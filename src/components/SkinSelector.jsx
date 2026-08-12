import React from 'react';
import { Smartphone, Move, MousePointer, Gamepad } from 'lucide-react';

export default function SkinSelector({ difficulty, setDifficulty, skin, setSkin, controlMode, setControlMode }) {
  const difficulties = [
    { id: 'easy', label: 'EASY', color: '#00ff66' },
    { id: 'normal', label: 'NORMAL', color: '#00f0ff' },
    { id: 'hard', label: 'HARD', color: '#ffb700' },
    { id: 'insane', label: 'INSANE', color: '#ff007f' },
  ];

  const skins = [
    { id: 'cyan', name: 'Cyber Cyan', color: '#00f0ff' },
    { id: 'pink', name: 'Neon Pink', color: '#ff007f' },
    { id: 'gold', name: 'Electric Gold', color: '#ffb700' },
    { id: 'emerald', name: 'Matrix Emerald', color: '#00ff66' },
  ];

  const controlModes = [
    { id: 'relative', label: '상대적 드래그', sub: '손가락 안가림 (추천)', icon: Move },
    { id: 'direct', label: '직접 따르기', sub: '손가락+오프셋', icon: MousePointer },
    { id: 'dpad', label: '가상 D-Pad', sub: '화면 터치 버튼', icon: Gamepad },
  ];

  return (
    <div className="glass-panel" style={{
      width: '100%',
      maxWidth: '400px',
      padding: '14px 16px',
      marginTop: '10px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    }}>
      {/* Mobile Control Mode Setting */}
      <div>
        <div style={{
          fontSize: '0.75rem',
          color: 'var(--text-dim)',
          marginBottom: '6px',
          letterSpacing: '1px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <Smartphone size={14} color="#00f0ff" /> MOBILE CONTROL MODE (터치 조작 방식)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
          {controlModes.map((ctrl) => {
            const Icon = ctrl.icon;
            const isSelected = controlMode === ctrl.id;
            return (
              <button
                key={ctrl.id}
                onClick={() => setControlMode(ctrl.id)}
                style={{
                  background: isSelected ? 'rgba(0, 240, 255, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                  border: `1px solid ${isSelected ? '#00f0ff' : 'rgba(255, 255, 255, 0.1)'}`,
                  color: isSelected ? '#00f0ff' : 'var(--text-main)',
                  padding: '6px 4px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '3px',
                  transition: 'all 0.2s ease',
                  boxShadow: isSelected ? '0 0 10px rgba(0, 240, 255, 0.3)' : 'none'
                }}
              >
                <Icon size={16} />
                <span style={{ fontSize: '0.68rem', fontWeight: 700 }}>{ctrl.label}</span>
                <span style={{ fontSize: '0.55rem', color: isSelected ? 'rgba(0,240,255,0.8)' : 'var(--text-dim)' }}>
                  {ctrl.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Difficulty Setting */}
      <div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '6px', letterSpacing: '1px' }}>
          DIFFICULTY LEVEL (난이도 설정)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
          {difficulties.map((diff) => (
            <button
              key={diff.id}
              onClick={() => setDifficulty(diff.id)}
              style={{
                background: difficulty === diff.id ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                border: `1px solid ${difficulty === diff.id ? diff.color : 'rgba(255, 255, 255, 0.1)'}`,
                color: difficulty === diff.id ? diff.color : 'var(--text-main)',
                padding: '6px 0',
                borderRadius: '6px',
                fontFamily: 'var(--font-cyber)',
                fontSize: '0.7rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: difficulty === diff.id ? `0 0 10px ${diff.color}` : 'none'
              }}
            >
              {diff.label}
            </button>
          ))}
        </div>
      </div>

      {/* Skin Selection */}
      <div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '6px', letterSpacing: '1px' }}>
          PLAYER NEON SKIN (기체 스킨)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
          {skins.map((s) => (
            <button
              key={s.id}
              onClick={() => setSkin(s.id)}
              style={{
                background: skin === s.id ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                border: `1px solid ${skin === s.id ? s.color : 'rgba(255, 255, 255, 0.1)'}`,
                padding: '6px 4px',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '3px',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{
                width: '14px',
                height: '14px',
                backgroundColor: s.color,
                boxShadow: `0 0 8px ${s.color}`,
                borderRadius: '3px'
              }} />
              <span style={{ fontSize: '0.65rem', color: skin === s.id ? '#fff' : 'var(--text-dim)' }}>
                {s.id.toUpperCase()}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

