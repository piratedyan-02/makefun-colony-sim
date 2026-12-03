// Synthesised sound, no assets: a soft dawn chime, chop and hammer taps, a coin
// clink when a load is stored, and a win/lose jingle. Created lazily on the first
// user gesture.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      return true;
    } catch {
      return false;
    }
  }

  function beep(freq, when, dur, vol, type = 'sine') {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime + when);
    gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + dur + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    chop() {
      if (!ensure() || muted) return;
      beep(180, 0, 0.07, 0.08, 'triangle');
      beep(90, 0, 0.05, 0.06, 'square');
    },
    hammer() {
      if (!ensure() || muted) return;
      beep(320, 0, 0.06, 0.07, 'square');
    },
    coin() {
      if (!ensure() || muted) return;
      beep(1320, 0, 0.1, 0.06);
      beep(1760, 0.08, 0.14, 0.05);
    },
    dawn() {
      if (!ensure() || muted) return;
      [523, 659, 784].forEach((f, i) => beep(f, i * 0.12, 0.3, 0.07));
    },
    finish(won) {
      if (!ensure() || muted) return;
      if (won) [523, 659, 784, 1047].forEach((f, i) => beep(f, i * 0.14, 0.25, 0.1));
      else [392, 330, 262].forEach((f, i) => beep(f, i * 0.2, 0.3, 0.09));
    },
  };
}
