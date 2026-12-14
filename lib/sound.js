// Tiny opt-in sound layer, synthesized with WebAudio (no files). Off by default,
// like the "Sound" toggle on aotpcafe.com.
let ctx = null;
let on = false;
const subs = new Set();
let lastAt = 0;

export const sound = {
  get on() { return on; },
  toggle() {
    on = !on;
    if (on && !ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { on = false; } }
    if (on && ctx?.state === 'suspended') ctx.resume();
    subs.forEach((f) => f(on));
    if (on) this.play('pop');
    return on;
  },
  subscribe(f) { subs.add(f); return () => subs.delete(f); },
  play(kind, strength = 1) {
    if (on && (kind === 'pop' || kind === 'stamp' || kind === 'chime')) { try { navigator.vibrate?.(kind === 'chime' ? [12, 40, 12] : 10); } catch {} }
    if (!on || !ctx) return;
    const now = ctx.currentTime;
    if (kind === 'thud' && now - lastAt < 0.05) return;
    lastAt = now;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    const v = Math.min(1, strength) * 0.12;
    const set = { pop: ['sine', 660, 990, 0.12], thud: ['triangle', 180, 90, 0.12], stamp: ['square', 420, 210, 0.09], flip: ['sine', 520, 1040, 0.25], tick: ['sine', 1200, 1200, 0.03], chime: ['triangle', 880, 1320, 0.4] }[kind] || ['sine', 600, 600, 0.1];
    o.type = set[0];
    o.frequency.setValueAtTime(set[1], now);
    o.frequency.exponentialRampToValueAtTime(set[2], now + set[3]);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(Math.max(0.002, v), now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + set[3]);
    o.start(now); o.stop(now + set[3] + 0.02);
  },
};
