'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import NexusBoard from './NexusBoard';
import MobileTopAdSlot from '../../../components/ads/MobileTopAdSlot';
import FullscreenAdStage from '../../../components/ads/FullscreenAdStage';
import {
  simulateEnergyFlow,
  generatePuzzle,
  calculateRemainingOptimalMoves,
  DIFFICULTY_PRESETS,
} from './nexusEngine';
import {
  JOURNEY_CHAPTERS,
  JOURNEY_LEVELS,
  ACHIEVEMENTS,
} from './journeyLevels';
import {
  loadSettings,
  saveSettings,
  loadStats,
  saveStats,
  loadProgress,
  saveProgress,
  loadDaily,
  saveDaily,
  loadAchievements,
  saveAchievements,
  clearAllNexusData,
} from './nexusStorage';
import { nexusAudio } from './nexusAudio';
import {
  VictoryModal,
  TutorialModal,
  AchievementsModal,
  StatsModal,
  SettingsModal,
} from './NexusModals';

// Utility for UTC date string "YYYY-MM-DD"
function getUtcDateString() {
  const d = new Date();
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function NexusGame() {
  // =====================================================
  // STATE DEFINITIONS
  // =====================================================
  const [activeMode, setActiveMode] = useState('endless'); // 'daily' | 'endless' | 'journey' | 'move_limit'
  const [difficulty, setDifficulty] = useState('easy');

  // Journey Campaign State
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [currentJourneyLevel, setCurrentJourneyLevel] = useState(JOURNEY_LEVELS[0]);

  // Current Puzzle Data
  const [puzzleData, setPuzzleData] = useState(null);
  const [grid, setGrid] = useState([]);
  const [simResult, setSimResult] = useState(null);
  const [moves, setMoves] = useState(0);
  const [maxMoves, setMaxMoves] = useState(null); // Used for move_limit mode
  const [undoStack, setUndoStack] = useState([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [highlightCell, setHighlightCell] = useState(null);

  // Fullscreen state
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Timer & Game State
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [victoryData, setVictoryData] = useState(null);

  // Daily Mode Countdown
  const [dailyCountdown, setDailyCountdown] = useState('');
  const [dailyCompletedToday, setDailyCompletedToday] = useState(false);

  // Stored Player Data
  const [settings, setSettings] = useState(loadSettings);
  const [stats, setStats] = useState(loadStats);
  const [progress, setProgress] = useState(loadProgress);
  const [dailyData, setDailyData] = useState(loadDaily);
  const [achievements, setAchievements] = useState(loadAchievements);

  // Dialog / Modal Visibility
  const [modalOpen, setModalOpen] = useState(null); // 'tutorial' | 'achievements' | 'stats' | 'settings' | 'victory'

  const timerRef = useRef(null);
  const countdownRef = useRef(null);

  // =====================================================
  // INITIALIZATION & RECOVERY
  // =====================================================
  useEffect(() => {
    setMounted(true);
    setSettings(loadSettings());
    setStats(loadStats());
    setProgress(loadProgress());
    const daily = loadDaily();
    setDailyData(daily);
    setAchievements(loadAchievements());

    const todayStr = getUtcDateString();
    setDailyCompletedToday(Boolean(daily.completedDates?.[todayStr]?.won));
  }, []);

  // Update Daily UTC Countdown every second
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const nextUtc = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() + 1,
        0, 0, 0, 0
      ));
      const diff = Math.max(0, nextUtc - now);

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setDailyCountdown(
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      );
    };

    updateCountdown();
    countdownRef.current = setInterval(updateCountdown, 1000);
    return () => clearInterval(countdownRef.current);
  }, []);

  // =====================================================
  // FULLSCREEN HANDLER & KEYBOARD SHORTCUTS
  // =====================================================
  const toggleFullscreen = useCallback(() => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      const docEl = document.documentElement;
      const reqFs = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;
      if (reqFs) {
        try { reqFs.call(docEl).catch(() => {}); } catch (e) {}
      }
    } else {
      setIsFullscreen(false);
      const exitFs = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
      if (exitFs && (document.fullscreenElement || document.webkitFullscreenElement)) {
        try { exitFs.call(document).catch(() => {}); } catch (e) {}
      }
    }
  }, [isFullscreen]);

  // Sync native fullscreen exit
  useEffect(() => {
    const handleFsChange = () => {
      const isFsActive = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement;
      if (!isFsActive && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
    };
  }, [isFullscreen]);

  // Body scroll lock on fullscreen
  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  // Global F keyboard shortcut for fullscreen
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'Escape' && isFullscreen) {
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleFullscreen, isFullscreen]);

  // =====================================================
  // PUZZLE INITIALIZER
  // =====================================================
  const startNewPuzzle = useCallback((mode = activeMode, diff = difficulty, journeyLvl = currentJourneyLevel) => {
    let seed = '';
    let targetDiff = diff;

    if (mode === 'daily') {
      const todayStr = getUtcDateString();
      seed = `daily-${todayStr}-nexus`;
      const dayOfWeek = new Date().getUTCDay();
      const diffCycle = ['easy', 'easy', 'medium', 'medium', 'hard', 'hard', 'expert'];
      targetDiff = diffCycle[dayOfWeek] || 'medium';
    } else if (mode === 'journey') {
      seed = journeyLvl.seed;
      targetDiff = journeyLvl.difficulty;
    } else {
      seed = `nexus-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
      targetDiff = diff;
    }

    const puzzle = generatePuzzle(seed, targetDiff);
    setPuzzleData(puzzle);

    const clonedGrid = puzzle.initialGrid.map((row) =>
      row.map((cell) => ({ ...cell }))
    );
    setGrid(clonedGrid);

    const sim = simulateEnergyFlow(clonedGrid);
    setSimResult(sim);

    setMoves(0);
    setUndoStack([]);
    setHintsUsed(0);
    setTimerSeconds(0);
    setIsPaused(false);
    setIsCompleted(false);
    setVictoryData(null);
    setHighlightCell(null);

    if (mode === 'move_limit') {
      const extraAllowance = targetDiff === 'beginner' ? 5 : targetDiff === 'easy' ? 7 : targetDiff === 'medium' ? 10 : 14;
      setMaxMoves(puzzle.optimalMoves + extraAllowance);
    } else {
      setMaxMoves(null);
    }
  }, [activeMode, difficulty, currentJourneyLevel]);

  // Load new puzzle on mode or difficulty change
  useEffect(() => {
    startNewPuzzle(activeMode, difficulty, currentJourneyLevel);
  }, [activeMode, difficulty, currentJourneyLevel, startNewPuzzle]);

  // Game Timer Interval
  useEffect(() => {
    if (isPaused || isCompleted || !puzzleData) return;

    timerRef.current = setInterval(() => {
      setTimerSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [isPaused, isCompleted, puzzleData]);

  // =====================================================
  // ROTATION & INTERACTION HANDLER
  // =====================================================
  const handleRotateNode = useCallback((row, col, direction = 1) => {
    if (isCompleted || isPaused) return;

    if (maxMoves !== null && moves >= maxMoves) {
      nexusAudio.playError(settings.soundEnabled);
      return;
    }

    setGrid((prevGrid) => {
      const node = prevGrid[row][col];
      if (!node.rotatable) return prevGrid;

      setUndoStack((prev) => [
        ...prev.slice(-30),
        prevGrid.map((r) => r.map((c) => ({ ...c }))),
      ]);

      const deltaRot = direction === -1 ? 3 : 1;
      const newRotation = (node.rotation + deltaRot) % 4;

      const newGrid = prevGrid.map((r, rIdx) =>
        r.map((cell, cIdx) => {
          if (rIdx === row && cIdx === col) {
            return { ...cell, rotation: newRotation };
          }
          return cell;
        })
      );

      nexusAudio.playRotate(settings.soundEnabled);
      nexusAudio.haptic(15, settings.hapticsEnabled);

      const nextSim = simulateEnergyFlow(newGrid);
      setSimResult(nextSim);

      if (nextSim.poweredCoreCount > (simResult?.poweredCoreCount || 0)) {
        nexusAudio.playCoreActivated(settings.soundEnabled);
      }

      setMoves((m) => m + 1);

      if (nextSim.isWon && !isCompleted) {
        handleVictory(newGrid, moves + 1);
      }

      return newGrid;
    });
  }, [isCompleted, isPaused, maxMoves, moves, settings, simResult]);

  // =====================================================
  // UNDO & HINT CONTROLS
  // =====================================================
  const handleUndo = useCallback(() => {
    if (undoStack.length === 0 || isCompleted || isPaused) return;

    const previousGrid = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setGrid(previousGrid);

    const prevSim = simulateEnergyFlow(previousGrid);
    setSimResult(prevSim);

    nexusAudio.playRotate(settings.soundEnabled);
    setMoves((m) => Math.max(0, m - 1));
  }, [undoStack, isCompleted, isPaused, settings]);

  const handleRestart = useCallback(() => {
    if (!puzzleData) return;
    const resetGrid = puzzleData.initialGrid.map((r) => r.map((c) => ({ ...c })));
    setGrid(resetGrid);
    setSimResult(simulateEnergyFlow(resetGrid));
    setMoves(0);
    setHintsUsed(0);
    setTimerSeconds(0);
    setIsPaused(false);
    setIsCompleted(false);
    setVictoryData(null);
    setUndoStack([]);
    setHighlightCell(null);
    nexusAudio.playRotate(settings.soundEnabled);
  }, [puzzleData, settings]);

  const handleHint = useCallback(() => {
    if (isCompleted || isPaused || !puzzleData) return;

    const rows = grid.length;
    const cols = grid[0].length;
    let target = null;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cur = grid[r][c];
        const sol = puzzleData.solutionGrid[r][c];
        if (cur.rotatable && cur.rotation !== sol.rotation) {
          target = { r, c, solRot: sol.rotation };
          break;
        }
      }
      if (target) break;
    }

    if (!target) return;

    setHintsUsed((h) => h + 1);
    setHighlightCell({ r: target.r, c: target.c });
    nexusAudio.playHint(settings.soundEnabled);

    setTimeout(() => {
      handleRotateNode(target.r, target.c, 1);
    }, 250);

    setTimeout(() => {
      setHighlightCell(null);
    }, 1200);
  }, [isCompleted, isPaused, puzzleData, grid, settings, handleRotateNode]);

  // =====================================================
  // VICTORY HANDLING & PROGRESSION
  // =====================================================
  const handleVictory = useCallback((winningGrid, finalMoves) => {
    setIsCompleted(true);
    nexusAudio.playVictory(settings.soundEnabled);
    nexusAudio.haptic([40, 60, 80], settings.hapticsEnabled);

    const optimalMoves = puzzleData?.optimalMoves || 10;
    const duration = timerSeconds;

    let stars = 1;
    if (finalMoves <= optimalMoves && hintsUsed === 0) {
      stars = 3;
    } else if (finalMoves <= Math.round(optimalMoves * 1.5)) {
      stars = 2;
    }

    const baseScore = 1000 * (difficulty === 'beginner' ? 1 : difficulty === 'easy' ? 1.5 : difficulty === 'medium' ? 2 : 2.5);
    const moveBonus = Math.max(0, (optimalMoves * 2 - finalMoves) * 50);
    const timeBonus = Math.max(0, (300 - duration) * 3);
    const hintPenalty = hintsUsed * 150;
    const finalScore = Math.max(200, Math.round(baseScore + moveBonus + timeBonus - hintPenalty));

    const victoryInfo = {
      stars,
      moves: finalMoves,
      optimalMoves,
      timeSeconds: duration,
      score: finalScore,
      title: activeMode === 'daily' ? 'Daily Network Mastered!' : 'Energy Synchronized!',
    };

    setVictoryData(victoryInfo);
    setModalOpen('victory');

    setStats((prev) => {
      const newStats = {
        ...prev,
        totalPlayed: prev.totalPlayed + 1,
        totalWins: prev.totalWins + 1,
        totalMoves: prev.totalMoves + finalMoves,
        totalTimeSeconds: prev.totalTimeSeconds + duration,
        modesPlayed: {
          ...prev.modesPlayed,
          [activeMode]: (prev.modesPlayed?.[activeMode] || 0) + 1,
        },
        bestTimeByDifficulty: {
          ...prev.bestTimeByDifficulty,
          [difficulty]: prev.bestTimeByDifficulty?.[difficulty] === null
            ? duration
            : Math.min(prev.bestTimeByDifficulty[difficulty], duration),
        },
        bestMovesByDifficulty: {
          ...prev.bestMovesByDifficulty,
          [difficulty]: prev.bestMovesByDifficulty?.[difficulty] === null
            ? finalMoves
            : Math.min(prev.bestMovesByDifficulty[difficulty], finalMoves),
        },
      };

      if (activeMode === 'daily') {
        const todayStr = getUtcDateString();
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        const isConsecutive = prev.lastDailyDate === yesterday;

        newStats.dailyStreak = isConsecutive ? prev.dailyStreak + 1 : 1;
        newStats.longestStreak = Math.max(newStats.longestStreak, newStats.dailyStreak);
        newStats.lastDailyDate = todayStr;
      }

      saveStats(newStats);
      return newStats;
    });

    if (activeMode === 'daily') {
      const todayStr = getUtcDateString();
      setDailyData((prev) => {
        const updated = {
          ...prev,
          completedDates: {
            ...prev.completedDates,
            [todayStr]: { won: true, moves: finalMoves, time: duration, stars },
          },
          history: [...(prev.history || []), { date: todayStr, moves: finalMoves, time: duration }],
        };
        saveDaily(updated);
        return updated;
      });
      setDailyCompletedToday(true);
    }

    if (activeMode === 'journey' && currentJourneyLevel) {
      setProgress((prev) => {
        const levelId = currentJourneyLevel.id;
        const currentStars = prev.levelStars?.[levelId] || 0;
        const nextLevelNum = currentJourneyLevel.levelNumber + 1;
        const nextChapterNum = nextLevelNum > 5 ? currentJourneyLevel.chapterNumber + 1 : currentJourneyLevel.chapterNumber;

        const updated = {
          ...prev,
          unlockedChapter: Math.max(prev.unlockedChapter, Math.min(6, nextChapterNum)),
          unlockedLevel: Math.max(prev.unlockedLevel, nextLevelNum <= 5 ? nextLevelNum : 1),
          levelStars: {
            ...prev.levelStars,
            [levelId]: Math.max(currentStars, stars),
          },
          levelBestMoves: {
            ...prev.levelBestMoves,
            [levelId]: prev.levelBestMoves?.[levelId] ? Math.min(prev.levelBestMoves[levelId], finalMoves) : finalMoves,
          },
        };
        saveProgress(updated);
        return updated;
      });
    }

    checkAchievements(finalMoves, optimalMoves, duration);
  }, [
    puzzleData,
    timerSeconds,
    hintsUsed,
    difficulty,
    activeMode,
    currentJourneyLevel,
    settings,
  ]);

  const checkAchievements = (finalMoves, optimalMoves, duration) => {
    const unlockedNow = [];
    unlockedNow.push('first_spark');

    if (finalMoves <= optimalMoves) unlockedNow.push('pure_efficiency');
    if (duration <= 45) unlockedNow.push('speed_conduit');
    if (hintsUsed === 0 && (difficulty === 'medium' || difficulty === 'hard' || difficulty === 'expert')) {
      unlockedNow.push('pure_logic');
    }
    if (activeMode === 'daily') {
      unlockedNow.push('daily_pioneer');
      if (stats.dailyStreak >= 2) unlockedNow.push('daily_streak_3');
      if (stats.dailyStreak >= 6) unlockedNow.push('daily_streak_7');
    }
    if (activeMode === 'move_limit' && maxMoves && (maxMoves - finalMoves) >= 5) {
      unlockedNow.push('move_limit_master');
    }
    if (stats.totalWins + 1 >= 10) unlockedNow.push('puzzles_10');
    if (stats.totalWins + 1 >= 50) unlockedNow.push('puzzles_50');

    setAchievements((prev) => {
      const currentList = new Set(prev.unlocked || []);
      let changed = false;

      unlockedNow.forEach((id) => {
        if (!currentList.has(id)) {
          currentList.add(id);
          changed = true;
        }
      });

      if (changed) {
        const updated = {
          ...prev,
          unlocked: Array.from(currentList),
        };
        saveAchievements(updated);
        return updated;
      }
      return prev;
    });
  };

  const handleNextFromVictory = () => {
    setModalOpen(null);
    if (activeMode === 'journey') {
      const currentIdx = JOURNEY_LEVELS.findIndex((l) => l.id === currentJourneyLevel.id);
      if (currentIdx !== -1 && currentIdx + 1 < JOURNEY_LEVELS.length) {
        const nextLvl = JOURNEY_LEVELS[currentIdx + 1];
        setCurrentJourneyLevel(nextLvl);
        setSelectedChapter(nextLvl.chapterNumber);
        return;
      }
    }
    startNewPuzzle();
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const remainingMoves = maxMoves !== null ? Math.max(0, maxMoves - moves) : null;
  const isMoveDepleted = remainingMoves !== null && remainingMoves === 0 && !isCompleted;

  // =====================================================
  // RENDER BOARD CONTENT (SHARED BY NORMAL & FULLSCREEN)
  // =====================================================
  const renderBoardContent = () => (
    <div className="nexus-board-wrap">
      {grid && grid.length > 0 && (
        <NexusBoard
          grid={grid}
          simResult={simResult}
          onRotateNode={handleRotateNode}
          onUndo={handleUndo}
          onRestart={handleRestart}
          onHint={handleHint}
          reducedMotion={settings.reducedMotion}
          highlightCell={highlightCell}
        />
      )}

      {isMoveDepleted && (
        <div className="depleted-overlay">
          <div className="depleted-card">
            <h3>⚡ Energy Core Depleted</h3>
            <p>Move allocation reached. Reconfigure network conduits.</p>
            <div className="depleted-actions">
              <button type="button" className="nexus-btn btn-primary" onClick={handleRestart}>
                Restart Puzzle
              </button>
              <button type="button" className="nexus-btn btn-secondary" onClick={handleUndo}>
                Undo Last Move
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // =====================================================
  // FULLSCREEN PORTAL OVERLAY
  // =====================================================
  const renderFullscreenOverlay = () => {
    if (!mounted || !isFullscreen || typeof document === 'undefined') return null;

    return createPortal(
      <div className="nexus-fullscreen-overlay" role="dialog" aria-label="Fullscreen Nexus mode">
        {/* Fullscreen Top Navigation Bar */}
        <div className="fs-top-bar">
          <div className="fs-brand">
            <span className="brand-dot"></span>
            <span className="brand-title">NEXUS</span>
            <span className="fs-mode-tag">{activeMode.replace('_', ' ').toUpperCase()}</span>
          </div>

          <div className="fs-hud-row">
            <div className="fs-metric">
              <span className="fs-lbl">CORES</span>
              <span className="fs-val text-cyan">
                {simResult?.poweredCoreCount || 0} / {simResult?.totalCoreCount || 1}
              </span>
            </div>
            <div className="fs-metric">
              <span className="fs-lbl">{activeMode === 'move_limit' ? 'MOVES LEFT' : 'MOVES'}</span>
              <span className="fs-val text-white">
                {activeMode === 'move_limit' ? remainingMoves : moves}
              </span>
            </div>
            <div className="fs-metric">
              <span className="fs-lbl">TIME</span>
              <span className="fs-val text-purple">{formatTimer(timerSeconds)}</span>
            </div>
          </div>

          <div className="fs-actions">
            <button
              type="button"
              className="fs-btn"
              disabled={undoStack.length === 0 || isCompleted}
              onClick={handleUndo}
              title="Undo (U)"
            >
              Undo
            </button>
            <button type="button" className="fs-btn" onClick={handleRestart} title="Restart (R)">
              Restart
            </button>
            <button type="button" className="fs-btn" onClick={handleHint} title="Hint (H)">
              Hint
            </button>
            <button
              type="button"
              className="fs-btn"
              onClick={() => setSettings((s) => {
                const u = { ...s, soundEnabled: !s.soundEnabled };
                saveSettings(u);
                return u;
              })}
              title="Toggle Sound"
            >
              {settings.soundEnabled ? '🔊' : '🔇'}
            </button>
            <button
              type="button"
              className="fs-exit-btn"
              onClick={toggleFullscreen}
              title="Exit Fullscreen (Esc / F)"
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
              Exit
            </button>
          </div>
        </div>

        {/* Mobile Fullscreen Top Ad Slot (between topbar and board) */}
        <MobileTopAdSlot gameId="nexus" />

        {/* Fullscreen Board Centerpiece with Desktop Dual Side Rails */}
        <FullscreenAdStage gameId="nexus">
        <div className="fs-board-stage">
          {renderBoardContent()}
        </div>
        </FullscreenAdStage>
      </div>,
      document.body
    );
  };

  return (
    <div className="nexus-game-wrapper">
      {/* ===== TOP BAR NAVIGATION & MODES ===== */}
      <div className="nexus-top-bar">
        <div className="nexus-brand">
          <span className="brand-dot"></span>
          <span className="brand-title">NEXUS</span>
          <span className="brand-sub">ENERGY NETWORK</span>
        </div>

        {/* Game Mode Selector */}
        <div className="nexus-mode-tabs" role="tablist" aria-label="Game Modes">
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'daily'}
            className={`nexus-tab-btn ${activeMode === 'daily' ? 'active' : ''}`}
            onClick={() => setActiveMode('daily')}
          >
            <span className="tab-icon">📅</span>
            Daily
            {dailyCompletedToday && <span className="tab-pill">✓</span>}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'endless'}
            className={`nexus-tab-btn ${activeMode === 'endless' ? 'active' : ''}`}
            onClick={() => setActiveMode('endless')}
          >
            <span className="tab-icon">♾️</span>
            Endless
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'journey'}
            className={`nexus-tab-btn ${activeMode === 'journey' ? 'active' : ''}`}
            onClick={() => setActiveMode('journey')}
          >
            <span className="tab-icon">🗺️</span>
            Journey
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'move_limit'}
            className={`nexus-tab-btn ${activeMode === 'move_limit' ? 'active' : ''}`}
            onClick={() => setActiveMode('move_limit')}
          >
            <span className="tab-icon">🎯</span>
            Move Limit
          </button>
        </div>

        {/* Quick Action Utility Buttons */}
        <div className="nexus-quick-actions">
          {/* Fullscreen Button */}
          <button
            type="button"
            className={`nexus-icon-btn fs-toggle-icon ${isFullscreen ? 'active' : ''}`}
            title={isFullscreen ? 'Exit Fullscreen (Esc / F)' : 'Fullscreen Focus (F)'}
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          </button>

          <button
            type="button"
            className="nexus-icon-btn"
            title="How to Play"
            onClick={() => setModalOpen('tutorial')}
            aria-label="Tutorial and rules"
          >
            ❓
          </button>
          <button
            type="button"
            className="nexus-icon-btn"
            title="Achievements"
            onClick={() => setModalOpen('achievements')}
            aria-label="Achievements"
          >
            🏆
          </button>
          <button
            type="button"
            className="nexus-icon-btn"
            title="Statistics"
            onClick={() => setModalOpen('stats')}
            aria-label="Player statistics"
          >
            📊
          </button>
          <button
            type="button"
            className="nexus-icon-btn"
            title="Settings"
            onClick={() => setModalOpen('settings')}
            aria-label="Settings"
          >
            ⚙️
          </button>
        </div>
      </div>

      {/* ===== SUB-HEADER: DIFFICULTY / CHAPTER SELECTOR ===== */}
      <div className="nexus-sub-header">
        {activeMode === 'daily' && (
          <div className="daily-status-strip">
            <div className="daily-badge">
              <span>TODAY'S NETWORK</span>
              <strong>{getUtcDateString()} (UTC)</strong>
            </div>
            <div className="daily-timer-box">
              <span className="daily-lbl">Next Network In:</span>
              <strong className="text-cyan">{dailyCountdown || '--:--:--'}</strong>
            </div>
            <div className="daily-streak-box">
              <span className="daily-lbl">Streak:</span>
              <strong className="text-amber">{stats.dailyStreak || 0} Days 🔥</strong>
            </div>
          </div>
        )}

        {(activeMode === 'endless' || activeMode === 'move_limit') && (
          <div className="difficulty-pills" role="radiogroup" aria-label="Difficulty">
            {Object.values(DIFFICULTY_PRESETS).map((p) => (
              <button
                key={p.id}
                type="button"
                className={`diff-pill ${difficulty === p.id ? 'active' : ''}`}
                style={{ '--diff-color': p.color }}
                onClick={() => setDifficulty(p.id)}
              >
                {p.label} <small>{p.gridSize}×{p.gridSize}</small>
              </button>
            ))}
          </div>
        )}

        {activeMode === 'journey' && (
          <div className="journey-chapter-strip">
            <div className="chapter-selector">
              {JOURNEY_CHAPTERS.map((ch) => {
                const isUnlocked = ch.number <= (progress.unlockedChapter || 1);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    disabled={!isUnlocked}
                    className={`chapter-tab-btn ${selectedChapter === ch.number ? 'active' : ''} ${!isUnlocked ? 'locked' : ''}`}
                    onClick={() => setSelectedChapter(ch.number)}
                  >
                    <span className="ch-num">CH {ch.number}</span>
                    <span className="ch-title">{ch.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="journey-level-pills">
              {JOURNEY_LEVELS.filter((lvl) => lvl.chapterNumber === selectedChapter).map((lvl) => {
                const isSelected = currentJourneyLevel?.id === lvl.id;
                const starsEarned = progress.levelStars?.[lvl.id] || 0;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    className={`level-pill-btn ${isSelected ? 'active' : ''}`}
                    onClick={() => setCurrentJourneyLevel(lvl)}
                  >
                    <span>Lvl {lvl.levelNumber}</span>
                    <span className="stars-mini">
                      {'★'.repeat(starsEarned)}{'☆'.repeat(3 - starsEarned)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ===== PLAY AREA / ARENA ===== */}
      <div className="nexus-arena">
        {/* Top Info HUD: Status, Moves, Timer */}
        <div className="nexus-hud-bar">
          <div className="hud-metric">
            <span className="metric-label">CORES POWERED</span>
            <span className="metric-value text-cyan">
              {simResult?.poweredCoreCount || 0} / {simResult?.totalCoreCount || 1}
            </span>
          </div>

          <div className="hud-metric">
            <span className="metric-label">
              {activeMode === 'move_limit' ? 'MOVES LEFT' : 'MOVES'}
            </span>
            <span className={`metric-value ${activeMode === 'move_limit' && remainingMoves <= 3 ? 'text-red pulse-fast' : 'text-white'}`}>
              {activeMode === 'move_limit' ? remainingMoves : moves}
            </span>
          </div>

          <div className="hud-metric">
            <span className="metric-label">TIME</span>
            <span className="metric-value text-purple">{formatTimer(timerSeconds)}</span>
          </div>
        </div>

        {/* Mobile reserved top ad space between HUD bar and board */}
        <MobileTopAdSlot gameId="nexus" />

        {/* The Circuit Grid Board */}
        {renderBoardContent()}

        {/* In-Game Interactive Controls Bar */}
        <div className="nexus-controls-bar">
          <button
            type="button"
            className="nexus-control-btn"
            disabled={undoStack.length === 0 || isCompleted}
            onClick={handleUndo}
            title="Undo last rotation (U)"
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
            Undo
          </button>

          <button
            type="button"
            className="nexus-control-btn"
            onClick={handleRestart}
            title="Restart current network (R)"
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Restart
          </button>

          <button
            type="button"
            className="nexus-control-btn"
            onClick={handleHint}
            disabled={isCompleted}
            title="Contextual Hint (H)"
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            Hint
          </button>

          {activeMode === 'endless' && (
            <button
              type="button"
              className="nexus-control-btn btn-highlight"
              onClick={() => startNewPuzzle()}
              title="Generate fresh network"
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              New Network
            </button>
          )}

          <button
            type="button"
            className="nexus-control-btn"
            onClick={() => setSettings((s) => {
              const updated = { ...s, soundEnabled: !s.soundEnabled };
              saveSettings(updated);
              return updated;
            })}
            title={settings.soundEnabled ? 'Mute Sound' : 'Enable Sound'}
          >
            {settings.soundEnabled ? '🔊 Sound' : '🔇 Muted'}
          </button>
        </div>

        {currentJourneyLevel?.tip && activeMode === 'journey' && (
          <div className="journey-tip-banner">
            <span className="tip-badge">TIP</span>
            <span className="tip-text">{currentJourneyLevel.tip}</span>
          </div>
        )}
      </div>

      {/* ===== PORTAL FULLSCREEN OVERLAY ===== */}
      {renderFullscreenOverlay()}

      {/* ===== MODAL DIALOGS ===== */}
      <VictoryModal
        isOpen={modalOpen === 'victory'}
        mode={activeMode}
        scoreData={victoryData}
        onNext={activeMode !== 'daily' ? handleNextFromVictory : null}
        onReplay={handleRestart}
        onClose={() => setModalOpen(null)}
      />

      <TutorialModal
        isOpen={modalOpen === 'tutorial'}
        onClose={() => setModalOpen(null)}
      />

      <AchievementsModal
        isOpen={modalOpen === 'achievements'}
        unlockedList={achievements.unlocked}
        onClose={() => setModalOpen(null)}
      />

      <StatsModal
        isOpen={modalOpen === 'stats'}
        stats={stats}
        onClose={() => setModalOpen(null)}
      />

      <SettingsModal
        isOpen={modalOpen === 'settings'}
        settings={settings}
        onUpdateSettings={(newVals) => {
          setSettings((prev) => {
            const next = { ...prev, ...newVals };
            saveSettings(next);
            return next;
          });
        }}
        onClearData={() => {
          clearAllNexusData();
          setSettings(loadSettings());
          setStats(loadStats());
          setProgress(loadProgress());
          setDailyData(loadDaily());
          setAchievements(loadAchievements());
          startNewPuzzle();
          setModalOpen(null);
        }}
        onClose={() => setModalOpen(null)}
      />
    </div>
  );
}
