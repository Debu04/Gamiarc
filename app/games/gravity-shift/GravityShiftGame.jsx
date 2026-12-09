'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import MobileTopAdSlot from '../../../components/ads/MobileTopAdSlot';
import FullscreenAdStage from '../../../components/ads/FullscreenAdStage';
import {
  GRAVITY, CHAPTERS, ALL_CAMPAIGN_LEVELS,
  createLevelState, applyGravity, restartLevel,
  calcStars, getDailyLevel, getDailyDateString, getNextDailyMs,
  generateProceduralLevel, validateLevel,
} from './gravityShiftEngine';
import {
  loadProgress, saveProgress, loadStats, saveStats,
  loadDaily, saveDaily, loadSettings, saveSettings,
  loadAchievements, saveAchievements, loadEndless, saveEndless,
  ACHIEVEMENT_DEFS, checkAndUnlockAchievements,
} from './gravityShiftStorage';
import { GravityShiftAudio, setAudioEnabled } from './gravityShiftAudio';
import GravityShiftRenderer from './GravityShiftRenderer';

// Mode constants
const MODE = { CAMPAIGN: 'campaign', DAILY: 'daily', ENDLESS: 'endless', MENU: 'menu' };
const SCREEN = {
  INTRO: 'intro', CHAPTER_SELECT: 'chapter_select', LEVEL_SELECT: 'level_select',
  GAME: 'game', WIN: 'win', PAUSE: 'pause', SETTINGS: 'settings',
  ACHIEVEMENTS: 'achievements', DAILY: 'daily', ENDLESS: 'endless',
  DAILY_WIN: 'daily_win',
};

function useLocalStorage() {
  const [progress, setProgressState] = useState(null);
  const [stats, setStatsState] = useState(null);
  const [daily, setDailyState] = useState(null);
  const [settings, setSettingsState] = useState(null);
  const [achievements, setAchievementsState] = useState(null);
  const [endless, setEndlessState] = useState(null);

  useEffect(() => {
    setProgressState(loadProgress());
    setStatsState(loadStats());
    setDailyState(loadDaily());
    setSettingsState(loadSettings());
    setAchievementsState(loadAchievements());
    setEndlessState(loadEndless());
  }, []);

  const updateProgress = useCallback((updater) => {
    setProgressState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveProgress(next);
      return next;
    });
  }, []);

  const updateStats = useCallback((updater) => {
    setStatsState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveStats(next);
      return next;
    });
  }, []);

  const updateDaily = useCallback((updater) => {
    setDailyState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveDaily(next);
      return next;
    });
  }, []);

  const updateSettings = useCallback((updater) => {
    setSettingsState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveSettings(next);
      return next;
    });
  }, []);

  const updateAchievements = useCallback((updater) => {
    setAchievementsState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveAchievements(next);
      return next;
    });
  }, []);

  const updateEndless = useCallback((updater) => {
    setEndlessState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveEndless(next);
      return next;
    });
  }, []);

  return { progress, stats, daily, settings, achievements, endless,
    updateProgress, updateStats, updateDaily, updateSettings, updateAchievements, updateEndless };
}

