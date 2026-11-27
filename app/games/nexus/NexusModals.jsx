'use client';

import React from 'react';
import { ACHIEVEMENTS } from './journeyLevels';

/**
 * NexusModals - Complete suite of dialogs:
 * - VictoryModal (Score, stars, time, moves)
 * - TutorialModal (Interactive visual mechanics guide)
 * - AchievementsModal (Local achievement unlocks)
 * - StatsModal (Player history & streaks)
 * - SettingsModal (Audio, haptics, motion)
 */

export function VictoryModal({
  isOpen,
  mode,
  scoreData,
  onNext,
  onReplay,
  onClose,
}) {
  if (!isOpen || !scoreData) return null;

  const { stars = 3, moves = 0, optimalMoves = 0, timeSeconds = 0, score = 1000, title = 'Network Synchronized' } = scoreData;

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const efficiency = optimalMoves > 0 ? Math.min(100, Math.round((optimalMoves / Math.max(optimalMoves, moves)) * 100)) : 100;

  return (
    <div className="nexus-modal-backdrop" role="dialog" aria-modal="true">
      <div className="nexus-modal-card victory-card">
        <div className="victory-glow-header">
          <div className="victory-stars">
            {[1, 2, 3].map((starIdx) => (
              <span
                key={starIdx}
                className={`star-icon ${starIdx <= stars ? 'active' : 'inactive'}`}
              >
                ★
              </span>
            ))}
          </div>
          <h2 className="victory-title">{title}</h2>
          <p className="victory-subtitle">All destination cores fully powered with zero leakage.</p>
        </div>

        <div className="victory-stats-grid">
          <div className="v-stat-box">
            <span className="v-stat-label">TOTAL SCORE</span>
            <span className="v-stat-val text-cyan">{score.toLocaleString()}</span>
          </div>
          <div className="v-stat-box">
            <span className="v-stat-label">MOVES</span>
            <span className="v-stat-val text-white">{moves} <small>/ {optimalMoves}</small></span>
          </div>
          <div className="v-stat-box">
            <span className="v-stat-label">TIME</span>
            <span className="v-stat-val text-purple">{formatTime(timeSeconds)}</span>
          </div>
          <div className="v-stat-box">
            <span className="v-stat-label">EFFICIENCY</span>
            <span className="v-stat-val text-amber">{efficiency}%</span>
          </div>
        </div>

        <div className="modal-actions">
          {onNext && (
            <button type="button" className="nexus-btn btn-primary" onClick={onNext}>
              <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
              Next Network
            </button>
          )}
          <button type="button" className="nexus-btn btn-secondary" onClick={onReplay}>
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Replay
          </button>
          <button type="button" className="nexus-btn btn-outline" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function TutorialModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="nexus-modal-backdrop" role="dialog" aria-modal="true">
      <div className="nexus-modal-card tutorial-card">
        <div className="modal-header">
          <h3>
            <span className="icon-badge">⚡</span>
            How to Play Nexus
          </h3>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close dialog">
            ✕
          </button>
        </div>

        <div className="tutorial-content">
          <div className="tutorial-section">
            <h4>1. Objective</h4>
            <p>
              Rotate the circuit nodes in the grid to establish continuous conductive conduits from the <strong>Power Source (PWR)</strong> to all <strong>Destination Cores (⚡)</strong>.
            </p>
          </div>

          <div className="tutorial-grid-legend">
            <div className="legend-item">
              <div className="legend-swatch pwr">PWR</div>
              <div>
                <strong>Power Source:</strong> Emits steady cybernetic energy outward.
              </div>
            </div>
            <div className="legend-item">
              <div className="legend-swatch core">⚡</div>
              <div>
                <strong>Destination Core:</strong> Must receive energy from an aligned conduit to power up.
              </div>
            </div>
            <div className="legend-item">
              <div className="legend-swatch straight">═</div>
              <div>
                <strong>Conduits:</strong> Straight, Corner, T-Junction, and Cross nodes guide current across the grid.
              </div>
            </div>
            <div className="legend-item">
              <div className="legend-swatch conv">FLUX</div>
              <div>
                <strong>Flux Converter:</strong> Transforms Cyan Plasma into Quantum Violet flux for specialized cores.
              </div>
            </div>
            <div className="legend-item">
              <div className="legend-swatch mult">×2</div>
              <div>
                <strong>Pulse Multiplier:</strong> Doubles energy amplitude to charge heavy overload cores.
              </div>
            </div>
            <div className="legend-item">
              <div className="legend-swatch damp">✖</div>
              <div>
                <strong>Dampener Barrier:</strong> Fixed obstacle node that cannot be rotated and blocks energy flow.
              </div>
            </div>
          </div>

          <div className="tutorial-section">
            <h4>2. Controls & Interactions</h4>
            <ul className="tutorial-tips">
              <li><strong>Click / Tap:</strong> Rotates any unlocked node 90° clockwise.</li>
              <li><strong>Right-Click / Shift+Click:</strong> Rotates node 90° counter-clockwise.</li>
              <li><strong>Keyboard Navigation:</strong> Use <strong>Arrow Keys</strong> or <strong>WASD</strong> to move cursor, <strong>Space/Enter</strong> to rotate, <strong>U</strong> for Undo, <strong>H</strong> for Hint.</li>
              <li><strong>No Penalties:</strong> Experiment freely with rotations or use Undo to step back anytime.</li>
            </ul>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="nexus-btn btn-primary full-width" onClick={onClose}>
            Got It — Start Playing
          </button>
        </div>
      </div>
    </div>
  );
}

