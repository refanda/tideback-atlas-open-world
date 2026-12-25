// Tiny WebAudio synth: bell chimes, scooter putt, sea wash, victory arpeggio.
let ctx = null;
export function unlockAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type = 'sine', vol = 0.16, when = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  const t0 = ctx.currentTime + when;
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dur + 0.05);
}
export function playBell(n) { tone(660 + n * 220, 1.4, 'sine', 0.22); tone(1320 + n * 440, 1.0, 'sine', 0.1, 0.02); }
export function playNote() { tone(880 + Math.random() * 440, 0.35, 'triangle', 0.14); }
export function playScooter() { tone(90, 0.18, 'sawtooth', 0.05); tone(120, 0.14, 'sawtooth', 0.04, 0.08); }
export function playHurt() { tone(180, 0.25, 'square', 0.1); }
export function playVictory() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.7, 'triangle', 0.18, i * 0.16)); }
