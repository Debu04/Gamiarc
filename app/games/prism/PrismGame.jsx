'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import PrismBoard from './PrismBoard';
import MobileTopAdSlot from '../../../components/ads/MobileTopAdSlot';
import FullscreenAdStage from '../../../components/ads/FullscreenAdStage';
import { BOARD_SIZE, COLORS, FUSION_RECIPES } from './prismRecipes';
import {
  canSelectTile,
  getValidPartners,
  executeMove,
  hasAnyValidMoves,
  applySummaryToObjectives,
  areAllObjectivesComplete,
  replenishZenBoard,
} from './prismEngine';
import {
  CHAPTERS,
  CLASSIC_LEVELS,
  getClassicLevel,
  buildBoardFromLayout,
  getHintMove,
} from './prismLevels';
import {
  getUtcDateString,
  generateDailyPrism,
  generateZenBoard,
  generateTimeRushStage,
} from './prismGenerator';
import { PrismAudio, setPrismAudioEnabled, setPrismAudioVolume } from './prismAudio';
import {
  loadPrismProgress,
  saveClassicLevelResult,
  loadPrismDaily,
  saveDailyPrismResult,
  loadPrismStats,
  updatePrismStats,
  loadPrismSettings,
  savePrismSettings,
  ACHIEVEMENT_DEFS,
} from './prismStorage';

const PARTICLE_VECTORS = [
  [-28, -22],
  [28, -22],
  [-32, 12],
  [32, 12],
  [0, -34],
  [0, 34],
];

