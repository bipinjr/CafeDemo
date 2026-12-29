// The cafe's sound, made in the browser: low chatter, warm chords, a cup now and then. No files.
let c, out, timer, playing = false;
const noise = s => { const b = c.createBuffer(1, c.sampleRate * s, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; } return b; };
function build() {
  c = new AudioContext(); out = c.createGain(); out.gain.value = 0; out.connect(c.destination);
  const n = c.createBufferSource(); n.buffer = noise(6); n.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .5; const g = c.createGain(); g.gain.value = .16; const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .13; lg.gain.value = .05; lfo.connect(lg).connect(g.gain); lfo.start(); n.connect(f).connect(g).connect(out); n.start();
}
const CH = [[196, 246.9, 293.7, 370], [164.8, 246.9, 293.7, 392], [220, 261.6, 329.6, 392], [146.8, 220, 261.6, 370]]; let i = 0;
function chord() { const t = c.currentTime + .05, f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.connect(out); for (const [q, h] of CH[i++ % 4].entries()) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = h; o.detune.value = Math.sin(i + q) * 6; g.gain.setValueAtTime(0, t + q * .05); g.gain.linearRampToValueAtTime(.05, t + .1 + q * .05); g.gain.exponentialRampToValueAtTime(.0006, t + 3.8); o.connect(g).connect(f); o.start(t); o.stop(t + 4); }
  if (Math.random() < .5) { const o = c.createOscillator(), g = c.createGain(), s = t + 1 + Math.random() * 2; o.frequency.value = 2300 + Math.random() * 900; g.gain.setValueAtTime(.018, s); g.gain.exponentialRampToValueAtTime(.0002, s + .35); o.connect(g).connect(out); o.start(s); o.stop(s + .4); } }
export function on() { if (!c) build(); c.resume(); playing = true; out.gain.linearRampToValueAtTime(.8, c.currentTime + 1.5); clearInterval(timer); chord(); timer = setInterval(() => document.hidden || chord(), 3600); document.querySelectorAll('[data-sound]').forEach(b => { b.textContent = 'Sound on'; b.setAttribute('aria-pressed', true); }); }
export function toggle() { if (!playing) { on(); return true; } playing = false; clearInterval(timer); out.gain.cancelScheduledValues(c.currentTime); out.gain.setTargetAtTime(0, c.currentTime, .2); return false; }
document.addEventListener('visibilitychange', () => { if (c) document.hidden ? c.suspend() : playing && c.resume(); });