export default function GravityShiftGame() {
  const store = useLocalStorage();
  const [screen, setScreen] = useState(SCREEN.INTRO);
  const [mode, setMode] = useState(MODE.MENU);
  const [currentTemplate, setCurrentTemplate] = useState(null);
  const [levelState, setLevelState] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0); // index in ALL_CAMPAIGN_LEVELS
  const [isFlashing, setIsFlashing] = useState(false);
  const [newAchievements, setNewAchievements] = useState([]);
  const [restartCount, setRestartCount] = useState(0);
  const [dailyCountdown, setDailyCountdown] = useState('');
  const [endlessScore, setEndlessScore] = useState(0);
  const [endlessSeed, setEndlessSeed] = useState(1);
  const [showHint, setShowHint] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef(null);
  const touchStartRef = useRef(null);
  const startTime = useRef(Date.now());
  const isLoaded = store.progress !== null;

  // ==============================
  // SETTINGS SYNC
  // ==============================
  useEffect(() => {
    if (store.settings) {
      setAudioEnabled(store.settings.soundEnabled);
    }
  }, [store.settings]);

  // ==============================
  // DAILY COUNTDOWN
  // ==============================
  useEffect(() => {
    const update = () => {
      const ms = getNextDailyMs();
      const h = Math.floor(ms / 3600000);
      const m = Math.floor((ms % 3600000) / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      setDailyCountdown(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      const docEl = document.documentElement;
      const reqFs = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;
      if (reqFs) {
        try { reqFs.call(docEl).catch(() => {}); } catch {}
      }
    } else {
      setIsFullscreen(false);
      const exitFs = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
      if (exitFs && (document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement)) {
        try { exitFs.call(document).catch(() => {}); } catch {}
      }
    }
  }, [isFullscreen]);

  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement);
      if (!active && isFullscreen) setIsFullscreen(false);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, [isFullscreen]);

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

  // ==============================
  // KEYBOARD CONTROLS
  // ==============================
  useEffect(() => {
    const handler = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

      if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (isFullscreen) {
          toggleFullscreen();
        } else if (screen === SCREEN.GAME) {
          setScreen(SCREEN.PAUSE);
        } else if (screen === SCREEN.PAUSE) {
          setScreen(SCREEN.GAME);
        }
        return;
      }

      if (screen !== SCREEN.GAME) return;
      const key = e.key;

      let newGrav = null;
      if (key === 'ArrowDown'  || key === 's' || key === 'S') newGrav = 'down';
      if (key === 'ArrowUp'    || key === 'w' || key === 'W') newGrav = 'up';
      if (key === 'ArrowLeft'  || key === 'a' || key === 'A') newGrav = 'left';
      if (key === 'ArrowRight' || key === 'd' || key === 'D') newGrav = 'right';

      // Q = rotate CCW through gravity cycle, E = CW
      if (key === 'q' || key === 'Q') {
        const order = ['down', 'left', 'up', 'right'];
        const cur = levelState?.gravity || 'down';
        const idx = order.indexOf(cur);
        newGrav = order[(idx + 1) % 4];
      }
      if (key === 'e' || key === 'E') {
        const order = ['down', 'right', 'up', 'left'];
        const cur = levelState?.gravity || 'down';
        const idx = order.indexOf(cur);
        newGrav = order[(idx + 1) % 4];
      }

      // Space = reverse gravity
      if (key === ' ') {
        const reversal = { down: 'up', up: 'down', left: 'right', right: 'left' };
        newGrav = reversal[levelState?.gravity || 'down'];
        e.preventDefault();
      }

      if (newGrav && levelState && !levelState.won && !levelState.gameOver) {
        e.preventDefault();
        shiftGravity(newGrav);
        return;
      }

      if (key === 'r' || key === 'R') {
        e.preventDefault();
        handleRestart();
      }
      if (key === 'h' || key === 'H') {
        e.preventDefault();
        setShowHint(v => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [screen, levelState, isFullscreen, toggleFullscreen]);

  // ==============================
  // GRAVITY SHIFT
  // ==============================
  const shiftGravity = useCallback((dir) => {
    if (!levelState || levelState.won || levelState.gameOver) return;

    GravityShiftAudio.gravityShift();
    const next = applyGravity(levelState, dir);

    // Check block moves for audio
    const blocksMoved = next.blocks.some((b, i) =>
      b.row !== levelState.blocks[i]?.row || b.col !== levelState.blocks[i]?.col
    );
    if (blocksMoved) GravityShiftAudio.blockMove();

    // Check collectibles gained
    const prevFound = levelState.collectibles.filter(c => c.found).length;
    const nextFound = next.collectibles.filter(c => c.found).length;
    if (nextFound > prevFound) GravityShiftAudio.collect();

    // Check switch activation
    const prevSwitches = Object.values(levelState.switchState).filter(Boolean).length;
    const nextSwitches = Object.values(next.switchState).filter(Boolean).length;
    if (nextSwitches > prevSwitches) GravityShiftAudio.switchActivate();

    setLevelState(next);

    if (next.gameOver) {
      GravityShiftAudio.die();
      setIsFlashing(true);
      setTimeout(() => setIsFlashing(false), 500);
    }

    if (next.won) {
      GravityShiftAudio.win();
      handleWin(next);
    }
  }, [levelState, mode, currentTemplate, currentLevelIdx, store]);

  const checkAchievementsWith = useCallback((nextProg, nextSt, nextDaily, extraIds = []) => {
    const ach = store.achievements;
    if (!nextProg || !nextSt || !ach || !nextDaily) return;

    const toUnlock = checkAndUnlockAchievements(nextSt, nextProg, ach, nextDaily);
    const alreadyUnlocked = new Set(ach.unlocked || []);
    const now = Date.now();
    for (const eid of extraIds) {
      if (!alreadyUnlocked.has(eid) && !toUnlock.some(t => t.id === eid)) {
        toUnlock.push({ id: eid, unlockedAt: now });
      }
    }

    if (toUnlock.length > 0) {
      store.updateAchievements(prev => ({
        ...prev,
        unlocked: [...new Set([...prev.unlocked, ...toUnlock.map(a => a.id)])],
        unlockedAt: { ...prev.unlockedAt, ...Object.fromEntries(toUnlock.map(a => [a.id, a.unlockedAt])) },
      }));
      setNewAchievements(toUnlock.map(a => ACHIEVEMENT_DEFS.find(d => d.id === a.id)).filter(Boolean));
      setTimeout(() => setNewAchievements([]), 4000);
    }
  }, [store]);

  // ==============================
  // WIN HANDLER
  // ==============================
  const handleWin = useCallback((winState) => {
    const timeMs = Date.now() - startTime.current;
    const timeSec = Math.floor(timeMs / 1000);
    const moves = winState.moves;
    const collected = winState.collectibles.filter(c => c.found).length;
    const stars = currentTemplate ? calcStars(moves, currentTemplate.parMoves) : 1;
    const extraAch = moves < 10 ? ['speed_runner'] : [];

    if (mode === MODE.CAMPAIGN && currentTemplate) {
      const levelId = currentTemplate.id;
      const prevP = store.progress;
      const prevStars = prevP.levelStars[levelId] || 0;
      const nextLevelIdx = currentLevelIdx + 1;
      const nextLevel = ALL_CAMPAIGN_LEVELS[nextLevelIdx];
      const nextProg = {
        ...prevP,
        levelStars: { ...prevP.levelStars, [levelId]: Math.max(prevStars, stars) },
        levelBestMoves: { ...prevP.levelBestMoves, [levelId]: Math.min(prevP.levelBestMoves[levelId] || Infinity, moves) },
        levelBestTimes: { ...prevP.levelBestTimes, [levelId]: Math.min(prevP.levelBestTimes[levelId] || Infinity, timeSec) },
        unlockedLevel: Math.max(prevP.unlockedLevel, nextLevelIdx + 1),
        unlockedChapter: nextLevel ? Math.max(prevP.unlockedChapter, nextLevel.chapter) : prevP.unlockedChapter,
      };
      store.updateProgress(nextProg);

      const prevS = store.stats;
      const nextStats = {
        ...prevS,
        totalPlayed: prevS.totalPlayed + 1,
        totalWins: prevS.totalWins + 1,
        totalMoves: prevS.totalMoves + moves,
        totalTimeSeconds: prevS.totalTimeSeconds + timeSec,
        modesPlayed: { ...prevS.modesPlayed, campaign: prevS.modesPlayed.campaign + 1 },
        totalCollectibles: (prevS.totalCollectibles || 0) + collected,
      };
      store.updateStats(nextStats);

      checkAchievementsWith(nextProg, nextStats, store.daily, extraAch);
      setScreen(SCREEN.WIN);
    } else if (mode === MODE.DAILY) {
      const dateStr = getDailyDateString();
      const prevD = store.daily;
      const prevStreak = prevD.currentStreak || 0;
      const prevLastDate = prevD.completedDates && Object.keys(prevD.completedDates).sort().pop();
      const yesterday = new Date();
      yesterday.setUTCDate(yesterday.getUTCDate() - 1);
      const yesterdayStr = getDailyDateString(yesterday);
      const newStreak = prevLastDate === yesterdayStr ? prevStreak + 1 : 1;
      const nextDaily = {
        ...prevD,
        completedDates: {
          ...prevD.completedDates,
          [dateStr]: { won: true, moves, time: timeSec, stars, collected },
        },
        currentStreak: newStreak,
        longestStreak: Math.max(prevD.longestStreak || 0, newStreak),
      };
      store.updateDaily(nextDaily);

      const prevS = store.stats;
      const nextStats = {
        ...prevS,
        totalPlayed: prevS.totalPlayed + 1,
        totalWins: prevS.totalWins + 1,
        modesPlayed: { ...prevS.modesPlayed, daily: prevS.modesPlayed.daily + 1 },
        dailyStreak: newStreak,
      };
      store.updateStats(nextStats);
      checkAchievementsWith(store.progress, nextStats, nextDaily, extraAch);
      setScreen(SCREEN.DAILY_WIN);
    } else if (mode === MODE.ENDLESS) {
      const newScore = endlessScore + 1;
      setEndlessScore(newScore);
      store.updateEndless(prev => ({
        ...prev,
        highScore: Math.max(prev.highScore, newScore),
        totalRoomsCleared: (prev.totalRoomsCleared || 0) + 1,
      }));
      const prevS = store.stats;
      const nextStats = {
        ...prevS,
        modesPlayed: { ...prevS.modesPlayed, endless: prevS.modesPlayed.endless + 1 },
        endlessHighScore: Math.max(prevS.endlessHighScore || 0, newScore),
      };
      store.updateStats(nextStats);
      checkAchievementsWith(store.progress, nextStats, store.daily, extraAch);
      setTimeout(() => loadEndlessLevel(endlessSeed + 1), 800);
    }
  }, [mode, currentTemplate, currentLevelIdx, store, endlessScore, endlessSeed, checkAchievementsWith]);

  // ==============================
  // LEVEL LOADING
  // ==============================
  const loadLevel = useCallback((template, levelIdx) => {
    setCurrentTemplate(template);
    setCurrentLevelIdx(levelIdx);
    setShowHint(false);
    const state = createLevelState(template);
    setLevelState(state);
    startTime.current = Date.now();
    setScreen(SCREEN.GAME);
  }, []);

  const loadDailyLevel = useCallback(() => {
    setMode(MODE.DAILY);
    setShowHint(false);
    const template = getDailyLevel();
    setCurrentTemplate(template);
    const state = createLevelState(template);
    setLevelState(state);
    startTime.current = Date.now();
    setScreen(SCREEN.GAME);
  }, []);

  const loadEndlessLevel = useCallback((seed) => {
    setMode(MODE.ENDLESS);
    setEndlessSeed(seed);
    setShowHint(false);
    const difficulty = Math.min(Math.floor(seed / 3) + 1, 5);
    const chapter = Math.min(Math.ceil(difficulty * 1.2), 5);
    const template = generateProceduralLevel(`endless_${seed}`, difficulty, chapter);
    setCurrentTemplate(template);
    const state = createLevelState(template);
    setLevelState(state);
    startTime.current = Date.now();
    setScreen(SCREEN.GAME);
  }, []);

  const handleRestart = useCallback(() => {
    if (!currentTemplate) return;
    GravityShiftAudio.uiClick();
    const state = restartLevel(currentTemplate);
    setLevelState(state);
    startTime.current = Date.now();
    const nextRestarts = restartCount + 1;
    setRestartCount(nextRestarts);
    if (nextRestarts >= 5) {
      checkAchievementsWith(store.progress, store.stats, store.daily, ['persistent']);
    }
    setScreen(SCREEN.GAME);
  }, [currentTemplate, restartCount, checkAchievementsWith, store.progress, store.stats, store.daily]);

  const handleNextLevel = useCallback(() => {
    GravityShiftAudio.uiClick();
    const nextIdx = currentLevelIdx + 1;
    if (nextIdx < ALL_CAMPAIGN_LEVELS.length) {
      const nextTemplate = ALL_CAMPAIGN_LEVELS[nextIdx];
      setMode(MODE.CAMPAIGN);
      loadLevel(nextTemplate, nextIdx);
    } else {
      setScreen(SCREEN.CHAPTER_SELECT);
    }
  }, [currentLevelIdx, loadLevel]);

  if (!isLoaded) {
    return (
      <div className="gs-loading">
        <div className="gs-spinner" />
        <p>Loading Gravity Shift...</p>
      </div>
    );
  }

  // ==============================
  // RENDER SCREENS
  // ==============================
  return (
    <div ref={containerRef} className={`gs-container ${isFullscreen ? 'gs-fullscreen' : ''}`}>
      {/* Global Fullscreen Toggle on non-game screens */}
      {screen !== SCREEN.GAME && (
        <button
          type="button"
          className={`gs-fs-floating-btn ${isFullscreen ? 'gs-fs-floating-active' : ''}`}
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen (Esc / F)' : 'Fullscreen Mode (F)'}
          aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
        >
          {isFullscreen ? (
            <>
              <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
              <span>Exit</span>
            </>
          ) : (
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          )}
        </button>
      )}

      {/* Achievement toasts */}
      {newAchievements.length > 0 && (
        <div className="gs-achievement-toast">
          {newAchievements.map(a => (
            <div key={a.id} className="gs-toast-item">
              <span className="gs-toast-icon">{a.icon}</span>
              <div>
                <div className="gs-toast-title">Achievement Unlocked!</div>
                <div className="gs-toast-name">{a.name}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {screen === SCREEN.INTRO && (
        <IntroScreen
          onStart={() => setScreen(SCREEN.CHAPTER_SELECT)}
          onContinue={
            (store.progress?.unlockedLevel || 1) > 1
              ? () => {
                  const idx = Math.min((store.progress.unlockedLevel || 1) - 1, ALL_CAMPAIGN_LEVELS.length - 1);
                  setMode(MODE.CAMPAIGN);
                  loadLevel(ALL_CAMPAIGN_LEVELS[idx], idx);
                }
              : null
          }
          onDaily={loadDailyLevel}
          onEndless={() => { setMode(MODE.ENDLESS); setEndlessScore(0); loadEndlessLevel(1); }}
          onAchievements={() => setScreen(SCREEN.ACHIEVEMENTS)}
          onSettings={() => setScreen(SCREEN.SETTINGS)}
          stats={store.stats}
          daily={store.daily}
          endless={store.endless}
          dailyCountdown={dailyCountdown}
        />
      )}

      {screen === SCREEN.CHAPTER_SELECT && (
        <ChapterSelectScreen
          chapters={CHAPTERS}
          progress={store.progress}
          onChapterSelect={(ch) => { setSelectedChapter(ch); setScreen(SCREEN.LEVEL_SELECT); }}
          onBack={() => setScreen(SCREEN.INTRO)}
        />
      )}

      {screen === SCREEN.LEVEL_SELECT && (
        <LevelSelectScreen
          chapter={CHAPTERS.find(c => c.id === selectedChapter)}
          progress={store.progress}
          onLevelSelect={(template, idx) => { setMode(MODE.CAMPAIGN); loadLevel(template, idx); }}
          onBack={() => setScreen(SCREEN.CHAPTER_SELECT)}
        />
      )}

      {screen === SCREEN.GAME && levelState && (
        <GameScreen
          levelState={levelState}
          currentTemplate={currentTemplate}
          mode={mode}
          gravityDir={levelState.gravity}
          isFlashing={isFlashing}
          endlessScore={endlessScore}
          showHint={showHint}
          onToggleHint={() => setShowHint(v => !v)}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          reducedMotion={store.settings?.reducedMotion}
          touchStartRef={touchStartRef}
          onGravityShift={shiftGravity}
          onRestart={handleRestart}
          onPause={() => { GravityShiftAudio.pause(); setScreen(SCREEN.PAUSE); }}
          dailyDate={getDailyDateString()}
        />
      )}

      {screen === SCREEN.WIN && (
        <WinScreen
          levelState={levelState}
          currentTemplate={currentTemplate}
          progress={store.progress}
          onNext={handleNextLevel}
          onEndless={() => { setMode(MODE.ENDLESS); setEndlessScore(0); loadEndlessLevel(1); }}
          onRestart={handleRestart}
          onMenu={() => setScreen(SCREEN.INTRO)}
          onChapters={() => setScreen(SCREEN.CHAPTER_SELECT)}
        />
      )}

      {screen === SCREEN.DAILY_WIN && (
        <DailyWinScreen
          levelState={levelState}
          currentTemplate={currentTemplate}
          daily={store.daily}
          dailyCountdown={dailyCountdown}
          onMenu={() => setScreen(SCREEN.INTRO)}
        />
      )}

      {screen === SCREEN.PAUSE && (
        <PauseScreen
          onResume={() => { GravityShiftAudio.resume(); setScreen(SCREEN.GAME); }}
          onRestart={handleRestart}
          onSettings={() => setScreen(SCREEN.SETTINGS)}
          onMenu={() => setScreen(SCREEN.INTRO)}
          settings={store.settings}
          onToggleSound={(v) => store.updateSettings(s => ({ ...s, soundEnabled: v }))}
        />
      )}

      {screen === SCREEN.SETTINGS && (
        <SettingsScreen
          settings={store.settings}
          onUpdate={(key, val) => store.updateSettings(s => ({ ...s, [key]: val }))}
          onBack={() => setScreen(levelState && mode !== MODE.MENU ? SCREEN.PAUSE : SCREEN.INTRO)}
        />
      )}

      {screen === SCREEN.ACHIEVEMENTS && (
        <AchievementsScreen
          achievements={store.achievements}
          defs={ACHIEVEMENT_DEFS}
          onBack={() => setScreen(SCREEN.INTRO)}
        />
      )}
    </div>
  );
}

// ==============================
// INTRO SCREEN
// ==============================
function IntroScreen({ onStart, onContinue, onDaily, onEndless, onAchievements, onSettings, stats, daily, endless, dailyCountdown }) {
  const todayStr = getDailyDateString();
  const dailyDone = daily?.completedDates?.[todayStr];
  const streak = daily?.currentStreak || 0;

  return (
    <div className="gs-screen gs-intro">
      <div className="gs-intro-bg" aria-hidden="true">
        <div className="gs-orb gs-orb-1" />
        <div className="gs-orb gs-orb-2" />
      </div>
      <div className="gs-intro-content">
        <div className="gs-logo-wrap">
          <div className="gs-logo-icon" aria-hidden="true">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <polygon points="24,4 44,16 44,32 24,44 4,32 4,16" stroke="#00e5ff" strokeWidth="2" fill="rgba(0,229,255,0.1)"/>
              <circle cx="24" cy="24" r="6" fill="#00e5ff" opacity="0.9"/>
              <line x1="24" y1="10" x2="24" y2="38" stroke="#00e5ff" strokeWidth="1" opacity="0.4"/>
              <line x1="10" y1="24" x2="38" y2="24" stroke="#00e5ff" strokeWidth="1" opacity="0.4"/>
              <polygon points="24,16 28,22 24,28 20,22" fill="#c084fc" opacity="0.8"/>
            </svg>
          </div>
          <div>
            <h1 className="gs-logo-title">GRAVITY SHIFT</h1>
            <p className="gs-logo-sub">A GamiArc Original Puzzle</p>
          </div>
        </div>

        <p className="gs-intro-desc">
          Bend the laws of physics. Control gravity — not your character.
          Solve mind-bending puzzles across five chapters of increasing depth.
        </p>

        <div className="gs-intro-stats">
          {stats && (
            <>
              <div className="gs-stat-pill">
                <span className="gs-stat-val">{stats.totalWins || 0}</span>
                <span className="gs-stat-lbl">Levels Won</span>
              </div>
              <div className="gs-stat-pill">
                <span className="gs-stat-val">{streak}</span>
                <span className="gs-stat-lbl">Daily Streak</span>
              </div>
              <div className="gs-stat-pill">
                <span className="gs-stat-val">{endless?.highScore || 0}</span>
                <span className="gs-stat-lbl">Endless Best</span>
              </div>
            </>
          )}
        </div>

        <div className="gs-intro-buttons">
          {onContinue && (
            <button className="gs-btn gs-btn-primary" onClick={onContinue}>
              <span>▶</span> Continue Campaign
            </button>
          )}
          <button className={`gs-btn ${onContinue ? 'gs-btn-secondary' : 'gs-btn-primary'}`} onClick={onStart}>
            <span>🗺️</span> {onContinue ? 'Select Chapter' : 'Campaign'}
          </button>
          <button className={`gs-btn gs-btn-daily ${dailyDone ? 'gs-btn-done' : ''}`} onClick={onDaily}>
            <span>📅</span>
            {dailyDone ? '✓ Daily Done' : 'Daily Challenge'}
          </button>
          <button className="gs-btn gs-btn-secondary" onClick={onEndless}>
            <span>♾️</span> Endless
          </button>
        </div>

        {!dailyDone && (
          <div className="gs-daily-countdown">
            <span className="gs-countdown-label">Daily resets in</span>
            <span className="gs-countdown-time">{dailyCountdown}</span>
          </div>
        )}

        <div className="gs-intro-secondary">
          <button className="gs-btn-text" onClick={onAchievements}>🏆 Achievements</button>
          <button className="gs-btn-text" onClick={onSettings}>⚙️ Settings</button>
        </div>
      </div>
    </div>
  );
}

// ==============================
// CHAPTER SELECT
// ==============================
function ChapterSelectScreen({ chapters, progress, onChapterSelect, onBack }) {
  return (
    <div className="gs-screen gs-chapter-select">
      <div className="gs-screen-header">
        <button className="gs-back-btn" onClick={onBack}>← Back</button>
        <h2>Select Chapter</h2>
        <div />
      </div>
      <div className="gs-chapters-grid">
        {chapters.map((ch) => {
          const levelsInCh = ch.levels.length;
          const completed = ch.levels.filter(l => progress?.levelStars?.[l.id] > 0).length;
          const isUnlocked = ch.id === 1 || (progress?.unlockedChapter || 1) >= ch.id;
          const stars = ch.levels.reduce((sum, l) => sum + (progress?.levelStars?.[l.id] || 0), 0);
          const maxStars = levelsInCh * 3;

          return (
            <button
              key={ch.id}
              className={`gs-chapter-card ${isUnlocked ? 'gs-chapter-unlocked' : 'gs-chapter-locked'}`}
              style={{ '--ch-color': ch.color }}
              onClick={() => isUnlocked && onChapterSelect(ch.id)}
              disabled={!isUnlocked}
            >
              <div className="gs-chapter-num">Chapter {ch.id}</div>
              <div className="gs-chapter-name" style={{ color: ch.color }}>{ch.name}</div>
              <div className="gs-chapter-sub">{ch.subtitle}</div>
              <div className="gs-chapter-progress">
                <div className="gs-progress-bar">
                  <div className="gs-progress-fill" style={{ width: `${(completed/levelsInCh)*100}%`, background: ch.color }} />
                </div>
                <span className="gs-progress-txt">{completed}/{levelsInCh} levels</span>
              </div>
              <div className="gs-chapter-stars">
                {'★'.repeat(Math.round(stars/levelsInCh || 0))}{'☆'.repeat(3 - Math.round(stars/levelsInCh || 0))}
                <span className="gs-stars-count">{stars}/{maxStars}</span>
              </div>
              {!isUnlocked && <div className="gs-lock-overlay">🔒</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ==============================
// LEVEL SELECT
// ==============================
function LevelSelectScreen({ chapter, progress, onLevelSelect, onBack }) {
  if (!chapter) return null;
  return (
    <div className="gs-screen gs-level-select">
      <div className="gs-screen-header">
        <button className="gs-back-btn" onClick={onBack}>← Back</button>
        <h2 style={{ color: chapter.color }}>{chapter.name}</h2>
        <div />
      </div>
      <p className="gs-level-select-sub">{chapter.subtitle}</p>
      <div className="gs-levels-grid">
        {chapter.levels.map((level, i) => {
          const globalIdx = ALL_CAMPAIGN_LEVELS.indexOf(level);
          const isUnlocked = i === 0 || (progress?.unlockedLevel || 1) > globalIdx;
          const stars = progress?.levelStars?.[level.id] || 0;
          const bestMoves = progress?.levelBestMoves?.[level.id];

          return (
            <button
              key={level.id}
              className={`gs-level-card ${isUnlocked ? '' : 'gs-level-locked'}`}
              style={{ '--ch-color': chapter.color }}
              onClick={() => isUnlocked && onLevelSelect(level, globalIdx)}
              disabled={!isUnlocked}
            >
              <div className="gs-level-num">{i + 1}</div>
              <div className="gs-level-name">{level.name}</div>
              {stars > 0 && (
                <div className="gs-level-stars" style={{ color: chapter.color }}>
                  {'★'.repeat(stars)}{'☆'.repeat(3 - stars)}
                </div>
              )}
              {bestMoves && <div className="gs-level-best">{bestMoves} moves best</div>}
              {isUnlocked && stars === 0 && <div className="gs-level-new">NEW</div>}
              {!isUnlocked && <div className="gs-lock-icon">🔒</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ==============================
// GAME SCREEN
// ==============================
function GameScreen({
  levelState, currentTemplate, mode, gravityDir, isFlashing, endlessScore,
  showHint, onToggleHint, isFullscreen, onToggleFullscreen, reducedMotion, touchStartRef,
  onGravityShift, onRestart, onPause,
}) {
  const collected = levelState.collectibles.filter(c => c.found).length;
  const totalCollect = levelState.collectibles.length;

  const handleTouchStart = (e) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      onGravityShift(dx > 0 ? 'right' : 'left');
    } else {
      onGravityShift(dy > 0 ? 'down' : 'up');
    }
  };

  return (
    <div className="gs-screen gs-game">
      {/* HUD */}
      <div className="gs-hud">
        <div className="gs-hud-left">
          <div className="gs-hud-mode">{mode === 'campaign' ? currentTemplate?.name : mode === 'daily' ? '📅 Daily' : `♾️ #${endlessScore + 1}`}</div>
          {currentTemplate && (
            <div className="gs-hud-par">Par: {currentTemplate.parMoves} moves</div>
          )}
        </div>
        <div className="gs-hud-center">
          <div className="gs-hud-moves">
            <span className="gs-hud-val">{levelState.moves}</span>
            <span className="gs-hud-lbl">moves</span>
          </div>
          {totalCollect > 0 && (
            <div className="gs-hud-collect">
              <span>◆</span> {collected}/{totalCollect}
            </div>
          )}
        </div>
        <div className="gs-hud-right">
          {currentTemplate?.hint && (
            <button
              className={`gs-hud-btn ${showHint ? 'gs-hud-btn-active' : ''}`}
              onClick={onToggleHint}
              title="Hint (H)"
              aria-label="Toggle Hint"
            >💡</button>
          )}
          <button
            type="button"
            className={`gs-hud-btn ${isFullscreen ? 'gs-hud-btn-active gs-hud-exit-btn' : ''}`}
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen (Esc / F)' : 'Fullscreen (F)'}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {isFullscreen ? (
              <>
                <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <span className="gs-exit-txt">Exit</span>
              </>
            ) : (
              <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            )}
          </button>
          <button className="gs-hud-btn" onClick={onRestart} title="Restart (R)" aria-label="Restart Level">↺</button>
          <button className="gs-hud-btn" onClick={onPause} title="Pause (Esc)" aria-label="Pause Game">⏸</button>
        </div>
      </div>

      {/* Gravity indicator + optional Hint */}
      <div className="gs-gravity-indicator">
        <div className="gs-gravity-label">Gravity</div>
        <div className={`gs-gravity-arrow gs-grav-${gravityDir}`}>
          {GRAVITY[gravityDir?.toUpperCase()]?.label || '↓'}
        </div>
        <div className="gs-gravity-dir">{gravityDir}</div>
        {showHint && currentTemplate?.hint && (
          <div className="gs-hint-banner">💡 {currentTemplate.hint}</div>
        )}
      </div>

      {/* Mobile reserved top ad space between HUD and board */}
      <MobileTopAdSlot gameId="gravity-shift" />

      {/* Canvas with Swipe Support (wrapped in FullscreenAdStage when fullscreen) */}
      {isFullscreen ? (
        <FullscreenAdStage gameId="gravity-shift">
          <div
            className="gs-canvas-wrap"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <GravityShiftRenderer
              levelState={levelState}
              gravityDir={gravityDir}
              isFlashing={isFlashing}
              reducedMotion={reducedMotion}
            />
          </div>
        </FullscreenAdStage>
      ) : (
        <div
          className="gs-canvas-wrap"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <GravityShiftRenderer
            levelState={levelState}
            gravityDir={gravityDir}
            isFlashing={isFlashing}
            reducedMotion={reducedMotion}
          />
        </div>
      )}

      {/* Mobile gravity controls */}
      <div className="gs-mobile-controls">
        <div className="gs-controls-row">
          <button
            className={`gs-ctrl-btn ${gravityDir === 'up' ? 'gs-ctrl-active' : ''}`}
            onPointerDown={(e) => { e.preventDefault(); onGravityShift('up'); }}
            aria-label="Gravity Up"
          >↑</button>
        </div>
        <div className="gs-controls-row">
          <button
            className={`gs-ctrl-btn ${gravityDir === 'left' ? 'gs-ctrl-active' : ''}`}
            onPointerDown={(e) => { e.preventDefault(); onGravityShift('left'); }}
            aria-label="Gravity Left"
          >←</button>
          <button
            className={`gs-ctrl-btn gs-ctrl-reverse`}
            onPointerDown={(e) => { e.preventDefault(); const r = {down:'up',up:'down',left:'right',right:'left'}; onGravityShift(r[gravityDir]); }}
            aria-label="Reverse Gravity"
          >⟳</button>
          <button
            className={`gs-ctrl-btn ${gravityDir === 'right' ? 'gs-ctrl-active' : ''}`}
            onPointerDown={(e) => { e.preventDefault(); onGravityShift('right'); }}
            aria-label="Gravity Right"
          >→</button>
        </div>
        <div className="gs-controls-row">
          <button
            className={`gs-ctrl-btn ${gravityDir === 'down' ? 'gs-ctrl-active' : ''}`}
            onPointerDown={(e) => { e.preventDefault(); onGravityShift('down'); }}
            aria-label="Gravity Down"
          >↓</button>
        </div>
      </div>

      {/* Status overlays */}
      {levelState.won && (
        <div className="gs-overlay gs-win-overlay">
          <div className="gs-overlay-content">
            <div className="gs-win-icon">✓</div>
            <div className="gs-overlay-title">Level Complete!</div>
            <div className="gs-overlay-sub">{levelState.moves} moves</div>
          </div>
        </div>
      )}
      {levelState.gameOver && (
        <div className="gs-overlay gs-die-overlay">
          <div className="gs-overlay-content">
            <div className="gs-die-icon">✕</div>
            <div className="gs-overlay-title">Gravity Failure</div>
            <button
              type="button"
              className="gs-btn gs-btn-primary gs-overlay-restart-btn"
              onClick={onRestart}
            >
              ↺ Restart Level
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==============================
// WIN SCREEN
// ==============================
function WinScreen({ levelState, currentTemplate, progress, onNext, onEndless, onRestart, onMenu, onChapters }) {
  const moves = levelState?.moves || 0;
  const par = currentTemplate?.parMoves || moves;
  const stars = calcStars(moves, par);
  const collected = levelState?.collectibles.filter(c => c.found).length || 0;
  const total = levelState?.collectibles.length || 0;
  const nextIdx = ALL_CAMPAIGN_LEVELS.indexOf(currentTemplate) + 1;
  const hasNext = nextIdx < ALL_CAMPAIGN_LEVELS.length;

  return (
    <div className="gs-screen gs-win-screen">
      <div className="gs-win-card">
        <div className="gs-win-stars">
          {[1,2,3].map(n => (
            <span key={n} className={`gs-win-star ${n <= stars ? 'gs-star-active' : ''}`}>★</span>
          ))}
        </div>
        <h2 className="gs-win-title">Level Complete!</h2>
        <div className="gs-win-name">{currentTemplate?.name}</div>

        <div className="gs-win-stats">
          <div className="gs-win-stat">
            <span className="gs-win-stat-val">{moves}</span>
            <span className="gs-win-stat-lbl">Moves</span>
          </div>
          <div className="gs-win-stat">
            <span className="gs-win-stat-val">{par}</span>
            <span className="gs-win-stat-lbl">Par</span>
          </div>
          {total > 0 && (
            <div className="gs-win-stat">
              <span className="gs-win-stat-val">{collected}/{total}</span>
              <span className="gs-win-stat-lbl">◆ Found</span>
            </div>
          )}
        </div>

        {moves <= par && (
          <div className="gs-win-perfect">⚡ Perfect Efficiency!</div>
        )}

        <div className="gs-win-buttons">
          {hasNext ? (
            <button className="gs-btn gs-btn-primary" onClick={onNext}>Next Level →</button>
          ) : (
            <button className="gs-btn gs-btn-primary" onClick={onEndless}>♾️ Play Endless Mode</button>
          )}
          <button className="gs-btn gs-btn-secondary" onClick={onRestart}>↺ Replay</button>
          <button className="gs-btn gs-btn-ghost" onClick={onChapters}>Chapters</button>
          <button className="gs-btn gs-btn-ghost" onClick={onMenu}>Menu</button>
        </div>
      </div>
    </div>
  );
}

// ==============================
// DAILY WIN SCREEN
// ==============================
function DailyWinScreen({ levelState, currentTemplate, daily, dailyCountdown, onMenu }) {
  const moves = levelState?.moves || 0;
  const par = currentTemplate?.parMoves || moves;
  const stars = calcStars(moves, par);
  const streak = daily?.currentStreak || 1;

  return (
    <div className="gs-screen gs-win-screen">
      <div className="gs-win-card">
        <div className="gs-daily-badge">📅 Daily Challenge</div>
        <div className="gs-win-stars">
          {[1,2,3].map(n => (
            <span key={n} className={`gs-win-star ${n <= stars ? 'gs-star-active' : ''}`}>★</span>
          ))}
        </div>
        <h2 className="gs-win-title">Challenge Complete!</h2>
        <div className="gs-win-streak">
          🔥 {streak} day streak
        </div>
        <div className="gs-win-stats">
          <div className="gs-win-stat">
            <span className="gs-win-stat-val">{moves}</span>
            <span className="gs-win-stat-lbl">Moves</span>
          </div>
          <div className="gs-win-stat">
            <span className="gs-win-stat-val">{stars}★</span>
            <span className="gs-win-stat-lbl">Stars</span>
          </div>
        </div>
        <div className="gs-daily-next">
          Next challenge in <strong>{dailyCountdown}</strong>
        </div>
        <div className="gs-win-buttons">
          <button className="gs-btn gs-btn-primary" onClick={onMenu}>Return to Menu</button>
        </div>
      </div>
    </div>
  );
}

// ==============================
// PAUSE SCREEN
// ==============================
function PauseScreen({ onResume, onRestart, onSettings, onMenu, settings, onToggleSound }) {
  return (
    <div className="gs-screen gs-pause">
      <div className="gs-pause-card">
        <h2>Paused</h2>
        <div className="gs-pause-buttons">
          <button className="gs-btn gs-btn-primary" onClick={onResume}>▶ Resume</button>
          <button className="gs-btn gs-btn-secondary" onClick={onRestart}>↺ Restart</button>
          <button className="gs-btn gs-btn-ghost" onClick={onSettings}>⚙️ Settings</button>
          <button className="gs-btn gs-btn-ghost" onClick={onMenu}>🏠 Main Menu</button>
        </div>
        <div className="gs-pause-sound">
          <label className="gs-toggle-wrap">
            <span>Sound</span>
            <button
              className={`gs-toggle ${settings?.soundEnabled ? 'gs-toggle-on' : ''}`}
              onClick={() => onToggleSound(!settings?.soundEnabled)}
              aria-label="Toggle Sound"
            >
              <span className="gs-toggle-knob" />
            </button>
          </label>
        </div>
        <div className="gs-controls-hint">
          <div className="gs-hint-row"><kbd>↑↓←→</kbd> / <kbd>WASD</kbd> — Shift gravity</div>
          <div className="gs-hint-row"><kbd>Space</kbd> — Reverse gravity</div>
          <div className="gs-hint-row"><kbd>Q</kbd>/<kbd>E</kbd> — Rotate gravity</div>
          <div className="gs-hint-row"><kbd>R</kbd> — Restart level</div>
          <div className="gs-hint-row"><kbd>Esc</kbd> — Pause/Resume</div>
        </div>
      </div>
    </div>
  );
}

// ==============================
// SETTINGS SCREEN
// ==============================
function SettingsScreen({ settings, onUpdate, onBack }) {
  if (!settings) return null;
  return (
    <div className="gs-screen gs-settings">
      <div className="gs-screen-header">
        <button className="gs-back-btn" onClick={onBack}>← Back</button>
        <h2>Settings</h2>
        <div />
      </div>
      <div className="gs-settings-list">
        {[
          { key: 'soundEnabled', label: 'Sound Effects' },
          { key: 'showGhostPath', label: 'Show Ghost Path' },
          { key: 'showMoveCount', label: 'Show Move Count' },
          { key: 'reducedMotion', label: 'Reduce Motion' },
        ].map(({ key, label }) => (
          <div key={key} className="gs-setting-row">
            <span className="gs-setting-label">{label}</span>
            <button
              className={`gs-toggle ${settings[key] ? 'gs-toggle-on' : ''}`}
              onClick={() => onUpdate(key, !settings[key])}
              aria-label={label}
            >
              <span className="gs-toggle-knob" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==============================
// ACHIEVEMENTS SCREEN
// ==============================
function AchievementsScreen({ achievements, defs, onBack }) {
  const unlocked = new Set(achievements?.unlocked || []);
  return (
    <div className="gs-screen gs-achievements">
      <div className="gs-screen-header">
        <button className="gs-back-btn" onClick={onBack}>← Back</button>
        <h2>Achievements</h2>
        <div className="gs-ach-count">{unlocked.size}/{defs.length}</div>
      </div>
      <div className="gs-achievements-grid">
        {defs.map(ach => (
          <div
            key={ach.id}
            className={`gs-ach-card ${unlocked.has(ach.id) ? 'gs-ach-unlocked' : 'gs-ach-locked'}`}
          >
            <div className="gs-ach-icon">{unlocked.has(ach.id) ? ach.icon : '🔒'}</div>
            <div className="gs-ach-name">{ach.name}</div>
            <div className="gs-ach-desc">{unlocked.has(ach.id) ? ach.desc : '???'}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
