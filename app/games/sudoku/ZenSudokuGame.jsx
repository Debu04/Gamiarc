'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { loadGameData, saveGameData } from '../../../lib/storage';
import MobileTopAdSlot from '../../../components/ads/MobileTopAdSlot';
import FullscreenAdStage from '../../../components/ads/FullscreenAdStage';

// =====================================================
// CONSTANTS
// =====================================================
const DIFFICULTY_CONFIG = {
  easy:   { clues: 46, label: 'Easy',   targetTime: 300,  color: '#22c55e' },
  medium: { clues: 36, label: 'Medium', targetTime: 600,  color: '#3b82f6' },
  hard:   { clues: 28, label: 'Hard',   targetTime: 900,  color: '#f59e0b' },
  expert: { clues: 23, label: 'Expert', targetTime: 1800, color: '#ef4444' },
  master: { clues: 18, label: 'Master', targetTime: 3600, color: '#a855f7' },
};

const ACHIEVEMENTS = [
  { id: 'first_win',    name: 'First Steps',     desc: 'Complete your first puzzle', emoji: '🎯' },
  { id: 'no_hints',     name: 'Pure Logic',      desc: 'Complete without any hints', emoji: '🧠' },
  { id: 'no_mistakes',  name: 'Flawless',        desc: 'Complete without mistakes',   emoji: '💎' },
  { id: 'speed_easy',   name: 'Speed Solver',    desc: 'Complete Easy in under 2 min',emoji: '⚡' },
  { id: 'daily_done',   name: 'Daily Player',    desc: 'Complete a daily challenge',  emoji: '📅' },
  { id: 'daily_7',      name: 'Week Streak',     desc: '7-day daily challenge streak',emoji: '🔥' },
  { id: 'hard_win',     name: 'Hard Earned',     desc: 'Complete a Hard puzzle',      emoji: '💪' },
  { id: 'expert_win',   name: 'Expert Mind',     desc: 'Complete an Expert puzzle',   emoji: '🏅' },
  { id: 'master_win',   name: 'Sudoku Master',   desc: 'Complete a Master puzzle',    emoji: '👑' },
  { id: 'played_10',    name: 'Dedicated',       desc: 'Complete 10 puzzles',         emoji: '🎖️' },
  { id: 'played_50',    name: 'Enthusiast',      desc: 'Complete 50 puzzles',         emoji: '🏆' },
  { id: 'timed_record', name: 'Personal Best',   desc: 'Beat your best time',         emoji: '⏱️' },
];

const DEFAULT_STATS = () => ({
  easy:   { played: 0, completed: 0, bestTime: null, totalTime: 0, mistakes: 0, hints: 0 },
  medium: { played: 0, completed: 0, bestTime: null, totalTime: 0, mistakes: 0, hints: 0 },
  hard:   { played: 0, completed: 0, bestTime: null, totalTime: 0, mistakes: 0, hints: 0 },
  expert: { played: 0, completed: 0, bestTime: null, totalTime: 0, mistakes: 0, hints: 0 },
  master: { played: 0, completed: 0, bestTime: null, totalTime: 0, mistakes: 0, hints: 0 },
  total: { played: 0, completed: 0 },
  dailyStreak: 0,
  longestStreak: 0,
  lastDailyDate: null,
});

// =====================================================
// SOUND ENGINE
// =====================================================
function playSudokuSound(type, enabled, ctxRef) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    if (!ctxRef.current) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctxRef.current = new AC();
    }
    const ctx = ctxRef.current;
    if (!ctx) return;
    if (ctx.state === 'suspended') { try { ctx.resume().catch(() => {}); } catch (e) {} }
    const now = ctx.currentTime;

    const osc = (type, freq, dur, gainVal = 0.15) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(gainVal, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(now); o.stop(now + dur + 0.01);
    };

    if (type === 'place') {
      osc('sine', 520, 0.08, 0.12);
    } else if (type === 'erase') {
      osc('triangle', 320, 0.07, 0.1);
    } else if (type === 'conflict') {
      osc('sawtooth', 180, 0.12, 0.1);
    } else if (type === 'hint') {
      [440, 554, 659].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + i * 0.07;
        o.type = 'sine'; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + 0.2);
      });
    } else if (type === 'win') {
      [523, 659, 784, 1047].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + i * 0.1;
        o.type = 'sine'; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.17, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + 0.32);
      });
    } else if (type === 'note') {
      osc('triangle', 660, 0.06, 0.08);
    } else if (type === 'newgame') {
      osc('sine', 440, 0.1, 0.15);
      setTimeout(() => { try { osc('sine', 660, 0.1, 0.12); } catch (e) {} }, 100);
    }
  } catch (e) {}
}

function vibrate(pattern) {
  if (typeof window !== 'undefined' && navigator.vibrate) {
    try { navigator.vibrate(pattern); } catch (e) {}
  }
}

// =====================================================
// SUDOKU ENGINE
// =====================================================

/** Seeded LCG pseudo-random generator */
function seededRandom(seed) {
  let s = typeof seed === 'string'
    ? seed.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0)
    : seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0x100000000;
  };
}

/** Fisher-Yates shuffle with seeded random */
function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Check if placing num at pos is valid on the 81-cell board */
function isValid(board, pos, num) {
  const row = Math.floor(pos / 9);
  const col = pos % 9;
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;

  for (let c = 0; c < 9; c++) if (board[row * 9 + c] === num) return false;
  for (let r = 0; r < 9; r++) if (board[r * 9 + col] === num) return false;
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      if (board[(boxRow + r) * 9 + (boxCol + c)] === num) return false;
  return true;
}

/** Backtracking solver — fills board, returns true if solvable */
function solve(board, rng = null) {
  const nums = rng ? shuffle([1,2,3,4,5,6,7,8,9], rng) : [1,2,3,4,5,6,7,8,9];
  for (let i = 0; i < 81; i++) {
    if (board[i] === 0) {
      for (const num of nums) {
        if (isValid(board, i, num)) {
          board[i] = num;
          if (solve(board, rng)) return true;
          board[i] = 0;
        }
      }
      return false;
    }
  }
  return true;
}

/** Count solutions (stops at 2 for efficiency) */
function countSolutions(board, limit = 2) {
  let count = 0;
  function bt(b) {
    if (count >= limit) return;
    for (let i = 0; i < 81; i++) {
      if (b[i] === 0) {
        for (let n = 1; n <= 9; n++) {
          if (isValid(b, i, n)) {
            b[i] = n;
            bt(b);
            if (count >= limit) { b[i] = 0; return; }
            b[i] = 0;
          }
        }
        return;
      }
    }
    count++;
  }
  bt([...board]);
  return count;
}

/** Generate a full solved board */
function generateSolvedBoard(rng) {
  const board = Array(81).fill(0);
  solve(board, rng);
  return board;
}

/** Generate puzzle with given number of clues, ensuring unique solution */
function generatePuzzle(clues, rng) {
  const solution = generateSolvedBoard(rng);
  const puzzle = [...solution];
  const positions = shuffle(Array.from({ length: 81 }, (_, i) => i), rng);
  let removed = 0;
  const target = 81 - clues;

  for (const pos of positions) {
    if (removed >= target) break;
    const backup = puzzle[pos];
    puzzle[pos] = 0;
    if (countSolutions(puzzle) === 1) {
      removed++;
    } else {
      puzzle[pos] = backup;
    }
  }
  return { puzzle, solution };
}

