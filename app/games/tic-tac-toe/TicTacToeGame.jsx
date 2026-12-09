'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { loadGameData, saveGameData } from '../../../lib/storage';
import MobileTopAdSlot from '../../../components/ads/MobileTopAdSlot';
import FullscreenAdStage from '../../../components/ads/FullscreenAdStage';

const HUMAN = 'X';
const BOT = 'O';

const WIN_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],            // diagonals
];

// 100% royalty-free Web Audio API synthesizer for rich neon haptics & sounds
function playTicTacToeSound(type, soundEnabled, ctxRef) {
  if (!soundEnabled || typeof window === 'undefined') return;
  try {
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try {
        const res = ctx.resume();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch (e) {}
    }
    const now = ctx.currentTime;

    if (type === 'moveX') {
      // Crisp neon chime for X
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(820, now + 0.08);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    } else if (type === 'moveO') {
      // Warm rounded resonance for O
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.09);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'win') {
      // Triumphant 4-note neon victory arpeggio
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(0.18, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.3);
      });
    } else if (type === 'draw') {
      // Gentle balanced chord
      const notes = [440, 392, 349.23];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);
        gain.gain.setValueAtTime(0.15, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.24);
      });
    } else if (type === 'rematch') {
      // Energetic restart whoosh/chime
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    }
  } catch (e) {}
}

// Mobile vibration / haptic feedback helper
function triggerVibration(pattern) {
  if (typeof window !== 'undefined' && typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(pattern);
    } catch (e) {}
  }
}

