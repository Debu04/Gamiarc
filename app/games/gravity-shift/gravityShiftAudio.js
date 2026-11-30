/**
 * Gravity Shift – GamiArc Original
 * Audio System — procedural Web Audio API tones, no external files required.
 */

let _ctx = null;
let _enabled = true;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!_ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) _ctx = new AC();
    } catch (e) {}
  }
  return _ctx;
}

function resumeCtx() {
  const ctx = getCtx();
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setAudioEnabled(enabled) {
  _enabled = enabled;
}

function playTone({ freq = 440, type = 'sine', duration = 0.1, gain = 0.15, startFreq, endFreq, attack = 0.01, decay = 0.05 } = {}) {
  if (!_enabled) return;
  const ctx = resumeCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.type = type;
    const now = ctx.currentTime;
    if (startFreq !== undefined && endFreq !== undefined) {
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    } else {
      osc.frequency.setValueAtTime(freq, now);
    }

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(gain, now + attack);
    gainNode.gain.linearRampToValueAtTime(0, now + duration - decay);

    osc.start(now);
    osc.stop(now + duration);
  } catch (e) {}
}

export const GravityShiftAudio = {
  gravityShift() {
    playTone({ type: 'sawtooth', startFreq: 220, endFreq: 440, duration: 0.12, gain: 0.1, attack: 0.005 });
  },
  collect() {
    playTone({ freq: 880, type: 'sine', duration: 0.08, gain: 0.12, attack: 0.005 });
    setTimeout(() => playTone({ freq: 1100, type: 'sine', duration: 0.08, gain: 0.1, attack: 0.005 }), 60);
  },
  win() {
    [0, 80, 160, 260].forEach((delay, i) => {
      const freqs = [523, 659, 784, 1047];
      setTimeout(() => playTone({ freq: freqs[i], type: 'sine', duration: 0.2, gain: 0.14, attack: 0.01 }), delay);
    });
  },
  die() {
    playTone({ type: 'sawtooth', startFreq: 440, endFreq: 110, duration: 0.3, gain: 0.15, attack: 0.005 });
  },
  switchActivate() {
    playTone({ freq: 660, type: 'square', duration: 0.07, gain: 0.08, attack: 0.005 });
  },
  blockMove() {
    playTone({ freq: 180, type: 'triangle', duration: 0.08, gain: 0.07, attack: 0.005 });
  },
  pause() {
    playTone({ freq: 300, type: 'sine', duration: 0.08, gain: 0.07 });
  },
  resume() {
    playTone({ freq: 400, type: 'sine', duration: 0.08, gain: 0.07 });
  },
  uiClick() {
    playTone({ freq: 440, type: 'sine', duration: 0.05, gain: 0.06, attack: 0.002 });
  },
  chapterComplete() {
    [0, 100, 200, 350, 500].forEach((delay, i) => {
      const freqs = [523, 659, 784, 1047, 1319];
      setTimeout(() => playTone({ freq: freqs[i], type: 'sine', duration: 0.25, gain: 0.13, attack: 0.01 }), delay);
    });
  },
};