/** Generate today's daily puzzle (deterministic per date) */
function getDailyPuzzle() {
  const dateStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const seed = dateStr.replace(/-/g, '');
  const rng = seededRandom(parseInt(seed, 10));
  return generatePuzzle(DIFFICULTY_CONFIG.medium.clues, rng);
}

/** Build candidates (notes) for empty cells */
function buildCandidates(board) {
  return Array.from({ length: 81 }, (_, i) => {
    if (board[i] !== 0) return new Set();
    const cands = new Set();
    for (let n = 1; n <= 9; n++) {
      if (isValid(board, i, n)) cands.add(n);
    }
    return cands;
  });
}

// =====================================================
// SMART HINT ENGINE
// =====================================================

/** Returns { index, value, technique, explanation } or null */
function getSmartHint(board, solution, notes) {
  // Technique 1: Naked Single — only one candidate in a cell
  for (let i = 0; i < 81; i++) {
    if (board[i] !== 0) continue;
    const cands = [];
    for (let n = 1; n <= 9; n++) {
      if (isValid(board, i, n)) cands.push(n);
    }
    if (cands.length === 1) {
      const row = Math.floor(i / 9) + 1, col = (i % 9) + 1;
      return {
        index: i,
        value: cands[0],
        technique: 'Naked Single',
        explanation: `Cell R${row}C${col} can only be ${cands[0]} — every other digit already appears in its row, column, or 3×3 box. This is the most direct Sudoku technique.`,
      };
    }
  }

  // Technique 2: Hidden Single in row/col/box
  for (let unit = 0; unit < 27; unit++) {
    const cells = getUnitCells(unit);
    for (let n = 1; n <= 9; n++) {
      const possible = cells.filter(i => board[i] === 0 && isValid(board, i, n));
      if (possible.length === 1) {
        const i = possible[0];
        const row = Math.floor(i / 9) + 1, col = (i % 9) + 1;
        const unitName = unit < 9 ? `row ${unit + 1}` : unit < 18 ? `column ${unit - 8}` : `box ${unit - 17}`;
        return {
          index: i,
          value: n,
          technique: 'Hidden Single',
          explanation: `In ${unitName}, the digit ${n} can only fit in cell R${row}C${col}. Every other empty cell in that ${unitName} is blocked by ${n} appearing elsewhere — making this the only valid position.`,
        };
      }
    }
  }

  // Fallback: reveal the cell furthest from given clues
  const emptyCells = [];
  for (let i = 0; i < 81; i++) if (board[i] === 0) emptyCells.push(i);
  if (emptyCells.length > 0) {
    const i = emptyCells[Math.floor(emptyCells.length / 2)];
    const row = Math.floor(i / 9) + 1, col = (i % 9) + 1;
    return {
      index: i,
      value: solution[i],
      technique: 'Direct Answer',
      explanation: `Cell R${row}C${col} should be ${solution[i]}. This was determined by the puzzle's unique solution — sometimes checking all possibilities by elimination leads here.`,
    };
  }
  return null;
}

/** Get all 81 cell indices for a unit (0-8: rows, 9-17: cols, 18-26: boxes) */
function getUnitCells(unit) {
  if (unit < 9) {
    return Array.from({ length: 9 }, (_, j) => unit * 9 + j);
  } else if (unit < 18) {
    const col = unit - 9;
    return Array.from({ length: 9 }, (_, j) => j * 9 + col);
  } else {
    const box = unit - 18;
    const br = Math.floor(box / 3) * 3, bc = (box % 3) * 3;
    return Array.from({ length: 9 }, (_, j) => (br + Math.floor(j / 3)) * 9 + (bc + j % 3));
  }
}

// =====================================================
// HELPERS
// =====================================================
function formatTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function getDiffBadgeClass(diff) {
  return `sdk-diff-badge ${diff}`;
}

function getHighlightedCells(board, selected) {
  if (selected === null) return new Set();
  const idx = selected;
  const row = Math.floor(idx / 9);
  const col = idx % 9;
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  const hl = new Set();
  for (let c = 0; c < 9; c++) hl.add(row * 9 + c);
  for (let r = 0; r < 9; r++) hl.add(r * 9 + col);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      hl.add((boxRow + r) * 9 + (boxCol + c));
  hl.delete(idx);
  return hl;
}

function getConflicts(board) {
  const conflicts = new Set();
  for (let i = 0; i < 81; i++) {
    if (board[i] === 0) continue;
    const row = Math.floor(i / 9), col = i % 9;
    const boxRow = Math.floor(row / 3) * 3, boxCol = Math.floor(col / 3) * 3;
    // row
    for (let c = 0; c < 9; c++) {
      const j = row * 9 + c;
      if (j !== i && board[j] === board[i]) { conflicts.add(i); conflicts.add(j); }
    }
    // col
    for (let r = 0; r < 9; r++) {
      const j = r * 9 + col;
      if (j !== i && board[j] === board[i]) { conflicts.add(i); conflicts.add(j); }
    }
    // box
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const j = (boxRow + r) * 9 + (boxCol + c);
      if (j !== i && board[j] === board[i]) { conflicts.add(i); conflicts.add(j); }
    }
  }
  return conflicts;
}