export default function TicTacToeGame() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState(HUMAN);
  const [mode, setMode] = useState(null); // 'bot' | 'local'
  const [difficulty, setDifficulty] = useState('medium'); // 'easy' | 'medium' | 'hard'
  const [gameActive, setGameActive] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [winner, setWinner] = useState(null);
  const [winCombo, setWinCombo] = useState(null);
  const [scores, setScores] = useState({ X: 0, O: 0, draw: 0 });
  const [logEntries, setLogEntries] = useState([]);
  const [statusMessage, setStatusMessage] = useState('Pick a mode to start playing.');
  const [showModeSelector, setShowModeSelector] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const soundEnabledRef = useRef(soundEnabled);
  const audioCtxRef = useRef(null);
  const botTimeoutRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const playAudio = useCallback((type) => {
    playTicTacToeSound(type, soundEnabledRef.current, audioCtxRef);
  }, []);

  // Lock body scroll and prevent page bleed-through when fullscreen is active
  useEffect(() => {
    if (isFullscreen) {
      document.body.classList.add('ttt-fullscreen-active');
    } else {
      document.body.classList.remove('ttt-fullscreen-active');
    }
    return () => {
      document.body.classList.remove('ttt-fullscreen-active');
    };
  }, [isFullscreen]);

  // Fullscreen toggle handler with mobile and browser API synchronization
  function toggleFullscreen() {
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        const docEl = document.documentElement;
        const reqFs =
          docEl.requestFullscreen ||
          docEl.webkitRequestFullscreen ||
          docEl.mozRequestFullScreen ||
          docEl.msRequestFullscreen;
        const isFsActive =
          document.fullscreenElement ||
          document.webkitFullscreenElement ||
          document.mozFullScreenElement ||
          document.msFullscreenElement;
        if (reqFs && !isFsActive) {
          const res = reqFs.call(docEl);
          if (res && typeof res.catch === 'function') {
            res.catch(() => {});
          }
        }
      } catch (e) {}
    } else {
      setIsFullscreen(false);
      try {
        const isFsActive =
          document.fullscreenElement ||
          document.webkitFullscreenElement ||
          document.mozFullScreenElement ||
          document.msFullscreenElement;
        const exitFs =
          document.exitFullscreen ||
          document.webkitExitFullscreen ||
          document.mozCancelFullScreen ||
          document.msExitFullscreen;
        if (isFsActive && exitFs) {
          const res = exitFs.call(document);
          if (res && typeof res.catch === 'function') {
            res.catch(() => {});
          }
        }
      } catch (e) {}
    }
  }

  // Handle native ESC / exit fullscreen events
  useEffect(() => {
    function onFsChange() {
      const isFsActive =
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement;
      if (!isFsActive && isFullscreen) {
        const isNativeSupported = !!(
          document.fullscreenEnabled ||
          document.webkitFullscreenEnabled ||
          document.mozFullScreenEnabled
        );
        if (isNativeSupported) {
          setIsFullscreen(false);
        }
      }
    }
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    document.addEventListener('mozfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      document.removeEventListener('mozfullscreenchange', onFsChange);
    };
  }, [isFullscreen]);

  // Keyboard shortcut: F to toggle fullscreen, ESC to exit, M to toggle sound
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'Escape' && isFullscreen) {
        toggleFullscreen();
      } else if (e.key === 'm' || e.key === 'M') {
        setSoundEnabled((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  // Load saved scores on client mount
  useEffect(() => {
    const saved = loadGameData('tic_tac_toe', 'scores', { X: 0, O: 0, draw: 0 });
    if (saved && typeof saved === 'object') {
      setScores({
        X: Number.isFinite(saved.X) ? saved.X : 0,
        O: Number.isFinite(saved.O) ? saved.O : 0,
        draw: Number.isFinite(saved.draw) ? saved.draw : 0,
      });
    }
  }, []);

  // Save scores whenever they change and match has started
  useEffect(() => {
    if (gameStarted) {
      saveGameData('tic_tac_toe', 'scores', scores);
    }
  }, [scores, gameStarted]);

  // Clean up bot timeout & audio context on unmount
  useEffect(() => {
    return () => {
      if (botTimeoutRef.current) clearTimeout(botTimeoutRef.current);
      if (audioCtxRef.current) {
        try {
          if (typeof audioCtxRef.current.close === 'function') {
            audioCtxRef.current.close().catch?.(() => {});
          }
        } catch (e) {}
        audioCtxRef.current = null;
      }
    };
  }, []);

  const addLog = useCallback((message) => {
    setLogEntries((prev) => [message, ...prev].slice(0, 15));
  }, []);

  const getPlayerLabel = useCallback(
    (player) => {
      if (mode === 'bot') {
        return player === 'X' ? 'You (✕)' : 'Bot (○)';
      }
      return player === 'X' ? 'Player ✕' : 'Player ○';
    },
    [mode]
  );

  const checkWin = (b, player) => {
    for (const combo of WIN_COMBOS) {
      if (combo.every((i) => b[i] === player)) {
        return combo;
      }
    }
    return null;
  };

  const startMatch = (chosenMode) => {
    if (botTimeoutRef.current) clearTimeout(botTimeoutRef.current);
    setMode(chosenMode);
    setScores({ X: 0, O: 0, draw: 0 });
    setLogEntries([]);
    setGameStarted(true);
    setShowModeSelector(false);
    addLog(`${chosenMode === 'bot' ? 'Bot match' : 'Local match'} started. Good luck!`);
    startNewRound(chosenMode);
  };

  const startNewRound = (activeMode = mode) => {
    if (botTimeoutRef.current) clearTimeout(botTimeoutRef.current);
    setBoard(Array(9).fill(null));
    setCurrentPlayer(HUMAN);
    setGameActive(true);
    setWinner(null);
    setWinCombo(null);
    setStatusMessage(
      activeMode === 'bot'
        ? 'Your turn. Place your mark (✕) on the board.'
        : "Player X's turn. Click a cell to place your mark."
    );
    playAudio('rematch');
    triggerVibration(30);
  };

  const minimax = (b, depth, isMaximizing, alpha, beta) => {
    const botWin = checkWin(b, BOT);
    const humanWin = checkWin(b, HUMAN);

    if (botWin) return 10 - depth;
    if (humanWin) return depth - 10;
    if (b.every((cell) => cell !== null)) return 0;

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (b[i] !== null) continue;
        b[i] = BOT;
        const evalScore = minimax(b, depth + 1, false, alpha, beta);
        b[i] = null;
        maxEval = Math.max(maxEval, evalScore);
        alpha = Math.max(alpha, evalScore);
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (let i = 0; i < 9; i++) {
        if (b[i] !== null) continue;
        b[i] = HUMAN;
        const evalScore = minimax(b, depth + 1, true, alpha, beta);
        b[i] = null;
        minEval = Math.min(minEval, evalScore);
        beta = Math.min(beta, evalScore);
        if (beta <= alpha) break;
      }
      return minEval;
    }
  };

  const getBotMoveHard = (b) => {
    let bestScore = -Infinity;
    let bestMove = null;
    const temp = [...b];

    for (let i = 0; i < 9; i++) {
      if (temp[i] !== null) continue;
      temp[i] = BOT;
      const score = minimax(temp, 0, false, -Infinity, Infinity);
      temp[i] = null;
      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
    return bestMove;
  };

  const getBotMove = (b) => {
    const empty = b.reduce((acc, v, i) => (v === null ? [...acc, i] : acc), []);
    if (difficulty === 'easy') {
      return empty[Math.floor(Math.random() * empty.length)];
    }
    if (difficulty === 'medium') {
      if (Math.random() < 0.6) {
        return getBotMoveHard(b);
      }
      return empty[Math.floor(Math.random() * empty.length)];
    }
    return getBotMoveHard(b);
  };

  const placeMove = (index, mark, currentBoard) => {
    const nextBoard = [...currentBoard];
    nextBoard[index] = mark;
    setBoard(nextBoard);

    // Play move sound & haptic vibration
    playAudio(mark === HUMAN ? 'moveX' : 'moveO');
    triggerVibration(25);

    // Check Win
    const winningCombo = checkWin(nextBoard, mark);
    if (winningCombo) {
      setWinner(mark);
      setWinCombo(winningCombo);
      setGameActive(false);
      setScores((prev) => ({ ...prev, [mark]: prev[mark] + 1 }));
      const label = getPlayerLabel(mark);
      addLog(`${label} wins! 🎉`);
      setStatusMessage(`${label} wins the round!`);
      playAudio('win');
      triggerVibration([50, 60, 100]);
      return;
    }

    // Check Draw
    if (nextBoard.every((c) => c !== null)) {
      setWinner('draw');
      setGameActive(false);
      setScores((prev) => ({ ...prev, draw: prev.draw + 1 }));
      addLog("It's a draw!");
      setStatusMessage("It's a draw! No one wins this round.");
      playAudio('draw');
      triggerVibration([40, 50, 40]);
      return;
    }

    // Switch Player
    const nextPlayer = mark === HUMAN ? BOT : HUMAN;
    setCurrentPlayer(nextPlayer);
    setStatusMessage(`${getPlayerLabel(nextPlayer)}'s turn.`);

    // Trigger Bot Move if applicable
    if (mode === 'bot' && nextPlayer === BOT) {
      setStatusMessage('Bot is thinking...');
      botTimeoutRef.current = setTimeout(() => {
        const botIndex = getBotMove(nextBoard);
        if (botIndex !== null && botIndex !== undefined) {
          placeMove(botIndex, BOT, nextBoard);
        }
      }, 550);
    }
  };

  const handleCellClick = (index) => {
    if (!gameActive || board[index] !== null) return;
    if (mode === 'bot' && currentPlayer !== HUMAN) return;
    placeMove(index, currentPlayer, board);
  };

  const totalRounds = (scores.X || 0) + (scores.O || 0) + (scores.draw || 0);

  // Win line coordinate helper for SVG
  const getCellCenter = (index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    return {
      x: col * 33.33 + 16.67,
      y: row * 33.33 + 16.67,
    };
  };

  // 1. Reusable Score Display
  const renderScoreDisplay = (isFs = false) => (
    <div className={`score-display ${isFs ? 'ttt-fs-score-display' : ''}`}>
      <div className="score-card x-score">
        <span className="score-mark">✕</span>
        <div className="score-info">
          <span className="score-label">{mode === 'bot' ? 'You' : 'Player X'}</span>
          <span className="score-value">{scores.X}</span>
        </div>
      </div>
      <div className="score-card draw-score">
        <span className="score-mark">=</span>
        <div className="score-info">
          <span className="score-label">Draws</span>
          <span className="score-value">{scores.draw}</span>
        </div>
      </div>
      <div className="score-card o-score">
        <span className="score-mark">○</span>
        <div className="score-info">
          <span className="score-label">{mode === 'bot' ? 'Bot' : 'Player O'}</span>
          <span className="score-value">{scores.O}</span>
        </div>
      </div>
    </div>
  );

  // 2. Reusable Arena Controls (Turn Status + Action Buttons)
  const renderArenaControls = (isFs = false) => (
    <div className={`ttt-arena-controls ${isFs ? 'ttt-fs-arena-controls' : ''}`}>
      <div className="ttt-turn-badge">
        <span className={`ttt-turn-dot ${currentPlayer === 'X' ? 'x-dot' : 'o-dot'}`} />
        <span className="ttt-turn-text">
          {winner === 'draw'
            ? 'Round Draw'
            : winner
            ? `${getPlayerLabel(winner)} Won`
            : gameActive
            ? `${getPlayerLabel(currentPlayer)}'s turn`
            : 'Ready'}
        </span>
        {isFs && mode === 'bot' && (
          <span className="ttt-fs-diff-tag">AI: {difficulty.toUpperCase()}</span>
        )}
      </div>

      <div className="ttt-unified-actions">
        {/* Sound toggle button */}
        <button
          type="button"
          className={`ttt-unified-action-btn ${soundEnabled ? 'active' : ''}`}
          onClick={() => setSoundEnabled((prev) => !prev)}
          title={soundEnabled ? 'Mute sound (M)' : 'Enable sound (M)'}
          aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
        >
          <span>{soundEnabled ? '🔊' : '🔇'}</span>
          <span className="ttt-action-text">{soundEnabled ? 'Sound' : 'Mute'}</span>
        </button>

        {isFs ? (
          <button
            type="button"
            className="ttt-unified-action-btn ttt-fs-exit-action"
            onClick={toggleFullscreen}
            title="Exit Fullscreen (Esc / F)"
            aria-label="Exit Fullscreen"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>
            </svg>
            <span className="ttt-action-text">Exit</span>
          </button>
        ) : (
          <button
            type="button"
            className="ttt-unified-action-btn"
            onClick={toggleFullscreen}
            title="Enter Fullscreen Focus (F)"
            aria-label="Enter Fullscreen"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 3H5a2 2 0 0 0-2 2v3"/>
              <path d="M21 8V5a2 2 0 0 0-2-2h-3"/>
              <path d="M3 16v3a2 2 0 0 0 2 2h3"/>
              <path d="M16 21h3a2 2 0 0 0 2-2v-3"/>
            </svg>
            <span className="ttt-action-text">Fullscreen</span>
          </button>
        )}

        <button
          type="button"
          className="ttt-unified-action-btn"
          onClick={() => setShowModeSelector(true)}
          title="Switch Game Mode"
        >
          <span>🔄</span>
          <span className="ttt-action-text">Mode</span>
        </button>
      </div>
    </div>
  );

  // 3. Reusable Board Container with Dimmed Middle-of-Board Rematch Card
  const renderBoardContainer = (isFs = false) => (
    <div className={`ttt-board-container ${isFs ? 'ttt-fs-board-container' : ''}`}>
      <div className={`ttt-board ${isFs ? 'ttt-fs-board' : ''}`} id={isFs ? 'ttt-fs-board' : 'ttt-board'}>
        {board.map((cell, index) => {
          const isWinCell = winCombo && winCombo.includes(index);
          const cellClass = [
            'ttt-cell',
            isFs ? 'ttt-fs-cell' : '',
            cell === 'X' ? 'x-cell taken' : '',
            cell === 'O' ? 'o-cell taken' : '',
            isWinCell ? 'win-cell' : '',
            !gameActive && cell === null ? 'disabled' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={index}
              type="button"
              className={cellClass}
              onClick={() => handleCellClick(index)}
              disabled={!gameActive || cell !== null}
              aria-label={`Cell ${index + 1}: ${cell || 'Empty'}`}
            >
              {cell === 'X' ? '✕' : cell === 'O' ? '○' : ''}
            </button>
          );
        })}
      </div>

      {/* Win Line SVG Overlay */}
      {winCombo && (
        <svg className="win-line-overlay" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line
            x1={getCellCenter(winCombo[0]).x}
            y1={getCellCenter(winCombo[0]).y}
            x2={getCellCenter(winCombo[2]).x}
            y2={getCellCenter(winCombo[2]).y}
            stroke="#22c55e"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      )}

      {/* Dimmed Board Rematch Card Overlay in the Middle of the Board */}
      {winner && (
        <div className="ttt-board-dim-overlay" role="dialog" aria-modal="true" aria-label="Round Result">
          <div className="ttt-premium-rematch-card">
            <div className="ttt-rematch-status-badge">
              {winner === 'draw' ? '🤝 ROUND DRAW' : '🏆 VICTORY'}
            </div>
            <h3 className={`ttt-rematch-result-text ${winner === 'X' ? 'x-win' : winner === 'O' ? 'o-win' : ''}`}>
              {winner === 'draw'
                ? "It's a Draw!"
                : winner === 'X'
                ? mode === 'bot'
                  ? 'You Won!'
                  : 'Player ✕ Won!'
                : mode === 'bot'
                ? 'Bot Won!'
                : 'Player ○ Won!'}
            </h3>
            <p className="ttt-rematch-subtitle">
              {winner === 'draw' ? 'Great match by both players' : 'Three in a row!'}
            </p>
            <button
              type="button"
              className="ttt-premium-rematch-btn"
              onClick={() => startNewRound()}
              autoFocus
            >
              <span className="ttt-btn-icon">⚡</span>
              <span className="ttt-btn-label">Rematch</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // Fullscreen Focus Overlay — mounted directly to document.body: renders the arena controls at the top, followed by score-display and ttt-board-container
  const renderFullscreenOverlay = () => {
    if (!mounted || !isFullscreen || typeof document === 'undefined') return null;

    const overlayContent = (
      <div className="ttt-fullscreen-overlay" role="dialog" aria-label="Fullscreen Tic-Tac-Toe mode">
        {/* 1. Arena Controls at the very top (full width topbar like Neon Ludo) */}
        {renderArenaControls(true)}

        {/* Mobile Fullscreen Top Ad Slot (between topbar and board) */}
        <MobileTopAdSlot gameId="tic-tac-toe" />

        {/* 2. Centered game content wrapper with Desktop Dual Side Rails */}
        <FullscreenAdStage gameId="tic-tac-toe">
        <div className="ttt-fs-game-wrapper">
          {renderScoreDisplay(true)}
          {renderBoardContainer(true)}
        </div>
        </FullscreenAdStage>
      </div>
    );

    return createPortal(overlayContent, document.body);
  };

  return (
    <>
      {/* ── PORTAL FULLSCREEN OVERLAY (Mounted directly to body: only the game shows) ── */}
      {renderFullscreenOverlay()}

      <div className="game-shell glass-card" id="game-shell">
        {/* Mode Selector Overlay */}
        {(!gameStarted || showModeSelector) && (
          <div className="mode-overlay visible" aria-live="polite">
            <div className="mode-card" style={{ position: 'relative' }}>
              {gameStarted && (
                <button
                  type="button"
                  onClick={() => setShowModeSelector(false)}
                  style={{
                    position: 'absolute',
                    top: '16px',
                    right: '16px',
                    background: 'none',
                    border: 'none',
                    color: '#94a3b8',
                    fontSize: '1.2rem',
                    cursor: 'pointer',
                    padding: '4px 8px',
                    lineHeight: 1,
                  }}
                  aria-label="Close mode selector"
                >
                  ✕
                </button>
              )}
              <p className="mode-kicker">Play Setup</p>
              <h3>Choose how you want to play</h3>
              <p className="mode-copy">
                Challenge the AI in a single-player battle or pass-and-play with a friend on the same device.
              </p>
              <div className="mode-options">
                <button
                  className="mode-option primary"
                  onClick={() => startMatch('bot')}
                  type="button"
                >
                  <span className="mode-title">vs Bot</span>
                  <span className="mode-meta">You (✕) vs AI (○)</span>
                </button>
                <button
                  className="mode-option"
                  onClick={() => startMatch('local')}
                  type="button"
                >
                  <span className="mode-title">Local 2 Player</span>
                  <span className="mode-meta">Pass & play on one device</span>
                </button>
              </div>
              <p className="mode-feedback">Pick a mode to launch the board.</p>
            </div>
          </div>
        )}

        {/* Main Game Arena Layout */}
        <div className={`game-layout ${!gameStarted ? 'filter blur-md opacity-30 pointer-events-none' : ''}`}>
          <div className="board-panel">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
              {/* 1. Quick Action & Turn Bar (On Top) */}
              {renderArenaControls(false)}

              {/* Mobile reserved top ad space between top bar and board */}
              <MobileTopAdSlot gameId="tic-tac-toe" />

              {/* 2. Score Display */}
              {renderScoreDisplay(false)}

              {/* 3. Game Board (with Dimmed Board & Center Rematch Button) */}
              {renderBoardContainer(false)}
            </div>
          </div>

          {/* Sidebar Controls & Status */}
          <aside className="game-sidebar">
            <div className="status-card">
              <div className="status-row">
                <span className="status-label">Mode</span>
                <span className="status-value">{mode === 'bot' ? 'vs Bot' : mode === 'local' ? 'Local 2P' : 'Waiting'}</span>
              </div>
              <div className="status-row">
                <span className="status-label">Turn</span>
                <span className="status-value">
                  {winner === 'draw' ? (
                    'Draw'
                  ) : winner ? (
                    `${getPlayerLabel(winner)} Won`
                  ) : gameActive ? (
                    <span className="turn-indicator">
                      <span className={`turn-mark ${currentPlayer === 'X' ? 'x-turn' : 'o-turn'}`}>
                        {currentPlayer === 'X' ? '✕' : '○'}
                      </span>
                      <span> {getPlayerLabel(currentPlayer)}</span>
                    </span>
                  ) : (
                    'Waiting'
                  )}
                </span>
              </div>
              <div className="status-row">
                <span className="status-label">Round</span>
                <span className="status-value">{totalRounds > 0 ? `Round ${totalRounds}` : '-'}</span>
              </div>

              {mode === 'bot' && (
                <div className="status-row" style={{ marginTop: '8px' }}>
                  <span className="status-label">AI Level</span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {['easy', 'medium', 'hard'].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDifficulty(lvl)}
                        className={`difficulty-btn ${difficulty === lvl ? 'active' : ''}`}
                        style={{
                          padding: '3px 8px',
                          fontSize: '0.65rem',
                          borderRadius: '6px',
                          textTransform: 'uppercase',
                          fontWeight: '700',
                          background: difficulty === lvl ? '#2563eb' : 'rgba(255,255,255,0.05)',
                          color: difficulty === lvl ? '#fff' : '#64748b',
                        }}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="status-alert">{statusMessage}</div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
                <button
                  type="button"
                  className={winner ? 'btn-rematch-highlight' : 'btn-new-game'}
                  onClick={() => startNewRound()}
                  disabled={!mode}
                  style={{ flex: 1 }}
                >
                  {winner ? '⚡ Rematch' : 'New Round'}
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setShowModeSelector(true)}
                  style={{ fontSize: '0.75rem', padding: '8px 12px' }}
                >
                  Switch Mode
                </button>
              </div>
            </div>

            {/* Match Log Card */}
            <div className="match-log-card">
              <div className="match-log-header">
                <span className="match-log-title">Match Log</span>
                <span className="log-badge">{logEntries.length} Events</span>
              </div>
              <div className="match-log-list" id="match-log">
                {logEntries.length > 0 ? (
                  logEntries.map((log, i) => (
                    <div key={i} className="log-entry">
                      {log}
                    </div>
                  ))
                ) : (
                  <div className="log-entry">Match events will appear here after you start a game.</div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
