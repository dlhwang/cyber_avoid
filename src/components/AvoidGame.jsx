import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { sound } from '../utils/audio';

export default function AvoidGame({ 
  difficulty = 'normal', 
  skin = 'cyan', 
  controlMode = 'relative', // 'relative' | 'direct' | 'dpad'
  muted = false,
  onGameOver,
  isPaused,
  autoPilot,
  onPauseToggle,
  restartSignal,
  onScoreUpdate
}) {
  const canvasRef = useRef(null);

  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeItems, setActiveItems] = useState({ shield: false, slowmo: false, multiplier: false });
  const [isShaking, setIsShaking] = useState(false);

  // Difficulty configurations
  const diffConfig = {
    easy: { baseSpeed: 2.5, spawnInterval: 28, maxObstacles: 12, scoreMult: 1 },
    normal: { baseSpeed: 3.5, spawnInterval: 20, maxObstacles: 18, scoreMult: 1.5 },
    hard: { baseSpeed: 5.0, spawnInterval: 14, maxObstacles: 25, scoreMult: 2 },
    insane: { baseSpeed: 6.5, spawnInterval: 10, maxObstacles: 35, scoreMult: 3 },
  }[difficulty] || { baseSpeed: 3.5, spawnInterval: 20, maxObstacles: 18, scoreMult: 1.5 };

  // Skin color palettes
  const skinColors = {
    cyan: { core: '#00f0ff', glow: 'rgba(0, 240, 255, 0.8)', trail: 'rgba(0, 240, 255, 0.3)' },
    pink: { core: '#ff007f', glow: 'rgba(255, 0, 127, 0.8)', trail: 'rgba(255, 0, 127, 0.3)' },
    gold: { core: '#ffb700', glow: 'rgba(255, 183, 0, 0.8)', trail: 'rgba(255, 183, 0, 0.3)' },
    emerald: { core: '#00ff66', glow: 'rgba(0, 255, 102, 0.8)', trail: 'rgba(0, 255, 102, 0.3)' },
  }[skin] || { core: '#00f0ff', glow: 'rgba(0, 240, 255, 0.8)', trail: 'rgba(0, 240, 255, 0.3)' };

  // Game state ref for zero-rerender 60fps performance
  const gameState = useRef({
    player: { x: 190, y: 380, size: 22, speed: 6, shield: false },
    obstacles: [],
    powerups: [],
    particles: [],
    trails: [],
    lasers: [],
    keys: { ArrowLeft: false, ArrowRight: false, ArrowUp: false, ArrowDown: false, KeyA: false, KeyD: false, KeyW: false, KeyS: false },
    touchTarget: null,
    lastScreenTouch: null,
    isTouching: false,
    frame: 0,
    score: 0,
    combo: 0,
    dodgedCount: 0,
    slowmoFrames: 0,
    multiplierFrames: 0,
    startTime: 0,
  });

  // Start / Restart game
  const startGame = useCallback(() => {
    sound.init();
    gameState.current = {
      player: { x: 190, y: 380, size: 22, speed: 6.5, shield: false },
      obstacles: [],
      powerups: [],
      particles: [],
      trails: [],
      lasers: [],
      keys: { ArrowLeft: false, ArrowRight: false, ArrowUp: false, ArrowDown: false, KeyA: false, KeyD: false, KeyW: false, KeyS: false },
      touchTarget: null,
      frame: 0,
      score: 0,
      combo: 0,
      dodgedCount: 0,
      slowmoFrames: 0,
      multiplierFrames: 0,
      startTime: Date.now(),
    };
    setScore(0);
    setCombo(0);
    setGameOver(false);
    setIsPlaying(true);
    const initItems = { shield: false, slowmo: false, multiplier: false };
    setActiveItems(initItems);
    onScoreUpdate?.(0, 0, initItems);
  }, [onScoreUpdate]);

  // Listen for restartSignal to restart game immediately
  useEffect(() => {
    if (restartSignal && restartSignal > 0) {
      startGame();
    }
  }, [restartSignal, startGame]);


  // Screen Shake effect
  const triggerShake = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 300);
  };

  // Keyboard Input Handlers
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'KeyP' || e.code === 'Escape') {
        onPauseToggle?.();
        return;
      }
      if (gameState.current.keys.hasOwnProperty(e.code) || gameState.current.keys.hasOwnProperty(e.key)) {
        if (gameState.current.keys[e.code] !== undefined) gameState.current.keys[e.code] = true;
        if (gameState.current.keys[e.key] !== undefined) gameState.current.keys[e.key] = true;
      }
    };

    const handleKeyUp = (e) => {
      if (gameState.current.keys.hasOwnProperty(e.code) || gameState.current.keys.hasOwnProperty(e.key)) {
        if (gameState.current.keys[e.code] !== undefined) gameState.current.keys[e.code] = false;
        if (gameState.current.keys[e.key] !== undefined) gameState.current.keys[e.key] = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onPauseToggle]);

  // Mouse Pointer controls for desktop canvas
  const handlePointerDown = (e) => {
    if (e.pointerType === 'touch') return; // Handled by native non-passive touch listener below
    if (!canvasRef.current || !isPlaying || isPaused || gameOver) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const touchX = (e.clientX - rect.left) * (canvasRef.current.width / rect.width);
    const touchY = (e.clientY - rect.top) * (canvasRef.current.height / rect.height);
    gameState.current.touchTarget = { x: touchX, y: touchY };
  };

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    if (gameState.current.touchTarget && e.buttons > 0) {
      const rect = canvasRef.current.getBoundingClientRect();
      const touchX = (e.clientX - rect.left) * (canvasRef.current.width / rect.width);
      const touchY = (e.clientY - rect.top) * (canvasRef.current.height / rect.height);
      gameState.current.touchTarget = { x: touchX, y: touchY };
    }
  };

  const handlePointerUp = (e) => {
    if (e.pointerType === 'touch') return;
    gameState.current.touchTarget = null;
  };

  // Native Non-Passive Touch Listeners for Mobile (Completely eliminates vertical page scroll on touch)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleTouchStart = (e) => {
      if (e.touches.length > 0) {
        e.preventDefault();
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        const touchX = (touch.clientX - rect.left) * (canvas.width / rect.width);
        const touchY = (touch.clientY - rect.top) * (canvas.height / rect.height);

        gameState.current.lastScreenTouch = { x: touch.clientX, y: touch.clientY };
        gameState.current.touchTarget = { x: touchX, y: touchY };
        gameState.current.isTouching = true;
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length > 0 && gameState.current.isTouching) {
        e.preventDefault();
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();

        if (controlMode === 'relative') {
          // Relative drag: delta movement based on screen touch delta
          if (gameState.current.lastScreenTouch) {
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const deltaX = (touch.clientX - gameState.current.lastScreenTouch.x) * scaleX * 1.3;
            const deltaY = (touch.clientY - gameState.current.lastScreenTouch.y) * scaleY * 1.3;

            gameState.current.player.x += deltaX;
            gameState.current.player.y += deltaY;
            gameState.current.player.x = Math.max(0, Math.min(canvas.width - gameState.current.player.size, gameState.current.player.x));
            gameState.current.player.y = Math.max(0, Math.min(canvas.height - gameState.current.player.size, gameState.current.player.y));
          }
          gameState.current.lastScreenTouch = { x: touch.clientX, y: touch.clientY };
        } else {
          // Direct follow with Y offset (-35px above finger tip)
          const touchX = (touch.clientX - rect.left) * (canvas.width / rect.width);
          const touchY = (touch.clientY - rect.top) * (canvas.height / rect.height) - 35;
          gameState.current.touchTarget = { x: touchX, y: touchY };
        }
      }
    };

    const handleTouchEnd = (e) => {
      e.preventDefault();
      gameState.current.isTouching = false;
      gameState.current.touchTarget = null;
      gameState.current.lastScreenTouch = null;
    };

    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd, { passive: false });
    canvas.addEventListener('touchcancel', handleTouchEnd, { passive: false });

    return () => {
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
      canvas.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [controlMode]);

  // Trigger Bomb Powerup (clears screen)
  const triggerBomb = () => {
    const state = gameState.current;
    if (state.obstacles.length === 0) return;

    sound.playPowerup('bomb');
    triggerShake();

    // Create explosion particles for all obstacles
    state.obstacles.forEach((obs) => {
      for (let i = 0; i < 8; i++) {
        state.particles.push({
          x: obs.x + obs.size / 2,
          y: obs.y + obs.size / 2,
          vx: (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.5) * 8,
          size: Math.random() * 4 + 2,
          color: obs.color || '#ff3366',
          life: 25,
        });
      }
    });

    state.score += state.obstacles.length * 20;
    state.obstacles = [];
    setScore(state.score);
    onScoreUpdate?.(state.score, state.combo, activeItems);
  };

  // Core 60fps Game Loop
  useEffect(() => {
    if (!isPlaying || gameOver || isPaused) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const gameLoop = () => {
      const state = gameState.current;
      state.frame += 1;

      // Decrement powerup timers
      if (state.slowmoFrames > 0) {
        state.slowmoFrames--;
        if (state.slowmoFrames === 0) {
          setActiveItems((prev) => ({ ...prev, slowmo: false }));
        }
      }
      if (state.multiplierFrames > 0) {
        state.multiplierFrames--;
        if (state.multiplierFrames === 0) {
          setActiveItems((prev) => ({ ...prev, multiplier: false }));
        }
      }

      const speedFactor = state.slowmoFrames > 0 ? 0.5 : 1.0;
      const pointMultiplier = (state.multiplierFrames > 0 ? 2 : 1) * diffConfig.scoreMult;

      // ----------------------------------------------------
      // 1. PLAYER MOVEMENT (PRO E-SPORTS 2-STEP 50-FRAME HORIZON PATHFINDING)
      // ----------------------------------------------------
      if (autoPilot) {
        // PRO GAMER ALGORITHM: 50-FRAME HORIZON + 2-STEP S-CURVE BRANCHING + CENTER DRIFT
        const pSpeed = state.player.speed; // 100% Honest speed!
        const pSize = state.player.size;
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;

        const numV1 = 12; // 12 primary direction vectors for segment 1 (t=1..20)
        const v2Offsets = [0, -Math.PI / 4, Math.PI / 4, -Math.PI / 2, Math.PI / 2]; // 5 S-curve turn offsets for segment 2 (t=21..50)

        let bestScore = -Infinity;
        let bestVx = 0;
        let bestVy = 0;

        for (let i = 0; i <= numV1; i++) {
          // Candidate Segment 1 Velocity
          const angle1 = (i / numV1) * Math.PI * 2;
          const v1x = (i === numV1) ? 0 : Math.cos(angle1) * pSpeed;
          const v1y = (i === numV1) ? 0 : Math.sin(angle1) * pSpeed;

          for (const offset of v2Offsets) {
            // Candidate Segment 2 Velocity (S-Curve turn)
            const angle2 = angle1 + offset;
            const v2x = (i === numV1) ? 0 : Math.cos(angle2) * pSpeed;
            const v2y = (i === numV1) ? 0 : Math.sin(angle2) * pSpeed;

            let trajectoryScore = 0;
            let currentSimX = state.player.x;
            let currentSimY = state.player.y;
            let survivalFrames = 50;
            let hasCollision = false;

            // Extended 50-Frame Horizon Simulation (t = 1..50 in steps of 3)
            for (let t = 1; t <= 50; t += 3) {
              // Use Segment 1 velocity for t <= 20, Segment 2 velocity for t > 20
              const testVx = (t <= 20) ? v1x : v2x;
              const testVy = (t <= 20) ? v1y : v2y;

              currentSimX = Math.max(0, Math.min(canvasWidth - pSize, currentSimX + testVx * 3));
              currentSimY = Math.max(180, Math.min(canvasHeight - pSize, currentSimY + testVy * 3));

              let stepCollided = false;

              // Check obstacle positions at frame t
              for (let obs of state.obstacles) {
                let projObsX = obs.x;
                let projObsY = obs.y + obs.speed * t * (state.slowmoFrames > 0 ? 0.5 : 1.0);

                if (obs.type === 'zigzag') {
                  const bound = canvasWidth - obs.size;
                  let rawX = obs.x + obs.vx * t;
                  let cycle = Math.floor(rawX / bound);
                  projObsX = (cycle % 2 === 0) ? (rawX % bound) : bound - (rawX % bound);
                  if (projObsX < 0) projObsX = 0;
                } else if (obs.type === 'seeker' && projObsY < currentSimY) {
                  const dx = currentSimX - obs.x;
                  projObsX = obs.x + Math.sign(dx) * 0.8 * t;
                }

                const pCenterX = currentSimX + pSize / 2;
                const pCenterY = currentSimY + pSize / 2;
                const obsCenterX = projObsX + obs.size / 2;
                const obsCenterY = projObsY + obs.size / 2;

                const distX = Math.abs(pCenterX - obsCenterX);
                const distY = Math.abs(pCenterY - obsCenterY);

                const safeMarginX = pSize / 2 + obs.size / 2 + 8;
                const safeMarginY = pSize / 2 + obs.size / 2 + 8;

                if (distX < safeMarginX && distY < safeMarginY) {
                  stepCollided = true;
                  break;
                } else {
                  const clearance = Math.hypot(pCenterX - obsCenterX, pCenterY - obsCenterY);
                  trajectoryScore += Math.min(100, clearance);
                }
              }

              // Check laser hazards
              if (!stepCollided) {
                for (let laser of state.lasers) {
                  if (Math.abs((currentSimY + pSize / 2) - laser.y) < laser.height + 18) {
                    stepCollided = true;
                    break;
                  }
                }
              }

              if (stepCollided) {
                hasCollision = true;
                survivalFrames = t;
                // Severe penalty for early collision, smaller penalty for late collision
                trajectoryScore -= 100000 / (t * t + 1);
                break;
              }
            }

            // Reward longer survival horizon
            trajectoryScore += survivalFrames * 60;

            // Tactical Center Drift & Powerup Attraction when safe
            if (!hasCollision) {
              const distToCenter = Math.hypot(currentSimX - 190, currentSimY - 360);
              trajectoryScore -= distToCenter * 0.35;

              state.powerups.forEach((item) => {
                const itemDist = Math.hypot(currentSimX - item.x, currentSimY - item.y);
                if (itemDist < 180) trajectoryScore += (180 - itemDist) * 5;
              });
            }

            if (trajectoryScore > bestScore) {
              bestScore = trajectoryScore;
              bestVx = v1x;
              bestVy = v1y;
            }
          }
        }

        // Always steer player towards best path (bestScore is guaranteed > -Infinity)
        state.player.x = Math.max(0, Math.min(canvasWidth - pSize, state.player.x + bestVx));
        state.player.y = Math.max(180, Math.min(canvasHeight - pSize, state.player.y + bestVy));
      } else {
        // Manual Keyboard Controls
        const isLeft = state.keys.ArrowLeft || state.keys.KeyA;
        const isRight = state.keys.ArrowRight || state.keys.KeyD;
        const isUp = state.keys.ArrowUp || state.keys.KeyW;
        const isDown = state.keys.ArrowDown || state.keys.KeyS;

        if (isLeft && state.player.x > 0) state.player.x -= state.player.speed;
        if (isRight && state.player.x < canvas.width - state.player.size) state.player.x += state.player.speed;
        if (isUp && state.player.y > 0) state.player.y -= state.player.speed;
        if (isDown && state.player.y < canvas.height - state.player.size) state.player.y += state.player.speed;

        // Touch/Pointer follow movement
        if (state.touchTarget) {
          const dx = state.touchTarget.x - (state.player.x + state.player.size / 2);
          const dy = state.touchTarget.y - (state.player.y + state.player.size / 2);
          state.player.x += dx * 0.18;
          state.player.y += dy * 0.18;

          state.player.x = Math.max(0, Math.min(canvas.width - state.player.size, state.player.x));
          state.player.y = Math.max(0, Math.min(canvas.height - state.player.size, state.player.y));
        }
      }

      // Add Trail Particle
      if (state.frame % 2 === 0) {
        state.trails.push({
          x: state.player.x,
          y: state.player.y,
          size: state.player.size,
          alpha: 0.6,
        });
      }

      // Update Trails
      for (let i = state.trails.length - 1; i >= 0; i--) {
        state.trails[i].alpha -= 0.05;
        if (state.trails[i].alpha <= 0) state.trails.splice(i, 1);
      }

      // ----------------------------------------------------
      // 2. OBSTACLE & ITEM SPAWNING
      // ----------------------------------------------------
      const currentSpawnRate = Math.max(8, diffConfig.spawnInterval - Math.floor(state.score / 150));

      if (state.frame % currentSpawnRate === 0 && state.obstacles.length < diffConfig.maxObstacles) {
        const size = Math.random() * 22 + 16;
        const typeRoll = Math.random();
        let type = 'normal';
        let color = '#ff3366';

        if (typeRoll > 0.85) {
          type = 'seeker';
          color = '#ff9900'; // Orange seeker
        } else if (typeRoll > 0.70) {
          type = 'zigzag';
          color = '#cc00ff'; // Purple zig-zag
        }

        const obstacleSpeed = (Math.random() * 2 + diffConfig.baseSpeed + state.score * 0.003) * speedFactor;

        state.obstacles.push({
          x: Math.random() * (canvas.width - size),
          y: -size,
          size: size,
          speed: obstacleSpeed,
          type: type,
          color: color,
          vx: type === 'zigzag' ? (Math.random() > 0.5 ? 2 : -2) : 0,
        });
      }

      // Power-Up Item Spawning (every ~350 frames)
      if (state.frame % 350 === 0 && Math.random() > 0.3) {
        const pTypes = ['shield', 'slowmo', 'bomb', 'multiplier'];
        const chosenType = pTypes[Math.floor(Math.random() * pTypes.length)];
        const pColors = { shield: '#00f0ff', slowmo: '#ffb700', bomb: '#ff007f', multiplier: '#00ff66' };

        state.powerups.push({
          x: Math.random() * (canvas.width - 24),
          y: -24,
          size: 22,
          speed: 2.2 * speedFactor,
          type: chosenType,
          color: pColors[chosenType],
          pulse: 0,
        });
      }

      // Laser Warning Spawning (Rare in Hard/Insane)
      if ((difficulty === 'hard' || difficulty === 'insane') && state.frame % 450 === 0) {
        const laserY = Math.random() * (canvas.height - 60) + 30;
        state.lasers.push({
          y: laserY,
          height: 18,
          warningTimer: 60, // 1 second warning
          activeTimer: 30,  // 0.5 second firing
        });
        sound.playLaserWarning();
      }

      // ----------------------------------------------------
      // 3. OBSTACLE UPDATE & COLLISION CHECK
      // ----------------------------------------------------
      for (let i = state.obstacles.length - 1; i >= 0; i--) {
        const obs = state.obstacles[i];
        obs.y += obs.speed;

        if (obs.type === 'zigzag') {
          obs.x += obs.vx;
          if (obs.x <= 0 || obs.x + obs.size >= canvas.width) obs.vx *= -1;
        } else if (obs.type === 'seeker' && obs.y < state.player.y) {
          if (obs.x < state.player.x) obs.x += 0.8;
          else if (obs.x > state.player.x) obs.x -= 0.8;
        }

        // AABB Collision Detection with Player
        if (
          state.player.x < obs.x + obs.size &&
          state.player.x + state.player.size > obs.x &&
          state.player.y < obs.y + obs.size &&
          state.player.y + state.player.size > obs.y
        ) {
          // Check Shield
          if (state.player.shield) {
            state.player.shield = false;
            setActiveItems((prev) => ({ ...prev, shield: false }));
            sound.playHit();
            triggerShake();
            state.obstacles.splice(i, 1);
            continue;
          }

          // Game Over trigger
          sound.playHit();
          triggerShake();
          setGameOver(true);
          setIsPlaying(false);

          // Calculate final survival time
          const survivalSec = Math.floor((Date.now() - state.startTime) / 1000);
          onGameOver?.({
            score: Math.floor(state.score),
            dodged: state.dodgedCount,
            combo: state.combo,
            survivalTime: survivalSec,
          });
          return;
        }

        // Passed Canvas Bottom -> Score & Dodge Increase
        if (obs.y > canvas.height) {
          state.obstacles.splice(i, 1);
          state.dodgedCount += 1;
          state.combo += 1;
          const gainedScore = Math.floor(10 * pointMultiplier + Math.min(state.combo, 15) * 2);
          state.score += gainedScore;

          setScore(state.score);
          setCombo(state.combo);
          onScoreUpdate?.(state.score, state.combo, activeItems);
          if (state.dodgedCount % 5 === 0) sound.playScoreDodge();
        }
      }

      // ----------------------------------------------------
      // 4. POWER-UPS & LASERS UPDATE
      // ----------------------------------------------------
      for (let i = state.powerups.length - 1; i >= 0; i--) {
        const item = state.powerups[i];
        item.y += item.speed;
        item.pulse += 0.1;

        // Collision with player
        if (
          state.player.x < item.x + item.size &&
          state.player.x + state.player.size > item.x &&
          state.player.y < item.y + item.size &&
          state.player.y + state.player.size > item.y
        ) {
          sound.playPowerup(item.type);
          if (item.type === 'shield') {
            state.player.shield = true;
            setActiveItems((prev) => ({ ...prev, shield: true }));
          } else if (item.type === 'slowmo') {
            state.slowmoFrames = 300; // 5 seconds
            setActiveItems((prev) => ({ ...prev, slowmo: true }));
          } else if (item.type === 'multiplier') {
            state.multiplierFrames = 360; // 6 seconds
            setActiveItems((prev) => ({ ...prev, multiplier: true }));
          } else if (item.type === 'bomb') {
            triggerBomb();
          }

          // Create pick-up sparkles
          for (let p = 0; p < 12; p++) {
            state.particles.push({
              x: item.x + item.size / 2,
              y: item.y + item.size / 2,
              vx: (Math.random() - 0.5) * 6,
              vy: (Math.random() - 0.5) * 6,
              size: Math.random() * 3 + 2,
              color: item.color,
              life: 20,
            });
          }

          state.powerups.splice(i, 1);
          continue;
        }

        if (item.y > canvas.height) state.powerups.splice(i, 1);
      }

      // Update Lasers
      for (let i = state.lasers.length - 1; i >= 0; i--) {
        const laser = state.lasers[i];
        if (laser.warningTimer > 0) {
          laser.warningTimer--;
        } else if (laser.activeTimer > 0) {
          laser.activeTimer--;
          // Firing beam -> check player hit
          if (
            state.player.y < laser.y + laser.height &&
            state.player.y + state.player.size > laser.y
          ) {
            if (state.player.shield) {
              state.player.shield = false;
              setActiveItems((prev) => ({ ...prev, shield: false }));
              sound.playHit();
              triggerShake();
              laser.activeTimer = 0;
            } else {
              sound.playHit();
              triggerShake();
              setGameOver(true);
              setIsPlaying(false);
              const survivalSec = Math.floor((Date.now() - state.startTime) / 1000);
              onGameOver?.({
                score: Math.floor(state.score),
                dodged: state.dodgedCount,
                combo: state.combo,
                survivalTime: survivalSec,
              });
              return;
            }
          }
        } else {
          state.lasers.splice(i, 1);
        }
      }

      // Update Particles
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1;
        if (p.life <= 0) state.particles.splice(i, 1);
      }

      // ----------------------------------------------------
      // 5. CANVAS DRAWING & NEON RENDERING
      // ----------------------------------------------------
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Grid Lines (Background Synthwave Grid)
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.05)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = (state.frame * 1.5) % gridSize; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw Auto-Pilot HUD Badge on Canvas if active
      if (autoPilot) {
        ctx.save();
        ctx.fillStyle = 'rgba(0, 255, 102, 0.15)';
        ctx.strokeStyle = '#00ff66';
        ctx.lineWidth = 1;
        ctx.strokeRect(10, 10, 155, 24);
        ctx.fillRect(10, 10, 155, 24);
        ctx.fillStyle = '#00ff66';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('🤖 AI AUTO-PILOT ON', 20, 26);
        ctx.restore();
      }

      // Draw Trails
      state.trails.forEach((tr) => {
        ctx.fillStyle = skinColors.trail;
        ctx.fillRect(tr.x, tr.y, tr.size, tr.size);
      });

      // Draw Player (Glowing Square / Neon Fighter)
      ctx.save();
      ctx.shadowBlur = 15;
      ctx.shadowColor = skinColors.core;
      ctx.fillStyle = skinColors.core;
      ctx.fillRect(state.player.x, state.player.y, state.player.size, state.player.size);

      // Draw Player Shield Aura if active
      if (state.player.shield) {
        ctx.strokeStyle = '#00f0ff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 20;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(
          state.player.x + state.player.size / 2,
          state.player.y + state.player.size / 2,
          state.player.size + 6,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      ctx.restore();

      // Draw Obstacles
      state.obstacles.forEach((obs) => {
        ctx.save();
        ctx.shadowBlur = 12;
        ctx.shadowColor = obs.color;
        ctx.fillStyle = obs.color;
        ctx.fillRect(obs.x, obs.y, obs.size, obs.size);

        // Core highlight
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(obs.x + 3, obs.y + 3, obs.size - 6, obs.size - 6);
        ctx.restore();
      });

      // Draw Power-Ups
      state.powerups.forEach((item) => {
        ctx.save();
        ctx.shadowBlur = 16;
        ctx.shadowColor = item.color;
        ctx.fillStyle = item.color;

        ctx.beginPath();
        ctx.arc(
          item.x + item.size / 2,
          item.y + item.size / 2,
          item.size / 2 + Math.sin(item.pulse) * 2,
          0,
          Math.PI * 2
        );
        ctx.fill();

        // Icon text inside item
        ctx.fillStyle = '#0a0c16';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const label = item.type === 'shield' ? '🛡️' : item.type === 'slowmo' ? '⏳' : item.type === 'bomb' ? '💣' : '2X';
        ctx.fillText(label, item.x + item.size / 2, item.y + item.size / 2);
        ctx.restore();
      });

      // Draw Lasers
      state.lasers.forEach((laser) => {
        ctx.save();
        if (laser.warningTimer > 0) {
          // Warning Flashing Line
          ctx.strokeStyle = laser.warningTimer % 10 < 5 ? 'rgba(255, 51, 102, 0.9)' : 'rgba(255, 51, 102, 0.2)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 8]);
          ctx.beginPath();
          ctx.moveTo(0, laser.y + laser.height / 2);
          ctx.lineTo(canvas.width, laser.y + laser.height / 2);
          ctx.stroke();
        } else {
          // Full Beam
          ctx.shadowBlur = 25;
          ctx.shadowColor = '#ff0033';
          ctx.fillStyle = 'rgba(255, 0, 51, 0.85)';
          ctx.fillRect(0, laser.y, canvas.width, laser.height);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, laser.y + 4, canvas.width, laser.height - 8);
        }
        ctx.restore();
      });

      // Draw Particles
      state.particles.forEach((p) => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / 25;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        ctx.globalAlpha = 1.0;
      });

      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);

    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, gameOver, isPaused, diffConfig, skinColors, onGameOver]);

  // Handle Confetti on High Score or victory
  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      {/* Game Canvas Container */}
      <div className={`game-canvas-wrapper ${isShaking ? 'shake' : ''}`}>
        <canvas
          ref={canvasRef}
          width={400}
          height={460}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{
            backgroundColor: '#070913',
            display: 'block',
            cursor: isPlaying ? 'crosshair' : 'default',
            touchAction: 'none'
          }}
        />

        {/* Overlay when Not Playing */}
        {!isPlaying && !gameOver && (
          <div style={{
            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: 'rgba(10, 12, 22, 0.85)',
            display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
            backdropFilter: 'blur(8px)', padding: '20px', textAlign: 'center'
          }}>
            <h2 className="cyber-font glow-text-cyan" style={{ fontSize: '1.8rem', marginBottom: '10px' }}>
              CYBER AVOID
            </h2>
            <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginBottom: '25px', maxWidth: '280px' }}>
              방향키/WASD 또는 터치로 네온 가속 영역에서 장애물을 피하세요!
            </p>
            <button className="btn-cyber" onClick={startGame}>
              게임 시작 (START)
            </button>
          </div>
        )}

        {/* Pause Overlay */}
        {isPaused && isPlaying && !gameOver && (
          <div style={{
            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: 'rgba(10, 12, 22, 0.8)',
            display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
            backdropFilter: 'blur(6px)'
          }}>
            <h3 className="cyber-font glow-text-gold" style={{ fontSize: '2rem', marginBottom: '15px' }}>
              PAUSED
            </h3>
            <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginBottom: '20px' }}>
              [P] 또는 [ESC] 키로 재개
            </p>
            <button className="btn-cyber btn-cyber-gold" onClick={onPauseToggle}>
              계속하기 (RESUME)
            </button>
          </div>
        )}
      </div>

      {/* Virtual D-Pad Touch Controls */}
      {controlMode === 'dpad' && (
        <div className="touch-controls" style={{ margin: '10px auto 0' }}>
          <div />
          <button
            className="touch-btn"
            onTouchStart={(e) => { e.preventDefault(); gameState.current.keys.ArrowUp = true; }}
            onTouchEnd={(e) => { e.preventDefault(); gameState.current.keys.ArrowUp = false; }}
            onMouseDown={() => { gameState.current.keys.ArrowUp = true; }}
            onMouseUp={() => { gameState.current.keys.ArrowUp = false; }}
          >
            ▲
          </button>
          <div />
          <button
            className="touch-btn"
            onTouchStart={(e) => { e.preventDefault(); gameState.current.keys.ArrowLeft = true; }}
            onTouchEnd={(e) => { e.preventDefault(); gameState.current.keys.ArrowLeft = false; }}
            onMouseDown={() => { gameState.current.keys.ArrowLeft = true; }}
            onMouseUp={() => { gameState.current.keys.ArrowLeft = false; }}
          >
            ◀
          </button>
          <button
            className="touch-btn"
            onClick={triggerBomb}
            style={{ background: 'rgba(255, 0, 127, 0.2)', borderColor: '#ff007f', color: '#ff007f' }}
            title="폭탄 사용"
          >
            💣
          </button>
          <button
            className="touch-btn"
            onTouchStart={(e) => { e.preventDefault(); gameState.current.keys.ArrowRight = true; }}
            onTouchEnd={(e) => { e.preventDefault(); gameState.current.keys.ArrowRight = false; }}
            onMouseDown={() => { gameState.current.keys.ArrowRight = true; }}
            onMouseUp={() => { gameState.current.keys.ArrowRight = false; }}
          >
            ▶
          </button>
          <div />
          <button
            className="touch-btn"
            onTouchStart={(e) => { e.preventDefault(); gameState.current.keys.ArrowDown = true; }}
            onTouchEnd={(e) => { e.preventDefault(); gameState.current.keys.ArrowDown = false; }}
            onMouseDown={() => { gameState.current.keys.ArrowDown = true; }}
            onMouseUp={() => { gameState.current.keys.ArrowDown = false; }}
          >
            ▼
          </button>
          <div />
        </div>
      )}
    </div>
  );
}
