/**
 * GamiArc: Prism – Color Fusion
 * Procedural Web Audio API Sound Synthesizer
 *
 * 100% original, copyright-safe, zero external audio assets.
 * Never autoplays before user interaction.
 */

let _ctx = null;
let _enabled = true;
let _volume = 0.7;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!_ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) _ctx = new AC();
    } catch {
      return null;
    }
  }
  return _ctx;
}

function resumeCtx() {
  const ctx = getCtx();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function setPrismAudioEnabled(enabled) {
  _enabled = Boolean(enabled);
}

export function setPrismAudioVolume(vol) {
  _volume = Math.max(0, Math.min(1, Number(vol) || 0.7));
}

function playTone({
  freq = 440,
  endFreq,
  type = 'sine',
  duration = 0.14,
  gain = 0.15,
  attack = 0.008,
  delay = 0,
} = {}) {
  if (!_enabled || _volume <= 0) return;
  const ctx = resumeCtx();
  if (!ctx) return;

  try {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.connect(g);
    g.connect(ctx.destination);

    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }

    const peak = gain * _volume;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peak, start + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export const PrismAudio = {
  select() {
    playTone({ freq: 520, endFreq: 680, type: 'sine', duration: 0.08, gain: 0.11 });
  },
  deselect() {
    playTone({ freq: 440, endFreq: 330, type: 'sine', duration: 0.07, gain: 0.08 });
  },
  invalid() {
    playTone({ freq: 190, endFreq: 140, type: 'triangle', duration: 0.12, gain: 0.12 });
  },
  fuse(tier = 1) {
    const base = tier >= 2 ? 523.25 : 440;
    playTone({ freq: base, type: 'sine', duration: 0.18, gain: 0.14 });
    playTone({ freq: base * 1.25, type: 'triangle', duration: 0.2, gain: 0.1, delay: 0.04 });
    playTone({ freq: base * 1.5, type: 'sine', duration: 0.24, gain: 0.09, delay: 0.08 });
  },
  chain(depth = 1) {
    const root = 523.25 * Math.pow(1.12, Math.min(depth, 6));
    playTone({ freq: root, endFreq: root * 1.25, type: 'sine', duration: 0.2, gain: 0.15 });
    playTone({ freq: root * 1.5, type: 'triangle', duration: 0.22, gain: 0.11, delay: 0.05 });
  },
  unlock() {
    playTone({ freq: 784, type: 'triangle', duration: 0.1, gain: 0.12 });
    playTone({ freq: 1174, type: 'sine', duration: 0.16, gain: 0.11, delay: 0.05 });
  },
  core() {
    playTone({ freq: 330, endFreq: 880, type: 'sine', duration: 0.26, gain: 0.15 });
    playTone({ freq: 660, endFreq: 1320, type: 'triangle', duration: 0.22, gain: 0.08, delay: 0.04 });
  },
  bomb() {
    playTone({ freq: 240, endFreq: 55, type: 'sawtooth', duration: 0.34, gain: 0.16 });
    playTone({ freq: 880, endFreq: 220, type: 'sine', duration: 0.28, gain: 0.11, delay: 0.03 });
  },
  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      playTone({ freq: f, type: 'sine', duration: 0.24, gain: 0.14, delay: idx * 0.085 });
    });
  },
  fail() {
    const notes = [392, 349.23, 293.66];
    notes.forEach((f, idx) => {
      playTone({ freq: f, type: 'triangle', duration: 0.22, gain: 0.11, delay: idx * 0.11 });
    });
  },
};
