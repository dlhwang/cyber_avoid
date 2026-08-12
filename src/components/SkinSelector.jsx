import React from 'react';

export default function SkinSelector({ difficulty, setDifficulty, skin, setSkin }) {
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

  return (
    <div className="glass-panel" style={{
      width: '100%',
      maxWidth: '400px',
      padding: '16px',
      marginTop: '14px',
      display: 'flex',
      flexDirection: 'column',
      gap: '14px'
    }}>
      {/* Difficulty Setting */}
      <div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '8px', letterSpacing: '1px' }}>
          DIFFICULTY LEVEL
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
        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '8px', letterSpacing: '1px' }}>
          PLAYER NEON SKIN
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
          {skins.map((s) => (
            <button
              key={s.id}
              onClick={() => setSkin(s.id)}
              style={{
                background: skin === s.id ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                border: `1px solid ${skin === s.id ? s.color : 'rgba(255, 255, 255, 0.1)'}`,
                padding: '8px 4px',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{
                width: '16px',
                height: '16px',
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