export default function PrismGame() {
  const shellRef = useRef(null);
  const fxIdRef = useRef(1);
  const timersRef = useRef([]);

  // Persistent state
  const [progress, setProgress] = useState(() => loadPrismProgress());
  const [dailyState, setDailyState] = useState(() => loadPrismDaily());
  const [stats, setStats] = useState(() => loadPrismStats());
  const [settings, setSettings] = useState(() => loadPrismSettings());

  // Active game state
  const [screen, setScreen] = useState('intro'); // 'intro' | 'game'
  const [mode, setMode] = useState('classic'); // 'classic' | 'daily' | 'zen' | 'rush'
  const [classicLevelId, setClassicLevelId] = useState(1);
  const [board, setBoard] = useState(() => buildBoardFromLayout(CLASSIC_LEVELS[0].layout));
  const [objectives, setObjectives] = useState(CLASSIC_LEVELS[0].objectives);
  const [objProgress, setObjProgress] = useState({});
  const [movesLeft, setMovesLeft] = useState(CLASSIC_LEVELS[0].moves);
  const [totalMoves, setTotalMoves] = useState(CLASSIC_LEVELS[0].moves);
  const [movesUsed, setMovesUsed] = useState(0);
  const [score, setScore] = useState(0);
  const [displayScore, setDisplayScore] = useState(0);
  const [tutorialText, setTutorialText] = useState(CLASSIC_LEVELS[0].tutorial || '');
  const [levelTitle, setLevelTitle] = useState(`Level 1 · ${CLASSIC_LEVELS[0].title}`);

  // Time Rush state
  const [rushTimeLeft, setRushTimeLeft] = useState(90);
  const [rushWave, setRushWave] = useState(1);
  const [rushMultiplier, setRushMultiplier] = useState(1);

  // Selection & visual FX state
  const [selected, setSelected] = useState(null);
  const [validPartners, setValidPartners] = useState([]);
  const [hintMove, setHintMove] = useState(null);
  const [cursor, setCursor] = useState(null);
  const [invalidCell, setInvalidCell] = useState(null);
  const [emergedKeys, setEmergedKeys] = useState(new Set());
  const [fxItems, setFxItems] = useState([]);
  const [beams, setBeams] = useState([]);
  const [isAnimating, setIsAnimating] = useState(false);

  // Overlays & modals
  const [mounted, setMounted] = useState(false);
  const [gameStatus, setGameStatus] = useState('playing'); // 'playing' | 'won' | 'lost'
  const [activeModal, setActiveModal] = useState(null); // null | 'levels' | 'guide' | 'stats' | 'settings'
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  // Sync audio & reduced motion settings
  useEffect(() => {
    setPrismAudioEnabled(settings.soundEnabled);
    setPrismAudioVolume(settings.volume);
  }, [settings.soundEnabled, settings.volume]);

  // Smooth score counter animation
  useEffect(() => {
    if (displayScore === score) return;
    const diff = score - displayScore;
    const step = Math.max(1, Math.ceil(Math.abs(diff) / 8));
    const t = setTimeout(() => {
      setDisplayScore((prev) => (diff > 0 ? Math.min(score, prev + step) : Math.max(score, prev - step)));
    }, 22);
    return () => clearTimeout(t);
  }, [score, displayScore]);

  // Cleanup timers on unmount
  useEffect(() => () => clearScheduledTimers(), [clearScheduledTimers]);

  // ==========================================================
  // Mode & Level Loaders
  // ==========================================================
  const startClassicLevel = useCallback(
    (lvlId) => {
      clearScheduledTimers();
      const lvl = getClassicLevel(lvlId);
      setMode('classic');
      setClassicLevelId(lvl.id);
      setBoard(buildBoardFromLayout(lvl.layout));
      setObjectives(lvl.objectives);
      setObjProgress({});
      setMovesLeft(lvl.moves);
      setTotalMoves(lvl.moves);
      setMovesUsed(0);
      setScore(0);
      setDisplayScore(0);
      setTutorialText(lvl.tutorial || '');
      setLevelTitle(`Level ${lvl.id} · ${lvl.title}`);
      setSelected(null);
      setValidPartners([]);
      setHintMove(null);
      setFxItems([]);
      setBeams([]);
      setEmergedKeys(new Set());
      setGameStatus('playing');
      setIsAnimating(false);
      setScreen('game');
    },
    [clearScheduledTimers]
  );

  const startDailyMode = useCallback(() => {
    clearScheduledTimers();
    const utcDate = getUtcDateString();
    const daily = generateDailyPrism(utcDate);
    setMode('daily');
    setBoard(daily.board);
    setObjectives(daily.objectives);
    setObjProgress({});
    setMovesLeft(daily.moves);
    setTotalMoves(daily.moves);
    setMovesUsed(0);
    setScore(0);
    setDisplayScore(0);
    setTutorialText(`Global Daily Challenge (${utcDate}) · Same board worldwide!`);
    setLevelTitle(`Daily Prism · ${utcDate}`);
    setSelected(null);
    setValidPartners([]);
    setHintMove(null);
    setFxItems([]);
    setBeams([]);
    setEmergedKeys(new Set());
    setGameStatus('playing');
    setIsAnimating(false);
    setScreen('game');
  }, [clearScheduledTimers]);

  const startZenMode = useCallback(() => {
    clearScheduledTimers();
    setMode('zen');
    setBoard(generateZenBoard(Date.now()));
    setObjectives([]);
    setObjProgress({});
    setMovesLeft(Infinity);
    setTotalMoves(Infinity);
    setMovesUsed(0);
    setScore(0);
    setDisplayScore(0);
    setTutorialText('Zen Mode: Unlimited moves, zero timers. Experiment freely with colour chains!');
    setLevelTitle('Zen Spectrum · Free Play');
    setSelected(null);
    setValidPartners([]);
    setHintMove(null);
    setFxItems([]);
    setBeams([]);
    setEmergedKeys(new Set());
    setGameStatus('playing');
    setIsAnimating(false);
    setScreen('game');
  }, [clearScheduledTimers]);

  const startTimeRushMode = useCallback(() => {
    clearScheduledTimers();
    const stageData = generateTimeRushStage(1, Date.now());
    setMode('rush');
    setRushWave(1);
    setRushTimeLeft(90);
    setRushMultiplier(1);
    setBoard(stageData.board);
    setObjectives(stageData.objectives);
    setObjProgress({});
    setMovesLeft(Infinity);
    setTotalMoves(Infinity);
    setMovesUsed(0);
    setScore(0);
    setDisplayScore(0);
    setTutorialText('Time Rush: Complete wave objectives before time expires for +15s & higher multipliers!');
    setLevelTitle('Time Rush · Wave 1');
    setSelected(null);
    setValidPartners([]);
    setHintMove(null);
    setFxItems([]);
    setBeams([]);
    setEmergedKeys(new Set());
    setGameStatus('playing');
    setIsAnimating(false);
    setScreen('game');
  }, [clearScheduledTimers]);

  // Time Rush countdown
  useEffect(() => {
    if (mode !== 'rush' || gameStatus !== 'playing' || activeModal) return;
    if (rushTimeLeft <= 0) {
      setGameStatus('lost');
      PrismAudio.fail();
      const updated = updatePrismStats({
        timeRushScore: score,
        timeRushWave: rushWave,
      });
      setStats(updated);
      return;
    }
    const id = setTimeout(() => setRushTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [mode, gameStatus, rushTimeLeft, activeModal, score, rushWave]);

  // ==========================================================
  // Visual FX Sequencer
  // ==========================================================
  const spawnBurst = useCallback(
    (r, c, colorHex, labelText, isWave = false) => {
      const createdIds = [];
      const burstId = `fx_${fxIdRef.current++}`;
      createdIds.push(burstId);

      const newItems = [
        { id: burstId, type: isWave ? 'wave' : 'burst', r, c, color: colorHex },
      ];

      if (!settings.reducedMotion) {
        PARTICLE_VECTORS.forEach(([tx, ty]) => {
          const pId = `fx_${fxIdRef.current++}`;
          createdIds.push(pId);
          newItems.push({ id: pId, type: 'particle', r, c, color: colorHex, tx, ty });
        });
      }

      if (labelText) {
        const lId = `fx_${fxIdRef.current++}`;
        createdIds.push(lId);
        newItems.push({ id: lId, type: 'label', r, c, color: colorHex, text: labelText });
      }

      setFxItems((prev) => [...prev, ...newItems]);
      scheduleTimer(() => {
        const idSet = new Set(createdIds);
        setFxItems((prev) => prev.filter((item) => !idSet.has(item.id)));
      }, 950);
    },
    [settings.reducedMotion, scheduleTimer]
  );

  const spawnBeam = useCallback(
    (from, to, color) => {
      if (settings.reducedMotion) return;
      const id = `beam_${fxIdRef.current++}`;
      setBeams((prev) => [...prev, { id, from, to, color }]);
      scheduleTimer(() => {
        setBeams((prev) => prev.filter((b) => b.id !== id));
      }, 520);
    },
    [settings.reducedMotion, scheduleTimer]
  );

  const playEventsSequence = useCallback(
    (events) => {
      const stepDelay = settings.reducedMotion ? 40 : 180;
      const emerged = new Set();

      events.forEach((ev, idx) => {
        const delay = ev.step * stepDelay;
        scheduleTimer(() => {
          if (ev.type === 'fusion') {
            const hex = COLORS[ev.resultColor]?.hex || '#38bdf8';
            PrismAudio.fuse(COLORS[ev.resultColor]?.tier || 1);
            spawnBeam(ev.from, ev.to, hex);
            spawnBurst(ev.to[0], ev.to[1], hex, `+${ev.points}`);
            emerged.add(`${ev.to[0]},${ev.to[1]}`);
          } else if (ev.type === 'chain_fusion') {
            const hex = COLORS[ev.resultColor]?.hex || '#a855f7';
            PrismAudio.chain(ev.chainLevel);
            if (ev.beamFrom) spawnBeam(ev.beamFrom, ev.to, '#38bdf8');
            spawnBeam(ev.from, ev.to, hex);
            spawnBurst(ev.to[0], ev.to[1], hex, `CHAIN ×${ev.chainLevel} +${ev.points}`);
            emerged.add(`${ev.to[0]},${ev.to[1]}`);
          } else if (ev.type === 'core_pulse') {
            PrismAudio.core();
            spawnBurst(ev.core[0], ev.core[1], '#38bdf8', `CORE +${ev.points}`, true);
            ev.waveTargets.forEach((t) => spawnBeam(ev.core, t, '#38bdf8'));
          } else if (ev.type === 'unlock') {
            PrismAudio.unlock();
            const hex = COLORS[ev.color]?.hex || '#e2e8f0';
            spawnBurst(ev.cell[0], ev.cell[1], hex, `UNLOCK +${ev.points}`);
            emerged.add(`${ev.cell[0]},${ev.cell[1]}`);
          } else if (ev.type === 'bomb') {
            PrismAudio.bomb();
            const hex = COLORS[ev.targetColor]?.hex || '#38bdf8';
            spawnBurst(ev.origin[0], ev.origin[1], hex, `PURGE +${ev.points}`, true);
            ev.clearedCells.forEach(([cr, cc]) => {
              spawnBeam(ev.origin, [cr, cc], hex);
              if (idx === 0) spawnBurst(cr, cc, hex, null);
            });
          }
        }, delay);
      });

      const maxStep = events.reduce((m, e) => Math.max(m, e.step || 0), 0);
      const totalDuration = (maxStep + 1) * stepDelay + 140;

      scheduleTimer(() => {
        setEmergedKeys(new Set(emerged));
        setIsAnimating(false);
      }, totalDuration);

      scheduleTimer(() => {
        setEmergedKeys(new Set());
      }, totalDuration + 420);

      return totalDuration;
    },
    [settings.reducedMotion, scheduleTimer, spawnBeam, spawnBurst]
  );

  // ==========================================================
  // Move Execution & Win/Loss Evaluation
  // ==========================================================
  const handleCellClick = useCallback(
    (r, c) => {
      if (isAnimating || gameStatus !== 'playing') return;
      setHintMove(null);
      setCursor({ r, c });

      const clickedTile = board[r][c];

      // If no tile selected yet
      if (!selected) {
        if (!canSelectTile(clickedTile)) {
          if (clickedTile) {
            PrismAudio.invalid();
            setInvalidCell({ r, c });
            scheduleTimer(() => setInvalidCell(null), 340);
          }
          return;
        }
        PrismAudio.select();
        setSelected({ r, c });
        setValidPartners(getValidPartners(board, r, c));
        return;
      }

      // Clicking the same selected tile deselects it
      if (selected.r === r && selected.c === c) {
        PrismAudio.deselect();
        setSelected(null);
        setValidPartners([]);
        return;
      }

      // Check if clicked cell is a valid partner
      const isPartner = validPartners.some((p) => p.r === r && p.c === c);
      if (!isPartner) {
        // If clicked another selectable tile, switch selection smoothly
        if (canSelectTile(clickedTile)) {
          PrismAudio.select();
          setSelected({ r, c });
          setValidPartners(getValidPartners(board, r, c));
          return;
        }
        PrismAudio.invalid();
        setInvalidCell({ r, c });
        scheduleTimer(() => setInvalidCell(null), 340);
        return;
      }

      // Execute valid move!
      const result = executeMove(board, selected.r, selected.c, r, c);
      if (!result.valid) {
        PrismAudio.invalid();
        return;
      }

      setSelected(null);
      setValidPartners([]);
      setIsAnimating(true);

      const mult = mode === 'rush' ? rushMultiplier : 1;
      const gained = Math.round(result.summary.scoreGained * mult);
      const nextScore = score + gained;
      const nextMovesUsed = movesUsed + 1;
      const nextMovesLeft = Number.isFinite(movesLeft) ? movesLeft - 1 : Infinity;

      let nextBoard = result.board;
      if (mode === 'zen' && !hasAnyValidMoves(nextBoard)) {
        nextBoard = replenishZenBoard(nextBoard);
      }

      const nextObjProg = applySummaryToObjectives(
        objectives,
        objProgress,
        result.summary,
        nextScore
      );

      setBoard(nextBoard);
      setScore(nextScore);
      setMovesUsed(nextMovesUsed);
      setMovesLeft(nextMovesLeft);
      setObjProgress(nextObjProg);

      if (mode === 'rush' && result.summary.maxChainDepth >= 1) {
        setRushMultiplier((m) => Math.min(5, m + 1));
      }

      const animDuration = playEventsSequence(result.events);

      // Update lifetime stats
      const updatedStats = updatePrismStats({
        fusions: 1,
        maxChainDepth: result.summary.maxChainDepth,
        crystalsUnlocked: result.summary.unlockedCrystals,
        coresActivated: result.summary.activatedCores,
        bombsUsed: result.summary.bombsUsed,
      });
      setStats(updatedStats);

      // Evaluate Win / Loss after animation finishes
      scheduleTimer(() => {
        if (mode === 'zen') return;

        const won = areAllObjectivesComplete(objectives, nextObjProg);
        if (won) {
          if (mode === 'rush') {
            // Advance to next Time Rush wave seamlessly!
            PrismAudio.victory();
            const nextWave = rushWave + 1;
            const waveData = generateTimeRushStage(nextWave, Date.now());
            setRushWave(nextWave);
            setRushTimeLeft((t) => t + waveData.timeBonusSeconds);
            setRushMultiplier((m) => Math.min(5, m + 1));
            setBoard(waveData.board);
            setObjectives(waveData.objectives);
            setObjProgress({});
            setLevelTitle(`Time Rush · Wave ${nextWave}`);
            return;
          }

          setGameStatus('won');
          PrismAudio.victory();

          if (mode === 'classic') {
            const nextProg = saveClassicLevelResult(
              classicLevelId,
              nextScore,
              nextMovesUsed,
              totalMoves
            );
            setProgress(nextProg);
            const finalStats = updatePrismStats(
              { gamesWon: 1 },
              { completedLevelsCount: Object.keys(nextProg.completedLevels).length }
            );
            setStats(finalStats);
          } else if (mode === 'daily') {
            const utcDate = getUtcDateString();
            const nextDaily = saveDailyPrismResult(utcDate, nextScore, nextMovesUsed);
            setDailyState(nextDaily);
            const finalStats = updatePrismStats(
              { gamesWon: 1 },
              { dailyCompleted: true, dailyStreak: nextDaily.currentStreak }
            );
            setStats(finalStats);
          }
          return;
        }

        // Check failure (out of moves or no valid moves remaining)
        if (nextMovesLeft <= 0 || !hasAnyValidMoves(nextBoard)) {
          setGameStatus('lost');
          PrismAudio.fail();
        }
      }, animDuration + 60);
    },
    [
      isAnimating,
      gameStatus,
      board,
      selected,
      validPartners,
      mode,
      rushMultiplier,
      score,
      movesUsed,
      movesLeft,
      objectives,
      objProgress,
      classicLevelId,
      totalMoves,
      rushWave,
      playEventsSequence,
      scheduleTimer,
    ]
  );

  // ==========================================================
  // Controls: Hint, Restart, Fullscreen, Keyboard
  // ==========================================================
  const handleHint = useCallback(() => {
    if (isAnimating || gameStatus !== 'playing') return;
    const move = getHintMove(board, objectives);
    if (move) {
      setHintMove(move);
      PrismAudio.select();
    } else {
      PrismAudio.invalid();
    }
  }, [board, objectives, isAnimating, gameStatus]);

  const handleRestart = useCallback(() => {
    if (mode === 'classic') startClassicLevel(classicLevelId);
    else if (mode === 'daily') startDailyMode();
    else if (mode === 'zen') startZenMode();
    else if (mode === 'rush') startTimeRushMode();
  }, [mode, classicLevelId, startClassicLevel, startDailyMode, startZenMode, startTimeRushMode]);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (typeof document !== 'undefined') {
        const docEl = document.documentElement;
        const reqFs =
          docEl.requestFullscreen ||
          docEl.webkitRequestFullscreen ||
          docEl.mozRequestFullScreen ||
          docEl.msRequestFullscreen;
        const exitFs =
          document.exitFullscreen ||
          document.webkitExitFullscreen ||
          document.mozCancelFullScreen ||
          document.msExitFullscreen;
        if (next && reqFs) {
          Promise.resolve(reqFs.call(docEl)).catch(() => {});
        } else if (!next && (document.fullscreenElement || document.webkitFullscreenElement) && exitFs) {
          Promise.resolve(exitFs.call(document)).catch(() => {});
        }
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      const isFsActive = Boolean(
        document.fullscreenElement ||
          document.webkitFullscreenElement ||
          document.mozFullScreenElement ||
          document.msFullscreenElement
      );
      if (!isFsActive) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  const toggleSound = useCallback(() => {
    const next = savePrismSettings({ ...settings, soundEnabled: !settings.soundEnabled });
    setSettings(next);
  }, [settings]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (activeModal) {
        if (e.key === 'Escape') setActiveModal(null);
        return;
      }
      const key = e.key.toLowerCase();
      if (key === 'f') {
        e.preventDefault();
        toggleFullscreen();
      } else if (key === 'r') {
        e.preventDefault();
        handleRestart();
      } else if (key === 'h') {
        e.preventDefault();
        handleHint();
      } else if (key === 'm') {
        e.preventDefault();
        toggleSound();
      } else if (key === 'escape' && isFullscreen) {
        setIsFullscreen(false);
      } else if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key)) {
        e.preventDefault();
        setCursor((prev) => {
          const cur = prev || { r: 3, c: 3 };
          if (key === 'arrowup' || key === 'w') return { r: Math.max(0, cur.r - 1), c: cur.c };
          if (key === 'arrowdown' || key === 's') return { r: Math.min(BOARD_SIZE - 1, cur.r + 1), c: cur.c };
          if (key === 'arrowleft' || key === 'a') return { r: cur.r, c: Math.max(0, cur.c - 1) };
          return { r: cur.r, c: Math.min(BOARD_SIZE - 1, cur.c + 1) };
        });
      } else if (key === 'enter' || key === ' ') {
        if (cursor) {
          e.preventDefault();
          handleCellClick(cursor.r, cursor.c);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, cursor, isFullscreen, toggleFullscreen, handleRestart, handleHint, toggleSound, handleCellClick]);

  // ==========================================================
  // Render Helpers
  // ==========================================================
  const shellClasses = [
    'prism-shell',
    settings.reducedMotion ? 'prism-reduced-motion' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const renderBoardWithOverlay = () => (
    <div className="relative w-full flex flex-col items-center">
      <PrismBoard
        board={board}
        selected={selected}
        validPartners={validPartners}
        hintMove={hintMove}
        cursor={cursor}
        invalidCell={invalidCell}
        emergedKeys={emergedKeys}
        fxItems={fxItems}
        beams={beams}
        isLockedInput={isAnimating || gameStatus !== 'playing'}
        onCellClick={handleCellClick}
      />
    </div>
  );

  const renderResultPopupPortal = () => {
    if (!mounted || gameStatus === 'playing' || typeof document === 'undefined') return null;

    const efficiency = totalMoves > 0 && Number.isFinite(totalMoves) ? (totalMoves - movesUsed) / totalMoves : 0;
    const stars = gameStatus === 'won' ? (efficiency >= 0.35 ? 3 : efficiency >= 0.15 ? 2 : 1) : 0;

    return createPortal(
      <div className="prism-modal-backdrop" role="dialog" aria-modal="true" aria-label="Level Result">
        <div className="prism-result-card">
          <div className="text-4xl mb-2">{gameStatus === 'won' ? '🌟' : '💫'}</div>
          {gameStatus === 'won' && mode === 'classic' && (
            <div className="text-xl tracking-widest text-amber-400 mb-2">
              {'★'.repeat(stars)}
              <span className="text-slate-600">{'★'.repeat(3 - stars)}</span>
            </div>
          )}
          <h3 className="text-2xl font-black text-white mb-1.5">
            {gameStatus === 'won'
              ? 'Level Complete!'
              : mode === 'rush'
              ? 'Time Expired!'
              : 'Out of Moves'}
          </h3>
          <p className="text-xs text-slate-300 mb-5 leading-relaxed">
            {gameStatus === 'won'
              ? `Spectrum harmonized with ${score} points in ${movesUsed} moves.`
              : mode === 'rush'
              ? `You reached Wave ${rushWave} with ${score} points!`
              : 'No valid moves or turns left. Every attempt sharpens your strategy!'}
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={handleRestart}
              className="px-4 py-2.5 rounded-xl font-bold text-xs bg-[#172544] text-white border border-[#2a4070] hover:bg-[#1f3159] transition-colors"
            >
              ↻ Replay
            </button>
            {gameStatus === 'won' && mode === 'classic' && classicLevelId < 20 && (
              <button
                type="button"
                onClick={() => startClassicLevel(classicLevelId + 1)}
                className="px-5 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg hover:brightness-110 transition-all"
              >
                Next Level →
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                clearScheduledTimers();
                setGameStatus('playing');
                setScreen('intro');
              }}
              className="px-4 py-2.5 rounded-xl font-bold text-xs bg-[#111c36] text-slate-300 border border-[#24355a] hover:text-white transition-colors"
            >
              Menu
            </button>
          </div>
        </div>
      </div>,
      document.body
    );
  };

  const renderFullscreenOverlay = () => {
    if (!mounted || !isFullscreen || typeof document === 'undefined') return null;

    return createPortal(
      <div
        className={`prism-fullscreen-overlay ${settings.reducedMotion ? 'prism-reduced-motion' : ''}`}
        role="dialog"
        aria-label="Fullscreen Prism mode"
      >
        {/* Essential-Only Fullscreen Top Bar */}
        <div className="fs-top-bar">
          <div className="fs-brand">
            {screen === 'game' && (
              <button
                type="button"
                className="fs-btn"
                onClick={() => {
                  clearScheduledTimers();
                  setScreen('intro');
                }}
                title="Back to Menu"
              >
                ← Menu
              </button>
            )}
            <span className="prism-brand-dot" />
            <span className="prism-brand-title">PRISM</span>
            {screen === 'game' && (
              <span className="fs-mode-tag">
                {mode === 'classic' ? `LVL ${classicLevelId}` : mode.toUpperCase()}
              </span>
            )}
          </div>

          {screen === 'game' && (
            <div className="fs-hud-row">
              <div className="fs-metric">
                <span className="fs-lbl">SCORE</span>
                <span className="fs-val text-sky-400">{displayScore}</span>
              </div>
              <div className="fs-metric">
                <span className="fs-lbl">{mode === 'rush' ? 'TIME' : 'MOVES'}</span>
                <span className="fs-val">
                  {mode === 'rush'
                    ? `${rushTimeLeft}s`
                    : Number.isFinite(movesLeft)
                    ? movesLeft
                    : '∞'}
                </span>
              </div>
            </div>
          )}

          <div className="fs-actions">
            {screen === 'game' && (
              <>
                <button type="button" className="fs-btn" onClick={handleHint} title="Hint (H)">
                  💡 Hint
                </button>
                <button type="button" className="fs-btn" onClick={handleRestart} title="Restart (R)">
                  ↻
                </button>
              </>
            )}
            {screen === 'intro' && (
              <>
                <button type="button" className="fs-btn" onClick={() => setActiveModal('guide')}>
                  Recipes
                </button>
                <button type="button" className="fs-btn" onClick={() => setActiveModal('stats')}>
                  Stats
                </button>
              </>
            )}
            <button
              type="button"
              className="fs-btn"
              onClick={toggleSound}
              title="Toggle Sound (M)"
              aria-label={settings.soundEnabled ? 'Mute sound' : 'Unmute sound'}
            >
              {settings.soundEnabled ? '🔊' : '🔇'}
            </button>
            <button
              type="button"
              className="fs-exit-btn"
              onClick={toggleFullscreen}
              title="Exit Fullscreen (Esc / F)"
            >
              ✕ Exit
            </button>
          </div>
        </div>

        {/* Mobile Fullscreen Top Ad Slot (between topbar and board) */}
        <MobileTopAdSlot gameId="prism" />

        {screen === 'intro' ? (
          <div className="fs-board-stage overflow-y-auto">
            <div className="prism-intro">
              <div className="prism-intro-badge">
                <span>7×7 Chromatic Strategy</span>
              </div>
              <h2 className="prism-intro-title">
                PRISM{' '}
                <span
                  style={{
                    background: 'linear-gradient(135deg, #f43f5e, #facc15, #38bdf8, #a855f7)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  COLOR FUSION
                </span>
              </h2>
              <div className="prism-intro-grid">
                <button
                  type="button"
                  className="prism-intro-card primary"
                  onClick={() => startClassicLevel(progress.unlockedLevel || 1)}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-base font-black text-white">🎯 Classic Campaign</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-sky-300 border border-blue-400/30">
                      Lvl {progress.unlockedLevel || 1}/20
                    </span>
                  </div>
                  <span className="text-xs text-slate-300">
                    4 Chapters · 20 handcrafted levels with special tiles & move limits.
                  </span>
                </button>

                <button type="button" className="prism-intro-card" onClick={startDailyMode}>
                  <div className="flex items-center justify-between w-full">
                    <span className="text-base font-black text-white">📅 Daily Prism</span>
                    {dailyState.currentStreak > 0 && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                        🔥 {dailyState.currentStreak}d
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-300">
                    One deterministic, solver-validated puzzle every UTC day.
                  </span>
                </button>

                <button type="button" className="prism-intro-card" onClick={startZenMode}>
                  <span className="text-base font-black text-white">🌊 Zen Mode</span>
                  <span className="text-xs text-slate-300">
                    Unlimited moves, zero timers, and gentle tile replenishment.
                  </span>
                </button>

                <button type="button" className="prism-intro-card" onClick={startTimeRushMode}>
                  <div className="flex items-center justify-between w-full">
                    <span className="text-base font-black text-white">⏱️ Time Rush</span>
                    {stats.timeRushBestScore > 0 && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30">
                        Best {stats.timeRushBestScore}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-300">
                    90-second timed waves with escalating score multipliers.
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Centered Board + Side-by-Side Level Title & Objectives with Desktop Dual Side Rails */
          <FullscreenAdStage gameId="prism">
          <div className="fs-board-stage">
            <div className="fs-info-row">
              <div className="fs-level-badge">
                <span className="fs-level-name">{levelTitle}</span>
              </div>
              {objectives.length > 0 && (
                <div className="fs-obj-strip">
                  {objectives.map((obj) => {
                    const curr = Math.min(obj.target, objProgress[obj.id] || 0);
                    const done = curr >= obj.target;
                    const colorHex = obj.color ? COLORS[obj.color]?.hex : '#38bdf8';
                    return (
                      <div key={obj.id} className={`fs-obj-pill ${done ? 'done' : ''}`}>
                        {obj.color && (
                          <span
                            className="w-2.5 h-2.5 rounded-full inline-block flex-shrink-0"
                            style={{ background: colorHex }}
                          />
                        )}
                        <span>{obj.label}:</span>
                        <span>
                          {curr}/{obj.target}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {renderBoardWithOverlay()}

            {/* Compact Recipe Legend Bar below board in Fullscreen (Mobile & Desktop) */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-[0.7rem] sm:text-xs text-slate-200">
              <span className="px-2.5 py-1 rounded-full bg-[#111c36] border border-[#24355a]">
                🔴 + 🟡 = 🟠 Orange
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#111c36] border border-[#24355a]">
                🟡 + 🔵 = 🟢 Green
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#111c36] border border-[#24355a]">
                🔵 + 🔴 = 🟣 Violet
              </span>
            </div>
          </div>
          </FullscreenAdStage>
        )}
      </div>,
      document.body
    );
  };

  const renderModalsPortal = () => {
    if (!mounted || !activeModal || typeof document === 'undefined') return null;

    return createPortal(
      <div
        className="prism-modal-backdrop"
        onClick={() => setActiveModal(null)}
      >
        <div
          className="prism-modal-card"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#1e2d4d]">
            <div className="flex flex-wrap gap-1.5" role="tablist">
              {[
                { id: 'levels', label: 'Levels' },
                { id: 'guide', label: 'Recipes' },
                { id: 'stats', label: 'Stats' },
                { id: 'settings', label: 'Settings' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeModal === tab.id}
                  onClick={() => setActiveModal(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    activeModal === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-[#131e38] text-slate-300 hover:bg-[#1b294a]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-8 h-8 rounded-lg bg-[#172544] text-white font-bold hover:bg-[#1f3159] flex-shrink-0"
              aria-label="Close modal"
            >
              ✕
            </button>
          </div>

          {activeModal === 'levels' && (
            <div className="flex flex-col gap-4">
              {CHAPTERS.map((ch) => (
                <div key={ch.id}>
                  <div className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: ch.accent }}>
                    Chapter {ch.id}: {ch.name}
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {ch.levels.map((lvlId) => {
                      const done = progress.completedLevels[lvlId];
                      const unlocked = lvlId <= progress.unlockedLevel;
                      return (
                        <button
                          key={lvlId}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => {
                            startClassicLevel(lvlId);
                            setActiveModal(null);
                          }}
                          className={`p-2.5 rounded-xl border text-center transition-all ${
                            lvlId === classicLevelId && screen === 'game'
                              ? 'border-sky-400 bg-sky-500/20 text-white'
                              : done
                              ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200'
                              : unlocked
                              ? 'border-[#24355a] bg-[#131e38] text-white hover:bg-[#1b294a]'
                              : 'border-[#18233d] bg-[#0a1122] text-slate-600 cursor-not-allowed'
                          }`}
                        >
                          <div className="text-sm font-black">{lvlId}</div>
                          <div className="text-[0.6rem] mt-0.5">
                            {done ? '★'.repeat(done.stars || 1) : unlocked ? 'Play' : '🔒'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeModal === 'guide' && (
            <div className="flex flex-col gap-4 text-xs text-slate-200">
              <div>
                <h4 className="font-bold text-white mb-2">Fusion Recipes</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {FUSION_RECIPES.map((r) => (
                    <div
                      key={`${r.a}+${r.b}`}
                      className="p-2.5 rounded-xl bg-[#131e38] border border-[#24355a] flex items-center justify-between"
                    >
                      <span>
                        {COLORS[r.a].name} + {COLORS[r.b].name}
                      </span>
                      <span className="font-bold" style={{ color: COLORS[r.result].hex }}>
                        → {COLORS[r.result].name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-bold text-white mb-2">Special Tiles</h4>
                <ul className="flex flex-col gap-2">
                  <li className="p-2.5 rounded-xl bg-[#131e38] border border-[#24355a]">
                    <strong className="text-white">✦ Prism Wildcard:</strong> Fuses with any adjacent coloured tile, elevating it to its next spectrum hue.
                  </li>
                  <li className="p-2.5 rounded-xl bg-[#131e38] border border-[#24355a]">
                    <strong className="text-white">💣 Colour Bomb:</strong> Select it, then tap any coloured tile on the board to clear all tiles of that colour.
                  </li>
                  <li className="p-2.5 rounded-xl bg-[#131e38] border border-[#24355a]">
                    <strong className="text-white">🔒 Locked Crystal:</strong> Unlocks when a fusion or energy wave occurs orthogonally adjacent to it.
                  </li>
                  <li className="p-2.5 rounded-xl bg-[#131e38] border border-[#24355a]">
                    <strong className="text-white">⚡ Energy Core:</strong> Discharges a radial wave when activated by a nearby fusion, triggering chain reactions.
                  </li>
                  <li className="p-2.5 rounded-xl bg-[#131e38] border border-[#24355a]">
                    <strong className="text-white">◈ Split Prism:</strong> Produces different colours depending on its fusion partner (Red→Violet, Yellow→Orange, Blue→Green).
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeModal === 'stats' && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#131e38] border border-[#24355a]">
                  <div className="text-slate-400">Total Fusions</div>
                  <div className="text-lg font-black text-white">{stats.totalFusions}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#131e38] border border-[#24355a]">
                  <div className="text-slate-400">Max Chain Depth</div>
                  <div className="text-lg font-black text-sky-300">×{stats.maxChainDepth}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#131e38] border border-[#24355a]">
                  <div className="text-slate-400">Daily Streak</div>
                  <div className="text-lg font-black text-amber-300">
                    {dailyState.currentStreak} (Best {dailyState.bestStreak})
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#131e38] border border-[#24355a]">
                  <div className="text-slate-400">Crystals Unlocked</div>
                  <div className="text-lg font-black text-white">{stats.crystalsUnlocked}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#131e38] border border-[#24355a]">
                  <div className="text-slate-400">Time Rush Best</div>
                  <div className="text-lg font-black text-purple-300">{stats.timeRushBestScore}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#131e38] border border-[#24355a]">
                  <div className="text-slate-400">Levels Cleared</div>
                  <div className="text-lg font-black text-emerald-300">
                    {Object.keys(progress.completedLevels).length} / 20
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Achievements ({stats.achievements.length}/{ACHIEVEMENT_DEFS.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ACHIEVEMENT_DEFS.map((a) => {
                    const unlocked = stats.achievements.includes(a.id);
                    return (
                      <div
                        key={a.id}
                        className={`p-2.5 rounded-xl border text-xs flex items-center gap-2.5 ${
                          unlocked
                            ? 'bg-emerald-950/60 border-emerald-500/40 text-white'
                            : 'bg-[#0a1122] border-[#18233d] text-slate-500'
                        }`}
                      >
                        <span className="text-lg">{unlocked ? a.icon : '🔒'}</span>
                        <div>
                          <div className="font-bold">{a.name}</div>
                          <div className="text-[0.68rem] opacity-80">{a.desc}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeModal === 'settings' && (
            <div className="flex flex-col gap-3 text-sm text-slate-200">
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#131e38] border border-[#24355a] cursor-pointer">
                <span>Sound Effects</span>
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) =>
                    setSettings(savePrismSettings({ ...settings, soundEnabled: e.target.checked }))
                  }
                />
              </label>
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#131e38] border border-[#24355a] cursor-pointer">
                <span>Reduced Motion</span>
                <input
                  type="checkbox"
                  checked={settings.reducedMotion}
                  onChange={(e) =>
                    setSettings(savePrismSettings({ ...settings, reducedMotion: e.target.checked }))
                  }
                />
              </label>
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#131e38] border border-[#24355a] cursor-pointer">
                <span>Show Inline Tutorials</span>
                <input
                  type="checkbox"
                  checked={settings.showTutorials}
                  onChange={(e) =>
                    setSettings(savePrismSettings({ ...settings, showTutorials: e.target.checked }))
                  }
                />
              </label>
            </div>
          )}
        </div>
      </div>,
      document.body
    );
  };

  return (
    <div ref={shellRef} className={shellClasses}>
      {renderFullscreenOverlay()}
      {renderResultPopupPortal()}
      {renderModalsPortal()}

      {/* Nexus-Style Top Navigation Bar */}
      <div className="prism-top-bar">
        <div className="flex items-center gap-2.5">
          {screen === 'game' && (
            <button
              type="button"
              onClick={() => {
                clearScheduledTimers();
                setScreen('intro');
              }}
              className="prism-mode-btn"
              title="Back to Main Menu"
            >
              ← Menu
            </button>
          )}
          <div className="prism-brand">
            <span className="prism-brand-dot" />
            <span className="prism-brand-title">PRISM</span>
            <span className="prism-brand-sub">COLOR FUSION</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveModal('levels')}
            className="prism-mode-btn"
            title="Select Level"
          >
            Levels ({Object.keys(progress.completedLevels).length}/20)
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('guide')}
            className="prism-mode-btn"
            title="Fusion Recipes & Special Tiles"
          >
            Recipes
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('stats')}
            className="prism-mode-btn"
            title="Statistics & Achievements"
          >
            Stats
          </button>
          <button
            type="button"
            onClick={toggleSound}
            className="prism-mode-btn"
            title="Toggle Sound (M)"
            aria-label={settings.soundEnabled ? 'Mute sound' : 'Unmute sound'}
          >
            {settings.soundEnabled ? '🔊' : '🔇'}
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('settings')}
            className="prism-mode-btn"
            title="Settings"
            aria-label="Open Settings"
          >
            ⚙️
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className={isFullscreen ? 'fs-exit-btn' : 'prism-mode-btn'}
            title={isFullscreen ? 'Exit Fullscreen (Esc / F)' : 'Enter Fullscreen (F)'}
          >
            {isFullscreen ? '✕ Exit' : '⛶ Fullscreen'}
          </button>
        </div>
      </div>

      {/* GRAVITY-SHIFT STYLE START / INTRO SCREEN */}
      {screen === 'intro' ? (
        <div className="prism-intro">
          <div className="prism-intro-badge">
            <span>7×7 Chromatic Strategy</span>
          </div>
          <h2 className="prism-intro-title">
            PRISM{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #f43f5e, #facc15, #38bdf8, #a855f7)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              COLOR FUSION
            </span>
          </h2>
          <p className="prism-intro-sub">
            Select a game mode below to begin. Combine primary colours into luminous prismatic hues and trigger
            deterministic Energy Core chain reactions.
          </p>

          <div className="prism-intro-grid">
            <button
              type="button"
              className="prism-intro-card primary"
              onClick={() => startClassicLevel(progress.unlockedLevel || 1)}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-base font-black text-white">🎯 Classic Campaign</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-sky-300 border border-blue-400/30">
                  Lvl {progress.unlockedLevel || 1}/20
                </span>
              </div>
              <span className="text-xs text-slate-300">
                4 Chapters · 20 handcrafted levels with progressive special tiles & move limits.
              </span>
            </button>

            <button
              type="button"
              className="prism-intro-card"
              onClick={startDailyMode}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-base font-black text-white">📅 Daily Prism</span>
                {dailyState.currentStreak > 0 && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
                    🔥 {dailyState.currentStreak}d
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-300">
                One deterministic, solver-validated puzzle every UTC day. Works 100% offline.
              </span>
            </button>

            <button
              type="button"
              className="prism-intro-card"
              onClick={startZenMode}
            >
              <span className="text-base font-black text-white">🌊 Zen Mode</span>
              <span className="text-xs text-slate-300">
                Unlimited moves, zero timers, and gentle tile replenishment for pure experimentation.
              </span>
            </button>

            <button
              type="button"
              className="prism-intro-card"
              onClick={startTimeRushMode}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-base font-black text-white">⏱️ Time Rush</span>
                {stats.timeRushBestScore > 0 && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30">
                    Best {stats.timeRushBestScore}
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-300">
                90-second timed fusion waves with escalating score multipliers and +15s wave bonuses.
              </span>
            </button>
          </div>

          <div className="prism-ad-slot" aria-hidden="true" />
        </div>
      ) : (
        <>
      {/* Mobile Reserved Ad Space Between Top Bar & Board */}
      <MobileTopAdSlot gameId="prism" />

      {/* Main Arena Grid: Sidebar HUD + 7x7 Board */}
      <div className="prism-workspace">
        {/* HUD Column */}
        <div className="prism-sidebar">
          <div className="prism-hud-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                {levelTitle}
              </span>
              {mode === 'daily' && dailyState.currentStreak > 0 && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  🔥 {dailyState.currentStreak}d Streak
                </span>
              )}
              {mode === 'rush' && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  ×{rushMultiplier} Mult
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 mt-2">
              <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
                <div className="text-[0.65rem] uppercase tracking-wider text-slate-400 font-semibold">
                  Score
                </div>
                <div className="text-xl font-black text-white tabular-nums">{displayScore}</div>
              </div>

              {mode === 'rush' ? (
                <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
                  <div className="text-[0.65rem] uppercase tracking-wider text-slate-400 font-semibold">
                    Time Left
                  </div>
                  <div
                    className={`text-xl font-black tabular-nums ${
                      rushTimeLeft <= 15 ? 'text-rose-400 animate-pulse' : 'text-cyan-300'
                    }`}
                  >
                    {rushTimeLeft}s
                  </div>
                </div>
              ) : (
                <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
                  <div className="text-[0.65rem] uppercase tracking-wider text-slate-400 font-semibold">
                    Moves Left
                  </div>
                  <div
                    className={`text-xl font-black tabular-nums ${
                      Number.isFinite(movesLeft) && movesLeft <= 2 ? 'text-rose-400' : 'text-white'
                    }`}
                  >
                    {Number.isFinite(movesLeft) ? movesLeft : '∞'}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Objectives Card */}
          {objectives.length > 0 && (
            <div className="prism-hud-card">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                Objectives
              </div>
              <div className="flex flex-col gap-2">
                {objectives.map((obj) => {
                  const curr = Math.min(obj.target, objProgress[obj.id] || 0);
                  const done = curr >= obj.target;
                  const colorHex = obj.color ? COLORS[obj.color]?.hex : '#38bdf8';
                  const pct = Math.min(100, Math.round((curr / obj.target) * 100));

                  return (
                    <div
                      key={obj.id}
                      className={`rounded-xl p-2.5 border transition-colors ${
                        done
                          ? 'bg-emerald-500/15 border-emerald-500/35'
                          : 'bg-white/[0.03] border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-white flex items-center gap-2">
                          {obj.color && (
                            <span
                              className="w-3 h-3 rounded-full inline-block"
                              style={{ background: colorHex, boxShadow: `0 0 8px ${colorHex}` }}
                            />
                          )}
                          {obj.label}
                        </span>
                        <span className={`font-bold tabular-nums ${done ? 'text-emerald-300' : 'text-slate-300'}`}>
                          {curr} / {obj.target} {done ? '✓' : ''}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            background: done ? '#22c55e' : colorHex,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleHint}
              className="flex-1 py-2.5 px-3 rounded-xl font-bold text-xs bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-colors"
            >
              💡 Hint (H)
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="flex-1 py-2.5 px-3 rounded-xl font-bold text-xs bg-white/5 text-slate-200 border border-white/10 hover:bg-white/10 transition-colors"
            >
              ↻ Restart (R)
            </button>
          </div>
        </div>

        {/* Center 7x7 Board */}
        <div className="prism-board-column">
          {renderBoardWithOverlay()}

          {/* Compact Recipe Legend Bar below board */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-2 text-xs text-slate-200">
            <span className="px-2.5 py-1 rounded-full bg-[#111c36] border border-[#24355a]">
              🔴 + 🟡 = 🟠 Orange
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#111c36] border border-[#24355a]">
              🟡 + 🔵 = 🟢 Green
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#111c36] border border-[#24355a]">
              🔵 + 🔴 = 🟣 Violet
            </span>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