// =====================================================
// MAIN COMPONENT
// =====================================================
export default function ZenSudokuGame() {
  // --- Core game state ---
  const [mode, setMode]               = useState(null); // null | 'classic' | 'daily' | 'timed'
  const [difficulty, setDifficulty]   = useState('medium');
  const [puzzle, setPuzzle]           = useState(null);   // Array(81) of given digits (0 = empty)
  const [solution, setSolution]       = useState(null);   // Array(81) full solution
  const [board, setBoard]             = useState(null);   // current user board
  const [notes, setNotes]             = useState(null);   // Array(81) of Set()
  const [selected, setSelected]       = useState(null);   // index 0-80
  const [noteMode, setNoteMode]       = useState(false);
  const [checkErrors, setCheckErrors] = useState(true);

  // --- History (undo/redo) ---
  const [history, setHistory] = useState([]);
  const [future, setFuture]   = useState([]);

  // --- Timer ---
  const [timer, setTimer]   = useState(0);
  const [paused, setPaused] = useState(false);

  // --- Game progress ---
  const [mistakes, setMistakes]   = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintCell, setHintCell]   = useState(null);
  const [gameComplete, setGameComplete] = useState(false);
  const [isNewRecord, setIsNewRecord]   = useState(false);
  const [newAchievements, setNewAchievements] = useState([]);

  // --- UI overlays ---
  const [showModeSelector, setShowModeSelector] = useState(false);
  const [showStats, setShowStats]               = useState(false);
  const [showHintExplain, setShowHintExplain]   = useState(null);
  const [statsDiffTab, setStatsDiffTab]         = useState('medium');
  const [toast, setToast]                       = useState(null);
  const [isFullscreen, setIsFullscreen]         = useState(false);

  // --- Persistence ---
  const [mounted, setMounted]   = useState(false);
  const [stats, setStats]       = useState(DEFAULT_STATS());
  const [achievements, setAchievements] = useState({});
  const [dailyCompleted, setDailyCompleted] = useState(false);

  // --- Sound ---
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioCtxRef = useRef(null);

  // --- Refs ---
  const boardRef = useRef(null);
  const timerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const justPlacedRef = useRef(null);

  // ---- Mount & Load from storage ----
  useEffect(() => {
    setMounted(true);
    const savedStats = loadGameData('sudoku', 'statistics', null);
    if (savedStats) setStats({ ...DEFAULT_STATS(), ...savedStats });

    const savedAch = loadGameData('sudoku', 'achievements', {});
    setAchievements(savedAch);

    const savedPrefs = loadGameData('sudoku', 'preferences', {});
    if (savedPrefs.soundEnabled !== undefined) setSoundEnabled(savedPrefs.soundEnabled);
    if (savedPrefs.checkErrors !== undefined) setCheckErrors(savedPrefs.checkErrors);
    if (savedPrefs.difficulty)  setDifficulty(savedPrefs.difficulty);

    // Restore unfinished game
    const savedGame = loadGameData('sudoku', 'current_puzzle', null);
    if (savedGame && savedGame.board && !savedGame.complete) {
      const { puzzle: sp, solution: ss, board: sb, notes: sn, mode: sm,
              difficulty: sd, timer: st, mistakes: smx, hintsUsed: shu } = savedGame;
      if (sp && ss && sb && sm && sd) {
        setPuzzle(sp);
        setSolution(ss);
        setBoard(sb);
        setNotes(sn ? sn.map(n => new Set(n)) : Array(81).fill(null).map(() => new Set()));
        setMode(sm);
        setDifficulty(sd);
        setTimer(st || 0);
        setMistakes(smx || 0);
        setHintsUsed(shu || 0);
        setShowModeSelector(false);
        return; // skip mode selector
      }
    }
  }, []);

  // ---- Timer interval ----
  useEffect(() => {
    if (!board || gameComplete || paused || !mode) return;
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [board, gameComplete, paused, mode]);

  // ---- Autosave ----
  useEffect(() => {
    if (!board || !puzzle || !solution || !mode) return;
    saveGameData('sudoku', 'current_puzzle', {
      puzzle, solution, board,
      notes: notes ? notes.map(s => [...s]) : null,
      mode, difficulty, timer, mistakes, hintsUsed,
      complete: gameComplete,
    });
  }, [board, notes, timer, mistakes, hintsUsed, gameComplete, mode, difficulty, puzzle, solution]);

  // ---- Save preferences ----
  useEffect(() => {
    if (!mounted) return;
    saveGameData('sudoku', 'preferences', { soundEnabled, checkErrors, difficulty });
  }, [soundEnabled, checkErrors, difficulty, mounted]);

  // ---- Fullscreen lock effect ----
  useEffect(() => {
    if (isFullscreen) {
      document.body.classList.add('sdk-fullscreen-active');
    } else {
      document.body.classList.remove('sdk-fullscreen-active');
    }
    return () => {
      document.body.classList.remove('sdk-fullscreen-active');
    };
  }, [isFullscreen]);

  // Fullscreen toggle handler with mobile & browser API synchronization
  const toggleFullscreen = useCallback(() => {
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
          if (res && typeof res.catch === 'function') res.catch(() => {});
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
          if (res && typeof res.catch === 'function') res.catch(() => {});
        }
      } catch (e) {}
    }
  }, [isFullscreen]);

  // Handle native ESC / browser exit fullscreen events
  useEffect(() => {
    function onFsChange() {
      const isFsActive =
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement;
      if (!isFsActive && isFullscreen) {
        setIsFullscreen(false);
      }
    }
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    document.addEventListener('mozfullscreenchange', onFsChange);
    document.addEventListener('MSFullscreenChange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      document.removeEventListener('mozfullscreenchange', onFsChange);
      document.removeEventListener('MSFullscreenChange', onFsChange);
    };
  }, [isFullscreen]);

  // ---- Keyboard handler ----
  useEffect(() => {
    if (!board || gameComplete || paused) return;
    const handler = (e) => {
      const key = e.key;

      // F — toggle Fullscreen
      if (key === 'f' || key === 'F') {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      // Arrow keys: navigate grid
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)) {
        e.preventDefault();
        setSelected(prev => {
          const idx = prev ?? 40;
          const row = Math.floor(idx / 9), col = idx % 9;
          if (key === 'ArrowUp'    && row > 0) return idx - 9;
          if (key === 'ArrowDown'  && row < 8) return idx + 9;
          if (key === 'ArrowLeft'  && col > 0) return idx - 1;
          if (key === 'ArrowRight' && col < 8) return idx + 1;
          return idx;
        });
        return;
      }

      // Number keys 1-9
      if (key >= '1' && key <= '9') {
        e.preventDefault();
        placeNumber(parseInt(key));
        return;
      }
      // Delete / Backspace / 0 — erase
      if (key === 'Delete' || key === 'Backspace' || key === '0') {
        e.preventDefault();
        eraseCell();
        return;
      }
      // N — toggle note mode
      if (key === 'n' || key === 'N') { setNoteMode(m => !m); return; }
      // Z — undo
      if ((e.ctrlKey || e.metaKey) && key === 'z') { e.preventDefault(); undo(); return; }
      if (key === 'u' || key === 'U') { undo(); return; }
      // H — hint
      if (key === 'h' || key === 'H') { requestHint(); return; }
      // P — pause
      if (key === 'p' || key === 'P') { setPaused(p => !p); return; }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [board, selected, noteMode, gameComplete, paused, hintsUsed]);

  // ---- Show toast ----
  const showToast = useCallback((msg, type = 'info') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ msg, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  // =====================================================
  // GAME ACTIONS
  // =====================================================

  const startGame = useCallback((selectedMode, selectedDifficulty) => {
    const diff = selectedDifficulty || difficulty;
    setDifficulty(diff);
    setMode(selectedMode);

    let puzzleData;
    if (selectedMode === 'daily') {
      puzzleData = getDailyPuzzle();
      // Check if daily already completed today
      const dailyState = loadGameData('sudoku', 'daily', {});
      const today = new Date().toISOString().split('T')[0];
      if (dailyState[today]?.completed) {
        setDailyCompleted(true);
        showToast("You've already completed today's puzzle! Starting a new one.", 'info');
      }
    } else {
      const rng = seededRandom(Date.now());
      puzzleData = generatePuzzle(DIFFICULTY_CONFIG[diff].clues, rng);
    }

    const { puzzle: p, solution: s } = puzzleData;
    setPuzzle(p);
    setSolution(s);
    setBoard([...p]);
    setNotes(Array(81).fill(null).map(() => new Set()));
    setSelected(null);
    setTimer(0);
    setPaused(false);
    setMistakes(0);
    setHintsUsed(0);
    setHintCell(null);
    setGameComplete(false);
    setIsNewRecord(false);
    setNewAchievements([]);
    setHistory([]);
    setFuture([]);
    setShowModeSelector(false);
    setShowHintExplain(null);

    // Update stats for new game
    setStats(prev => {
      const updated = { ...prev };
      updated[diff] = { ...updated[diff], played: (updated[diff].played || 0) + 1 };
      updated.total = { ...updated.total, played: (updated.total.played || 0) + 1 };
      saveGameData('sudoku', 'statistics', updated);
      return updated;
    });

    playSudokuSound('newgame', soundEnabled, audioCtxRef);
  }, [difficulty, soundEnabled, showToast]);

  const placeNumber = useCallback((num) => {
    if (selected === null || !board || gameComplete || paused) return;
    if (puzzle && puzzle[selected] !== 0) return; // given cell

    const prevBoard = [...board];
    const prevNotes = notes ? notes.map(s => new Set(s)) : null;

    if (noteMode) {
      // Toggle note
      const newNotes = notes.map(s => new Set(s));
      if (newNotes[selected].has(num)) {
        newNotes[selected].delete(num);
      } else {
        newNotes[selected].add(num);
      }
      setHistory(h => [...h, { board: prevBoard, notes: prevNotes }]);
      setFuture([]);
      setNotes(newNotes);
      playSudokuSound('note', soundEnabled, audioCtxRef);
      vibrate(20);
      return;
    }

    const newBoard = [...board];
    newBoard[selected] = num;

    // Check conflict vs solution
    if (checkErrors && solution && solution[selected] !== num) {
      setMistakes(m => m + 1);
      playSudokuSound('conflict', soundEnabled, audioCtxRef);
      vibrate([40, 30, 40]);
      // Still allow placement but mark conflict
    } else {
      playSudokuSound('place', soundEnabled, audioCtxRef);
      vibrate(15);
    }

    // Clear notes that become invalid in row/col/box
    const newNotes = notes.map(s => new Set(s));
    const row = Math.floor(selected / 9), col = selected % 9;
    const br = Math.floor(row / 3) * 3, bc = Math.floor(col / 3) * 3;
    for (let c = 0; c < 9; c++) newNotes[row * 9 + c].delete(num);
    for (let r = 0; r < 9; r++) newNotes[r * 9 + col].delete(num);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) newNotes[(br + r) * 9 + (bc + c)].delete(num);

    setHistory(h => [...h, { board: prevBoard, notes: prevNotes }]);
    setFuture([]);
    setBoard(newBoard);
    setNotes(newNotes);
    setHintCell(null);

    // Check completion
    checkCompletion(newBoard);
  }, [selected, board, notes, puzzle, solution, noteMode, checkErrors, gameComplete, paused, soundEnabled]);

  const eraseCell = useCallback(() => {
    if (selected === null || !board || gameComplete || paused) return;
    if (puzzle && puzzle[selected] !== 0) return;
    if (board[selected] === 0 && (!notes || notes[selected].size === 0)) return;

    const prevBoard = [...board];
    const prevNotes = notes ? notes.map(s => new Set(s)) : null;
    const newBoard = [...board];
    newBoard[selected] = 0;
    const newNotes = notes.map(s => new Set(s));
    newNotes[selected].clear();

    setHistory(h => [...h, { board: prevBoard, notes: prevNotes }]);
    setFuture([]);
    setBoard(newBoard);
    setNotes(newNotes);
    playSudokuSound('erase', soundEnabled, audioCtxRef);
    vibrate(10);
  }, [selected, board, notes, puzzle, gameComplete, paused, soundEnabled]);

  const undo = useCallback(() => {
    if (!history.length) return;
    const prev = history[history.length - 1];
    setFuture(f => [{ board: [...board], notes: notes ? notes.map(s => new Set(s)) : null }, ...f]);
    setHistory(h => h.slice(0, -1));
    setBoard(prev.board);
    if (prev.notes) setNotes(prev.notes);
  }, [history, future, board, notes]);

  const redo = useCallback(() => {
    if (!future.length) return;
    const next = future[0];
    setHistory(h => [...h, { board: [...board], notes: notes ? notes.map(s => new Set(s)) : null }]);
    setFuture(f => f.slice(1));
    setBoard(next.board);
    if (next.notes) setNotes(next.notes);
  }, [future, history, board, notes]);

  const requestHint = useCallback(() => {
    if (!board || !solution || gameComplete || paused) return;
    const hint = getSmartHint(board, solution, notes);
    if (!hint) { showToast('No hints available — puzzle may be complete!', 'info'); return; }

    setHintsUsed(h => h + 1);
    setSelected(hint.index);
    setHintCell(hint.index);
    setShowHintExplain(hint);
    playSudokuSound('hint', soundEnabled, audioCtxRef);
    vibrate([20, 10, 20]);

    // Auto-place the hint after showing explanation
    setTimeout(() => {
      setBoard(prev => {
        if (!prev) return prev;
        const nb = [...prev];
        nb[hint.index] = hint.value;
        checkCompletion(nb);
        return nb;
      });
      setHintCell(null);
    }, 2000);
  }, [board, solution, notes, gameComplete, paused, soundEnabled, showToast]);

  const autoNotes = useCallback(() => {
    if (!board || gameComplete) return;
    const cands = buildCandidates(board);
    setNotes(cands);
    showToast('Auto-notes filled!', 'success');
  }, [board, gameComplete, showToast]);

  const checkCompletion = useCallback((b) => {
    const complete = b.every(v => v !== 0);
    if (!complete) return;
    const hasErrors = b.some((v, i) => solution && v !== solution[i]);
    if (hasErrors) {
      showToast('Some cells have conflicts — keep going!', 'error');
      return;
    }

    clearInterval(timerRef.current);
    setGameComplete(true);
    playSudokuSound('win', soundEnabled, audioCtxRef);
    vibrate([50, 30, 100, 30, 150]);

    // Update stats
    setStats(prev => {
      const updated = JSON.parse(JSON.stringify(prev));
      const diff = difficulty;
      updated[diff].completed = (updated[diff].completed || 0) + 1;
      updated[diff].totalTime = (updated[diff].totalTime || 0) + timer;
      if (!updated[diff].bestTime || timer < updated[diff].bestTime) {
        updated[diff].bestTime = timer;
        setIsNewRecord(true);
      }
      updated.total.completed = (updated.total.completed || 0) + 1;

      // Daily streak
      if (mode === 'daily') {
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        if (updated.lastDailyDate === yesterday) {
          updated.dailyStreak = (updated.dailyStreak || 0) + 1;
        } else if (updated.lastDailyDate !== today) {
          updated.dailyStreak = 1;
        }
        updated.longestStreak = Math.max(updated.longestStreak || 0, updated.dailyStreak);
        updated.lastDailyDate = today;

        // Save daily completion
        const dailyState = loadGameData('sudoku', 'daily', {});
        dailyState[today] = { completed: true, time: timer, hintsUsed };
        saveGameData('sudoku', 'daily', dailyState);
      }

      saveGameData('sudoku', 'statistics', updated);
      return updated;
    });

    // Check achievements
    checkAchievements();
  }, [difficulty, timer, solution, hintsUsed, mistakes, mode, soundEnabled, showToast]);

  const checkAchievements = useCallback(() => {
    setAchievements(prev => {
      const updated = { ...prev };
      const unlocked = [];

      const unlock = (id) => {
        if (!updated[id]) {
          updated[id] = { unlockedAt: Date.now() };
          const ach = ACHIEVEMENTS.find(a => a.id === id);
          if (ach) unlocked.push(ach);
        }
      };

      unlock('first_win');
      if (hintsUsed === 0)  unlock('no_hints');
      if (mistakes === 0)   unlock('no_mistakes');
      if (difficulty === 'easy' && timer < 120) unlock('speed_easy');
      if (mode === 'daily') unlock('daily_done');
      if (difficulty === 'hard'   || difficulty === 'expert' || difficulty === 'master') unlock('hard_win');
      if (difficulty === 'expert' || difficulty === 'master') unlock('expert_win');
      if (difficulty === 'master') unlock('master_win');

      // These need stats check — do after stats update
      setStats(s => {
        const total = s.total.completed || 0;
        if (total >= 10)  unlock('played_10');
        if (total >= 50)  unlock('played_50');
        return s;
      });

      setNewAchievements(unlocked);
      saveGameData('sudoku', 'achievements', updated);
      return updated;
    });
  }, [difficulty, timer, hintsUsed, mistakes, mode]);

  // =====================================================
  // EXPORT / IMPORT
  // =====================================================
  const exportData = useCallback(() => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      statistics: loadGameData('sudoku', 'statistics', DEFAULT_STATS()),
      achievements: loadGameData('sudoku', 'achievements', {}),
      daily: loadGameData('sudoku', 'daily', {}),
      preferences: loadGameData('sudoku', 'preferences', {}),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `gamiarc-sudoku-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup exported!', 'success');
  }, [showToast]);

  const importRef = useRef(null);
  const importData = useCallback((e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (!data.version || !data.statistics) throw new Error('Invalid backup file');
        if (data.statistics) { saveGameData('sudoku', 'statistics', data.statistics); setStats({ ...DEFAULT_STATS(), ...data.statistics }); }
        if (data.achievements) { saveGameData('sudoku', 'achievements', data.achievements); setAchievements(data.achievements); }
        if (data.daily) saveGameData('sudoku', 'daily', data.daily);
        if (data.preferences) saveGameData('sudoku', 'preferences', data.preferences);
        showToast('Backup restored!', 'success');
      } catch (err) {
        showToast('Invalid backup file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }, [showToast]);

  // =====================================================
  // COMPUTED VALUES
  // =====================================================
  if (!mounted) return null;

  const conflicts = board ? getConflicts(board) : new Set();
  const highlighted = board ? getHighlightedCells(board, selected) : new Set();
  const selectedValue = selected !== null && board ? board[selected] : 0;

  // Count how many of each number are placed
  const numCounts = Array(10).fill(0);
  if (board) board.forEach(v => { if (v > 0) numCounts[v]++; });

  const progress = board ? Math.round((board.filter((v, i) => v !== 0 && (!puzzle || puzzle[i] === 0 ? v === solution?.[i] : true)).length / board.filter((_, i) => !puzzle || puzzle[i] === 0).length) * 100) : 0;

  // =====================================================
  // RENDER: MODE SELECTOR
  // =====================================================
  const renderModeSelector = (isInline = false) => (
    <div
      className={isInline ? 'sdk-mode-inline-wrap' : 'sdk-mode-overlay'}
      onClick={isInline ? undefined : (e) => { if (e.target === e.currentTarget && board) setShowModeSelector(false); }}
    >
      <div className={isInline ? 'sdk-mode-card-inline' : 'sdk-mode-modal'}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div className="sdk-mode-kicker">
            <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: '#38bdf8', marginRight: 6, verticalAlign: 'middle' }} />
            GAMIARC ZEN SUDOKU
          </div>
          {board && (
            <button
              type="button"
              className="sdk-mode-close-btn"
              onClick={() => setShowModeSelector(false)}
              aria-label="Close setup and return to board"
              title="Close"
            >
              ✕
            </button>
          )}
        </div>
        <div className="sdk-mode-title">Match Setup</div>
        <div className="sdk-mode-sub">Harmonize the numerical grid. Choose how you want to play.</div>

        <div className="sdk-mode-grid">
          <button type="button" className="sdk-mode-btn" onClick={() => startGame('classic', difficulty)}>
            <span className="sdk-mode-icon">♾️</span>
            <span className="sdk-mode-name">Classic</span>
            <span className="sdk-mode-desc">Unlimited puzzles across all difficulties</span>
          </button>
          <button type="button" className="sdk-mode-btn daily" onClick={() => startGame('daily', 'medium')}>
            <span className="sdk-mode-icon">📅</span>
            <div>
              <span className="sdk-mode-name">Daily Challenge</span>
              <div style={{ marginTop: '3px' }}>
                <span className="sdk-mode-badge">NEW TODAY</span>
              </div>
            </div>
            <span className="sdk-mode-desc">One shared puzzle for everyone, every day</span>
          </button>
          <button type="button" className="sdk-mode-btn" onClick={() => startGame('timed', difficulty)}>
            <span className="sdk-mode-icon">⏱️</span>
            <span className="sdk-mode-name">Time Challenge</span>
            <span className="sdk-mode-desc">Race the clock & beat your best times</span>
          </button>
          <button type="button" className="sdk-mode-btn" onClick={() => { setShowStats(true); }}>
            <span className="sdk-mode-icon">📊</span>
            <span className="sdk-mode-name">My Stats</span>
            <span className="sdk-mode-desc">View achievements, records & history</span>
          </button>
        </div>

        <div className="sdk-diff-label">Difficulty (Classic & Timed)</div>
        <div className="sdk-diff-row">
          {Object.entries(DIFFICULTY_CONFIG).map(([key, cfg]) => (
            <button
              type="button"
              key={key}
              className={`sdk-diff-chip diff-${key}${difficulty === key ? ' active' : ''}`}
              onClick={() => setDifficulty(key)}
            >
              {cfg.label}
            </button>
          ))}
        </div>

        <button type="button" className="sdk-start-btn" onClick={() => startGame('classic', difficulty)}>
          Start Puzzle →
        </button>
      </div>
    </div>
  );

  // =====================================================
  // RENDER: BOARD
  // =====================================================
  const renderBoard = () => {
    if (!board) return null;
    return (
      <div className="sdk-board-wrap">
        <div className="sdk-board" ref={boardRef} role="grid" aria-label="Sudoku board">
          {board.map((val, i) => {
            const isGiven = puzzle && puzzle[i] !== 0;
            const isSelected = selected === i;
            const isHl = highlighted.has(i);
            const isMatch = !isSelected && selectedValue > 0 && val === selectedValue && val !== 0;
            const isConflict = conflicts.has(i);
            const isHintCell = hintCell === i;
            const hasNotes = notes && notes[i] && notes[i].size > 0;

            let cls = 'sdk-cell';
            if (isGiven)    cls += ' given';
            if (isSelected) cls += ' selected';
            else if (isMatch) cls += ' hl-match';
            else if (isHl)  cls += ' hl-row';
            if (isConflict && checkErrors) cls += ' conflict';
            if (isHintCell) cls += ' hint-cell';
            if (noteMode && !isGiven) cls += ' note-mode-active';

            return (
              <div
                key={i}
                className={cls}
                role="gridcell"
                aria-label={`Row ${Math.floor(i/9)+1} Column ${i%9+1}${val ? `, value ${val}` : ', empty'}`}
                tabIndex={0}
                onClick={() => { setSelected(i); if (boardRef.current) boardRef.current.focus(); }}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelected(i); }}
              >
                {val !== 0 ? val : (hasNotes ? renderNotes(i) : null)}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderNotes = (i) => (
    <div className="sdk-notes-grid" aria-hidden="true">
      {[1,2,3,4,5,6,7,8,9].map(n => (
        <div key={n} className={`sdk-note-num${notes[i].has(n) ? ' visible' : ''}`}>
          {notes[i].has(n) ? n : ''}
        </div>
      ))}
    </div>
  );

  // =====================================================
  // RENDER: NUMBER PAD
  // =====================================================
  const renderNumPad = () => (
    <div className="sdk-numpad" role="group" aria-label="Number pad">
      {[1,2,3,4,5,6,7,8,9].map(n => {
        const count = numCounts[n];
        const isFull = count >= 9;
        return (
          <button
            key={n}
            className={`sdk-num-btn${noteMode ? ' note-active' : ''}${isFull ? ' full' : ''}`}
            onClick={() => placeNumber(n)}
            disabled={!board || gameComplete || paused}
            aria-label={`Place ${n}${isFull ? ' (complete)' : ''}`}
          >
            {n}
            <span className="sdk-num-count">{count > 0 ? count : ''}</span>
          </button>
        );
      })}
    </div>
  );

  // =====================================================
  // RENDER: PAUSE OVERLAY
  // =====================================================
  const renderPauseOverlay = () => {
    if (!paused) return null;
    return (
      <div className="sdk-pause-overlay" role="dialog" aria-label="Game paused">
        <div className="sdk-pause-card">
          <div className="sdk-pause-icon">⏸</div>
          <div className="sdk-pause-title">Game Paused</div>
          <div className="sdk-pause-sub">Take your time. Ready to continue?</div>
          <button
            type="button"
            className="sdk-pause-resume-btn"
            onClick={() => setPaused(false)}
          >
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                clipRule="evenodd"
              />
            </svg>
            Resume Game
          </button>
        </div>
      </div>
    );
  };

  // =====================================================
  // RENDER: CONTROLS
  // =====================================================
  const renderControls = (isFs = false) => (
    <div
      className={`sdk-controls${isFs ? ' sdk-fs-controls' : ''}`}
      role="toolbar"
      aria-label="Game controls"
    >
      <button
        className="sdk-ctrl-btn"
        onClick={undo}
        disabled={!history.length || gameComplete}
        title="Undo (U)"
      >
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6M3 10l6-6" />
        </svg>
        Undo
      </button>

      <button
        className="sdk-ctrl-btn"
        onClick={redo}
        disabled={!future.length || gameComplete}
        title="Redo"
      >
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 10H11a8 8 0 00-8 8v2M21 10l-6 6M21 10l-6-6" />
        </svg>
        Redo
      </button>

      <button
        className="sdk-ctrl-btn"
        onClick={eraseCell}
        disabled={selected === null || gameComplete}
        title="Erase (Delete)"
      >
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        Erase
      </button>

      {/* In Fullscreen mode, Notes & Hint are already on the topbar, so omit below for extra spacing */}
      {!isFs && (
        <>
          <button
            className={`sdk-ctrl-btn${noteMode ? ' active' : ''}`}
            onClick={() => setNoteMode(m => !m)}
            disabled={gameComplete}
            title="Toggle Note Mode (N)"
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            Notes
          </button>

          <button
            className="sdk-ctrl-btn hint-btn"
            onClick={requestHint}
            disabled={gameComplete || paused}
            title="Hint (H)"
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            Hint
          </button>
        </>
      )}

      <button
        className="sdk-ctrl-btn"
        onClick={autoNotes}
        disabled={gameComplete || paused}
        title="Auto-fill candidate notes"
      >
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
        Auto♟
      </button>

      <button
        className="sdk-ctrl-btn"
        onClick={() => setPaused(p => !p)}
        disabled={gameComplete}
        title="Pause (P)"
      >
        {paused ? (
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ) : (
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )}
        {paused ? 'Resume' : 'Pause'}
      </button>

      {/* In Fullscreen mode, Exit is already on top bar, so omit here */}
      {!isFs && (
        <button
          className="sdk-ctrl-btn fs-btn"
          onClick={toggleFullscreen}
          title="Fullscreen Focus (F)"
        >
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
          Full
        </button>
      )}
    </div>
  );

  // =====================================================
  // RENDER: SIDEBAR
  // =====================================================
  const renderSidebar = () => (
    <div className="sdk-sidebar">
      {/* Game info card */}
      <div className="sdk-sidebar-card">
        <div className="sdk-sidebar-card-title">Session</div>
        <div className="sdk-stat-row">
          <span className="sdk-stat-label">Mode</span>
          <span className="sdk-stat-value" style={{ textTransform: 'capitalize' }}>
            {mode === 'daily' ? '📅 Daily' : mode === 'timed' ? '⏱️ Timed' : '♾️ Classic'}
          </span>
        </div>
        <div className="sdk-stat-row">
          <span className="sdk-stat-label">Difficulty</span>
          <span className={getDiffBadgeClass(difficulty)}>{DIFFICULTY_CONFIG[difficulty]?.label}</span>
        </div>
        <div className="sdk-stat-row">
          <span className="sdk-stat-label">Time</span>
          <span className={`sdk-stat-value sdk-timer${paused ? ' paused' : ''}`}>{formatTime(timer)}</span>
        </div>
        <div className="sdk-stat-row">
          <span className="sdk-stat-label">Progress</span>
          <span className="sdk-stat-value blue">{progress}%</span>
        </div>
        <div className="sdk-progress-bar">
          <div className="sdk-progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Mistakes card */}
      <div className="sdk-sidebar-card">
        <div className="sdk-sidebar-card-title">Status</div>
        <div className="sdk-stat-row">
          <span className="sdk-stat-label">Mistakes</span>
          <div className="sdk-mistakes">
            {[0,1,2].map(i => (
              <div key={i} className={`sdk-mistake-dot${i < mistakes ? ' filled' : ''}`} />
            ))}
            {mistakes > 3 && <span style={{ fontSize: '0.7rem', color: '#f87171', marginLeft: '4px' }}>+{mistakes - 3}</span>}
          </div>
        </div>
        <div className="sdk-stat-row">
          <span className="sdk-stat-label">Hints Used</span>
          <span className={`sdk-stat-value ${hintsUsed === 0 ? 'green' : hintsUsed > 2 ? 'red' : 'blue'}`}>
            {hintsUsed}
          </span>
        </div>
        <div className="sdk-stat-row">
          <span className="sdk-stat-label">Errors On</span>
          <button
            onClick={() => setCheckErrors(c => !c)}
            style={{
              fontSize: '0.72rem', fontWeight: 700,
              color: checkErrors ? '#34d399' : '#64748b',
              background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            }}
          >
            {checkErrors ? '✓ Yes' : '✗ No'}
          </button>
        </div>
      </div>

      {/* Quick actions */}
      <div className="sdk-sidebar-card">
        <div className="sdk-sidebar-card-title">Quick</div>
        <button className="sdk-quick-btn" onClick={() => setShowStats(true)}>
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          My Stats
        </button>
        <button className="sdk-quick-btn" onClick={() => setSoundEnabled(s => !s)}>
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {soundEnabled
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072M12 6a7 7 0 010 12M9 9l-6 3v0l6 3" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zM17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
            }
          </svg>
          Sound: {soundEnabled ? 'On' : 'Off'}
        </button>
        <button
          className="sdk-quick-btn danger"
          onClick={() => {
            if (window.confirm('Start a new puzzle? Current progress will be saved.')) {
              setShowModeSelector(true);
            }
          }}
        >
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          New Game
        </button>
      </div>

      {/* All-time stats */}
      <div className="sdk-sidebar-card">
        <div className="sdk-sidebar-card-title">All-Time</div>
        <div className="sdk-stat-row">
          <span className="sdk-stat-label">Completed</span>
          <span className="sdk-stat-value">{stats.total.completed}</span>
        </div>
        <div className="sdk-stat-row">
          <span className="sdk-stat-label">Daily Streak</span>
          <span className="sdk-stat-value purple">🔥 {stats.dailyStreak}</span>
        </div>
        <div className="sdk-stat-row">
          <span className="sdk-stat-label">Best {DIFFICULTY_CONFIG[difficulty]?.label}</span>
          <span className="sdk-stat-value green">
            {stats[difficulty]?.bestTime ? formatTime(stats[difficulty].bestTime) : '—'}
          </span>
        </div>
      </div>
    </div>
  );

  // =====================================================
  // RENDER: COMPLETION MODAL
  // =====================================================
  const renderCompletionModal = () => {
    if (!gameComplete) return null;
    return (
      <div className="sdk-complete-overlay">
        <div className="sdk-complete-card">
          <span className="sdk-complete-emoji">🎉</span>
          <div className="sdk-complete-title">Puzzle Complete!</div>
          <div className="sdk-complete-sub">
            {DIFFICULTY_CONFIG[difficulty]?.label} · {mode === 'daily' ? 'Daily Challenge' : mode === 'timed' ? 'Time Challenge' : 'Classic'}
          </div>

          {isNewRecord && (
            <div className="sdk-record-badge">⭐ New Personal Best!</div>
          )}

          <div className="sdk-complete-stats">
            <div className="sdk-complete-stat">
              <div className="sdk-complete-stat-val">{formatTime(timer)}</div>
              <div className="sdk-complete-stat-label">Time</div>
            </div>
            <div className="sdk-complete-stat">
              <div className="sdk-complete-stat-val" style={{ color: mistakes === 0 ? '#34d399' : '#f87171' }}>{mistakes}</div>
              <div className="sdk-complete-stat-label">Mistakes</div>
            </div>
            <div className="sdk-complete-stat">
              <div className="sdk-complete-stat-val" style={{ color: hintsUsed === 0 ? '#34d399' : '#60a5fa' }}>{hintsUsed}</div>
              <div className="sdk-complete-stat-label">Hints</div>
            </div>
          </div>

          {newAchievements.length > 0 && (
            <div className="sdk-achievement-list">
              {newAchievements.map(a => (
                <div key={a.id} className="sdk-achievement-row">
                  <span>{a.emoji}</span>
                  <div>
                    <div className="sdk-achievement-name">{a.name} Unlocked!</div>
                    <div className="sdk-achievement-desc">{a.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="sdk-complete-actions">
            <button
              className="sdk-btn-new"
              onClick={() => { setShowModeSelector(true); setGameComplete(false); }}
            >
              New Puzzle
            </button>
            <button
              className="sdk-btn-new"
              style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}
              onClick={() => { startGame(mode === 'daily' ? 'classic' : mode, difficulty); }}
            >
              Play Again
            </button>
            <button
              className="sdk-btn-secondary"
              onClick={() => setShowStats(true)}
              title="View stats"
            >
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // =====================================================
  // RENDER: STATS MODAL
  // =====================================================
  const renderStatsModal = () => (
    <div className="sdk-stats-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowStats(false); }}>
      <div className="sdk-stats-modal">
        <div className="sdk-stats-title">
          My Statistics
          <button className="sdk-stats-close" onClick={() => setShowStats(false)}>✕</button>
        </div>

        {/* Difficulty tabs */}
        <div className="sdk-diff-tabs">
          {Object.entries(DIFFICULTY_CONFIG).map(([key, cfg]) => (
            <button
              key={key}
              className={`sdk-diff-tab${statsDiffTab === key ? ' active' : ''}`}
              onClick={() => setStatsDiffTab(key)}
            >
              {cfg.label}
            </button>
          ))}
        </div>

        {/* Stats grid for selected difficulty */}
        <div className="sdk-stats-grid">
          <div className="sdk-stats-box">
            <div className="sdk-stats-box-val">{stats[statsDiffTab]?.completed || 0}</div>
            <div className="sdk-stats-box-label">Completed</div>
          </div>
          <div className="sdk-stats-box">
            <div className="sdk-stats-box-val">
              {stats[statsDiffTab]?.played > 0
                ? Math.round(((stats[statsDiffTab]?.completed || 0) / stats[statsDiffTab]?.played) * 100)
                : 0}%
            </div>
            <div className="sdk-stats-box-label">Win Rate</div>
          </div>
          <div className="sdk-stats-box">
            <div className="sdk-stats-box-val">
              {stats[statsDiffTab]?.bestTime ? formatTime(stats[statsDiffTab].bestTime) : '—'}
            </div>
            <div className="sdk-stats-box-label">Best Time</div>
          </div>
          <div className="sdk-stats-box">
            <div className="sdk-stats-box-val">
              {stats[statsDiffTab]?.completed > 0
                ? formatTime(Math.round((stats[statsDiffTab]?.totalTime || 0) / stats[statsDiffTab].completed))
                : '—'}
            </div>
            <div className="sdk-stats-box-label">Avg Time</div>
          </div>
        </div>

        {/* Global stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '16px' }}>
          <div className="sdk-stats-box">
            <div className="sdk-stats-box-val">{stats.total.completed || 0}</div>
            <div className="sdk-stats-box-label">Total Solved</div>
          </div>
          <div className="sdk-stats-box">
            <div className="sdk-stats-box-val">🔥 {stats.dailyStreak || 0}</div>
            <div className="sdk-stats-box-label">Daily Streak</div>
          </div>
          <div className="sdk-stats-box">
            <div className="sdk-stats-box-val">{stats.longestStreak || 0}</div>
            <div className="sdk-stats-box-label">Best Streak</div>
          </div>
        </div>

        <div className="sdk-section-divider" />
        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '10px' }}>
          Achievements ({Object.keys(achievements).length}/{ACHIEVEMENTS.length})
        </div>
        <div className="sdk-achievements-list">
          {ACHIEVEMENTS.map(a => (
            <div key={a.id} className={`sdk-achievement-item${achievements[a.id] ? ' unlocked' : ''}`}>
              <span className="sdk-achievement-emoji" style={{ opacity: achievements[a.id] ? 1 : 0.3 }}>{a.emoji}</span>
              <div>
                <div className="sdk-achievement-info-name">{a.name}</div>
                <div className="sdk-achievement-info-desc">{a.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="sdk-section-divider" />
        <div className="sdk-backup-row">
          <button className="sdk-backup-btn" onClick={exportData}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export Backup
          </button>
          <button className="sdk-backup-btn" onClick={() => importRef.current?.click()}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Import Backup
          </button>
          <input ref={importRef} type="file" accept=".json" className="sdk-file-input" onChange={importData} />
        </div>
      </div>
    </div>
  );

  // =====================================================
  // RENDER: HINT EXPLANATION
  // =====================================================
  const renderHintExplain = () => {
    if (!showHintExplain) return null;
    return (
      <div className="sdk-hint-popup" role="status" aria-live="polite">
        <div className="sdk-hint-popup-title">💡 Hint — {showHintExplain.technique}</div>
        <div className="sdk-hint-popup-tech">{showHintExplain.technique}</div>
        <div className="sdk-hint-popup-explain">{showHintExplain.explanation}</div>
        <button className="sdk-hint-close" onClick={() => setShowHintExplain(null)}>Dismiss</button>
      </div>
    );
  };

  // =====================================================
  // RENDER: FULLSCREEN OVERLAY (Mounted via Portal)
  // =====================================================
  const renderFullscreenOverlay = () => {
    if (!mounted || !isFullscreen || typeof document === 'undefined') return null;

    const overlay = (
      <div className="sdk-fullscreen-overlay" role="dialog" aria-label="Fullscreen Zen Sudoku Mode">
        {/* Topbar spanning 100% width matching Neon Ludo & Tic-Tac-Toe */}
        <div className="sdk-fs-topbar">
          <div className="sdk-fs-topbar-left">
            <span className="sdk-fs-brand">🧘 ZEN SUDOKU</span>
            <span className={`sdk-diff-badge ${difficulty}`}>
              {DIFFICULTY_CONFIG[difficulty]?.label}
            </span>
            <span className="sdk-fs-timer">⏱️ {formatTime(timer)}</span>
            <span className="sdk-fs-mistakes">
              Mistakes: <strong style={{ color: mistakes === 0 ? '#34d399' : '#f87171' }}>{mistakes}</strong>
            </span>
          </div>

          <div className="sdk-fs-topbar-right">
            <button
              className={`sdk-fs-topbar-btn${noteMode ? ' active' : ''}`}
              onClick={() => setNoteMode(m => !m)}
              title="Toggle Note Mode (N)"
            >
              ✏️ Notes: {noteMode ? 'ON' : 'OFF'}
            </button>
            <button
              className="sdk-fs-topbar-btn"
              onClick={requestHint}
              disabled={gameComplete || paused}
              title="Hint (H)"
            >
              💡 Hint ({hintsUsed})
            </button>
            <button
              className="sdk-fs-topbar-btn"
              onClick={() => setSoundEnabled(s => !s)}
              title="Toggle Sound"
            >
              {soundEnabled ? '🔊 Sound' : '🔇 Muted'}
            </button>
            <button
              className="sdk-fs-topbar-btn"
              onClick={() => setShowStats(true)}
              title="Stats"
            >
              📊 Stats
            </button>
            <button
              className="sdk-fs-topbar-btn sdk-fs-exit-btn"
              onClick={toggleFullscreen}
              title="Exit Fullscreen Focus (ESC / F)"
            >
              ✕ Exit
            </button>
          </div>
        </div>

        {/* Mobile Fullscreen Top Ad Slot (between topbar and board) */}
        <MobileTopAdSlot gameId="sudoku" />

        {/* Centered Game Arena with Desktop Dual Side Rails */}
        <FullscreenAdStage gameId="sudoku">
        <div className="sdk-fs-game-wrapper">
          <div style={{ position: 'relative' }}>
            {renderBoard()}
            {renderPauseOverlay()}
          </div>
          {renderNumPad()}
          {renderControls(true)}
        </div>
        </FullscreenAdStage>

        {/* Modals & Popups while in Fullscreen */}
        {showModeSelector && renderModeSelector(false)}
        {showStats && renderStatsModal()}
        {renderCompletionModal()}
        {renderHintExplain()}
        {toast && (
          <div className={`sdk-toast ${toast.type}`} role="alert" aria-live="assertive">
            {toast.msg}
          </div>
        )}
      </div>
    );

    return createPortal(overlay, document.body);
  };

  // =====================================================
  // MAIN RENDER
  // =====================================================
  return (
    <div className="sdk-shell">
      {/* ── PORTAL FULLSCREEN OVERLAY (Mounted directly to body) ── */}
      {renderFullscreenOverlay()}

      {/* Modals / Overlays */}
      {board && showModeSelector && !isFullscreen && renderModeSelector(false)}
      {showStats && !isFullscreen && renderStatsModal()}
      {!isFullscreen && renderCompletionModal()}
      {!isFullscreen && renderHintExplain()}

      {/* Toast */}
      {toast && !isFullscreen && (
        <div className={`sdk-toast ${toast.type}`} role="alert" aria-live="assertive">
          {toast.msg}
        </div>
      )}

      {/* Game UI or In-Arena Match Setup */}
      {board ? (
        <>
          {/* Header bar */}
          <div className="sdk-header-bar">
            <div className="sdk-game-info">
              <div className="sdk-info-chip">
                {mode === 'daily' && <><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>Daily</>}
                {mode === 'classic' && <><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>Classic</>}
                {mode === 'timed' && <><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>Timed</>}
              </div>
              <span className={getDiffBadgeClass(difficulty)}>{DIFFICULTY_CONFIG[difficulty]?.label}</span>
              <span className="sdk-timer" aria-live="off">{formatTime(timer)}</span>
            </div>
            <div className="sdk-header-actions">
              <button
                className="sdk-ctrl-btn"
                style={{ padding: '6px 12px', fontSize: '0.65rem', minWidth: 'auto' }}
                onClick={toggleFullscreen}
                title="Fullscreen Focus (F)"
              >
                <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
                Fullscreen
              </button>
              <button
                className="sdk-ctrl-btn"
                style={{ padding: '6px 10px', fontSize: '0.65rem', minWidth: 'auto' }}
                onClick={() => setShowStats(true)}
                title="Stats"
              >
                <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Stats
              </button>
              <button
                className="sdk-ctrl-btn"
                style={{ padding: '6px 10px', fontSize: '0.65rem', minWidth: 'auto' }}
                onClick={() => setShowModeSelector(true)}
                title="New Game"
              >
                <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                New
              </button>
            </div>
          </div>

          {/* Mobile reserved top ad space between header bar and board */}
          <MobileTopAdSlot gameId="sudoku" />

          {/* Main layout */}
          <div className="sdk-game-layout">
            {/* Left: board + numpad + controls */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
              <div style={{ position: 'relative' }}>
                {renderBoard()}
                {renderPauseOverlay()}
              </div>
              {renderNumPad()}
              {renderControls(false)}
            </div>

            {/* Right: sidebar */}
            {renderSidebar()}
          </div>
        </>
      ) : (
        /* When no active board, render the Match Setup directly inside the Arena */
        renderModeSelector(true)
      )}
    </div>
  );
}