export function AchievementsModal({ isOpen, unlockedList = [], onClose }) {
  if (!isOpen) return null;

  const unlockedSet = new Set(unlockedList);

  return (
    <div className="nexus-modal-backdrop" role="dialog" aria-modal="true">
      <div className="nexus-modal-card achievements-card">
        <div className="modal-header">
          <h3>
            <span className="icon-badge">🏆</span>
            Achievements ({unlockedList.length}/{ACHIEVEMENTS.length})
          </h3>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close dialog">
            ✕
          </button>
        </div>

        <div className="achievements-scroll-area">
          <div className="achievements-list">
            {ACHIEVEMENTS.map((ach) => {
              const isUnlocked = unlockedSet.has(ach.id);
              return (
                <div key={ach.id} className={`achievement-item ${isUnlocked ? 'unlocked' : 'locked'}`}>
                  <div className="ach-icon">{ach.emoji}</div>
                  <div className="ach-body">
                    <div className="ach-title">
                      {ach.name}
                      {isUnlocked && <span className="ach-badge">UNLOCKED</span>}
                    </div>
                    <div className="ach-desc">{ach.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="nexus-btn btn-secondary full-width" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function StatsModal({ isOpen, stats, onClose }) {
  if (!isOpen || !stats) return null;

  return (
    <div className="nexus-modal-backdrop" role="dialog" aria-modal="true">
      <div className="nexus-modal-card stats-card">
        <div className="modal-header">
          <h3>
            <span className="icon-badge">📊</span>
            Player Network Statistics
          </h3>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close dialog">
            ✕
          </button>
        </div>

        <div className="stats-content">
          <div className="stats-hero-row">
            <div className="stat-hero-card">
              <span className="hero-stat-val text-cyan">{stats.totalWins || 0}</span>
              <span className="hero-stat-lbl">Networks Solved</span>
            </div>
            <div className="stat-hero-card">
              <span className="hero-stat-val text-amber">{stats.dailyStreak || 0}🔥</span>
              <span className="hero-stat-lbl">Daily Streak</span>
            </div>
            <div className="stat-hero-card">
              <span className="hero-stat-val text-purple">{stats.longestStreak || 0}</span>
              <span className="hero-stat-lbl">Longest Streak</span>
            </div>
          </div>

          <div className="stats-section-title">Difficulty Records (Best Time)</div>
          <div className="difficulty-stats-table">
            {['beginner', 'easy', 'medium', 'hard', 'expert', 'master'].map((diff) => {
              const bestTime = stats.bestTimeByDifficulty?.[diff];
              const bestMoves = stats.bestMovesByDifficulty?.[diff];
              return (
                <div key={diff} className="diff-row">
                  <span className="diff-name">{diff.toUpperCase()}</span>
                  <span className="diff-val">
                    {bestTime ? `${Math.floor(bestTime / 60)}m ${bestTime % 60}s` : '—'}
                  </span>
                  <span className="diff-moves">
                    {bestMoves ? `${bestMoves} moves` : '—'}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="privacy-note">
            🛡️ All stats are stored securely on your browser device. No accounts or tracking.
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="nexus-btn btn-secondary full-width" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function SettingsModal({ isOpen, settings, onUpdateSettings, onClearData, onClose }) {
  if (!isOpen || !settings) return null;

  return (
    <div className="nexus-modal-backdrop" role="dialog" aria-modal="true">
      <div className="nexus-modal-card settings-card">
        <div className="modal-header">
          <h3>
            <span className="icon-badge">⚙️</span>
            Nexus Preferences
          </h3>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close dialog">
            ✕
          </button>
        </div>

        <div className="settings-content">
          <label className="settings-toggle-row">
            <div>
              <div className="setting-title">Sound Effects</div>
              <div className="setting-desc">Procedural synthesizer audio when rotating & connecting</div>
            </div>
            <input
              type="checkbox"
              className="nexus-toggle"
              checked={settings.soundEnabled}
              onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
            />
          </label>

          <label className="settings-toggle-row">
            <div>
              <div className="setting-title">Haptic Feedback</div>
              <div className="setting-desc">Light vibration pulses on supported touch devices</div>
            </div>
            <input
              type="checkbox"
              className="nexus-toggle"
              checked={settings.hapticsEnabled}
              onChange={(e) => onUpdateSettings({ hapticsEnabled: e.target.checked })}
            />
          </label>

          <label className="settings-toggle-row">
            <div>
              <div className="setting-title">Reduced Motion</div>
              <div className="setting-desc">Disable rotational transitions and ambient glowing pulses</div>
            </div>
            <input
              type="checkbox"
              className="nexus-toggle"
              checked={settings.reducedMotion}
              onChange={(e) => onUpdateSettings({ reducedMotion: e.target.checked })}
            />
          </label>

          <label className="settings-toggle-row">
            <div>
              <div className="setting-title">Conduit Glow Highlighting</div>
              <div className="setting-desc">Brighten actively energized energy pipelines</div>
            </div>
            <input
              type="checkbox"
              className="nexus-toggle"
              checked={settings.highlightActiveConduits}
              onChange={(e) => onUpdateSettings({ highlightActiveConduits: e.target.checked })}
            />
          </label>

          <div className="settings-danger-zone">
            <button
              type="button"
              className="nexus-btn btn-danger-outline"
              onClick={() => {
                if (window.confirm('Reset all saved local progress, scores, and daily streaks for Nexus?')) {
                  onClearData && onClearData();
                }
              }}
            >
              Reset Local Game Progress
            </button>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="nexus-btn btn-primary full-width" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
