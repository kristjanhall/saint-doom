// Every sound is synthesised. Carols are public domain, played as metal and
// rendered to a loop once per song so playback costs nothing on a phone.
let ac, master, sfxBus, musBus, noiseBuf, cur, want, vol = { sfx: 0.8, music: 0.55 };
const cache = {};

export function unlock() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); master = ac.createDynamicsCompressor(); master.connect(ac.destination);
    sfxBus = ac.createGain(); musBus = ac.createGain(); sfxBus.connect(master); musBus.connect(master); setVolume(vol);
    noiseBuf = noise(ac, 1.5); if (want) music(want);
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}
export function setVolume(v) { vol = { ...vol, ...v }; if (ac) { sfxBus.gain.value = vol.sfx * 0.9; musBus.gain.value = vol.music * 0.55; } }
export function pause(p) { if (ac) (p ? ac.suspend() : ac.resume()).catch(() => {}); }
function noise(c, s) { const b = c.createBuffer(1, c.sampleRate * s, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }

function out(pan, v) { const g = ac.createGain(); g.gain.value = v; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(sfxBus); } else g.connect(sfxBus); return g; }
function tone(o, type, f0, f1, t0, len, v, curve) { const t = ac.currentTime + t0, a = ac.createOscillator(), g = ac.createGain(); a.type = type; a.frequency.setValueAtTime(f0, t); a.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); if (curve) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = curve[0]; lg.gain.value = curve[1]; l.connect(lg); lg.connect(a.frequency); l.start(t); l.stop(t + len); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + len); a.connect(g); g.connect(o); a.start(t); a.stop(t + len + 0.02); }
function hiss(o, type, f0, f1, t0, len, v, q = 1) { const t = ac.currentTime + t0, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); s.connect(f); f.connect(g); g.connect(o); s.start(t, Math.random()); s.stop(t + len + 0.02); }
// A voice: buzzy source through two mouth resonances.
function voice(o, f0, f1, t0, len, v, a, b) { const t = ac.currentTime + t0, s = ac.createOscillator(), g = ac.createGain(); s.type = 'sawtooth'; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * 0.18); g.gain.linearRampToValueAtTime(0.0001, t + len); for (const [f, q] of [[a, 5], [b, 8]]) { const k = ac.createBiquadFilter(); k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q; s.connect(k); k.connect(g); } g.connect(o); s.start(t); s.stop(t + len + 0.02); }
const R = (a, b) => a + Math.random() * (b - a);

const FX = {
  punch: o => { hiss(o, 'bandpass', 900, 300, 0, 0.12, 0.7); }, hit: o => { hiss(o, 'lowpass', 1400, 120, 0, 0.16, 1.4); tone(o, 'sine', 150, 45, 0, 0.16, 1); },
  pistol: o => { hiss(o, 'highpass', 2600, 900, 0, 0.09, 0.5); tone(o, 'triangle', 900, 120, 0, 0.09, 0.6); tone(o, 'sine', 2600, 2500, 0.03, 0.35, 0.1); },
  shotgun: o => { hiss(o, 'lowpass', 5200, 180, 0, 0.45, 1.5); tone(o, 'sine', 170, 32, 0, 0.32, 1.3); hiss(o, 'bandpass', 2200, 1800, 0.42, 0.05, 0.5, 4); hiss(o, 'bandpass', 1500, 2400, 0.62, 0.06, 0.6, 4); },
  sleigher: o => { hiss(o, 'lowpass', 4200, 500, 0, 0.08, 0.8); tone(o, 'square', 260, 80, 0, 0.06, 0.35); tone(o, 'sine', R(3000, 3600), 2900, 0, 0.12, 0.09); },
  launcher: o => { tone(o, 'sine', 90, 260, 0, 0.18, 1); hiss(o, 'bandpass', 500, 1600, 0, 0.35, 0.8); }, topper: o => { [523, 659, 784, 1046].forEach((f, i) => tone(o, 'triangle', f, f * 2, i * 0.05, 0.7, 0.3)); tone(o, 'sawtooth', 60, 220, 0, 0.6, 0.5); },
  boom: o => { hiss(o, 'lowpass', 2600, 60, 0, 0.9, 2); tone(o, 'sine', 130, 24, 0, 0.7, 1.6); }, empty: o => tone(o, 'square', 1200, 900, 0, 0.04, 0.2),
  nail: o => { hiss(o, 'highpass', 2000, 4000, 0, 0.07, 0.5); tone(o, 'square', 700, 200, 0, 0.07, 0.2); }, goo: o => { tone(o, 'sine', 200, 700, 0, 0.2, 0.6, [28, 120]); hiss(o, 'bandpass', 600, 1300, 0, 0.2, 0.4, 3); }, splat: o => { hiss(o, 'lowpass', 1800, 200, 0, 0.22, 1); tone(o, 'sine', 320, 60, 0, 0.18, 0.5, [35, 90]); },
  elf: o => { const p = R(0.85, 1.25), n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) voice(o, R(420, 640) * p, R(380, 760) * p, i * 0.1, 0.1, 1.6, R(700, 1100), R(1900, 2700)); },
  elfpain: o => voice(o, R(700, 850), 480, 0, 0.18, 2, 1000, 2600), elfdie: o => { const p = R(0.8, 1.2); voice(o, 900 * p, 180 * p, 0, 0.6, 2.4, 900, 2300); tone(o, 'sine', 2200, 2100, 0.1, 0.4, 0.05); },
  deer: o => { voice(o, 170, 110, 0, 0.5, 2.6, 480, 1300); hiss(o, 'bandpass', 800, 300, 0, 0.4, 0.5, 2); }, deerpain: o => voice(o, 320, 200, 0, 0.22, 2.4, 700, 1700), deerdie: o => { voice(o, 300, 60, 0, 0.9, 3, 600, 1400); hiss(o, 'lowpass', 900, 100, 0.1, 0.6, 0.6); },
  boss: o => { voice(o, 85, 48, 0, 1.3, 5, 320, 900); voice(o, 128, 60, 0, 1.2, 3, 420, 1100); hiss(o, 'lowpass', 500, 90, 0, 1.2, 0.9); },
  hoho: o => { for (let i = 0; i < 3; i++) { voice(o, 118 - i * 7, 84 - i * 5, i * 0.27, 0.23, 5, 430, 850); hiss(o, 'bandpass', 700, 400, i * 0.27, 0.1, 0.35, 2); } }, santapain: o => voice(o, 170, 95, 0, 0.26, 4.5, 560, 1150), santadie: o => { voice(o, 190, 48, 0, 1.4, 6, 480, 950); for (let i = 0; i < 4; i++) tone(o, 'sine', 2300 - i * 200, 2200 - i * 200, 0.7 + i * 0.16, 0.4, 0.12); },
  drink: o => { for (let i = 0; i < 3; i++) tone(o, 'sine', 240, 420, i * 0.13, 0.09, 0.7); voice(o, 95, 70, 0.5, 0.35, 3, 380, 700); }, item: o => { tone(o, 'triangle', 880, 900, 0, 0.12, 0.4); tone(o, 'triangle', 1320, 1330, 0.07, 0.2, 0.35); }, weapon: o => { hiss(o, 'bandpass', 1400, 2400, 0, 0.06, 0.9, 3); hiss(o, 'bandpass', 900, 1700, 0.14, 0.09, 1, 3); tone(o, 'sawtooth', 110, 165, 0.2, 0.4, 0.4); }, key: o => [659, 784, 988, 1318].forEach((f, i) => tone(o, 'triangle', f, f, i * 0.08, 0.3, 0.35)),
  door: o => { tone(o, 'sawtooth', 60, 95, 0, 0.5, 0.35); hiss(o, 'bandpass', 380, 700, 0, 0.5, 0.45, 3); }, locked: o => { tone(o, 'square', 150, 140, 0, 0.1, 0.35); tone(o, 'square', 110, 100, 0.13, 0.16, 0.35); }, secret: o => [523, 622, 740, 880, 1046].forEach((f, i) => tone(o, 'sine', f, f, i * 0.1, 0.5, 0.3)), rage: o => { tone(o, 'sawtooth', 50, 400, 0, 0.7, 0.7); FX.hoho(o); }, fuse: o => hiss(o, 'highpass', 3500, 5000, 0, 0.3, 0.35), stomp: o => { tone(o, 'sine', 95, 30, 0, 0.25, 1.3); hiss(o, 'lowpass', 500, 80, 0, 0.2, 0.7); }, click: o => tone(o, 'square', 420, 300, 0, 0.05, 0.25),
};
const last = {};
export function sfx(name, dist = 0, pan = 0, v = 1) { if (!ac || ac.state !== 'running' || !FX[name]) return; const now = ac.currentTime; if (last[name] && now - last[name] < 0.045) return; last[name] = now; const g = v / (1 + dist * dist * 0.035); if (g > 0.03) FX[name](out(pan, g)); }

// ---- songs ----
// Melody: note names with a length in sixteenths. Riff: one root per step group.
const SONGS = {
  jingle: { bpm: 172, bar: 16, lead: 'Eb5:4 Eb5:4 Eb5:8 Eb5:4 Eb5:4 Eb5:8 Eb5:4 G5:4 C5:6 D5:2 Eb5:16 F5:4 F5:4 F5:6 F5:2 F5:4 Eb5:4 Eb5:4 Eb5:2 Eb5:2 Eb5:4 D5:4 D5:4 Eb5:4 D5:8 G5:8 Eb5:4 Eb5:4 Eb5:8 Eb5:4 Eb5:4 Eb5:8 Eb5:4 G5:4 C5:6 D5:2 Eb5:16 F5:4 F5:4 F5:6 F5:2 F5:4 Eb5:4 Eb5:4 Eb5:2 Eb5:2 G5:4 G5:4 F5:4 D5:4 C5:16', roots: 'C C Ab C F C G G C C Ab C F C G C', chug: 'x.xxx.xxx.xxx.xx', drum: 'double' },
  plum: { bpm: 132, bar: 16, lead: '-:4 G5:2 E5:2 G5:4 F#5:4 D#5:4 E5:4 D5:2 D5:2 D5:4 C#5:2 C#5:2 C#5:4 C5:2 C5:2 C5:4 B4:2 E5:2 C5:2 E5:2 B4:8 -:4 G4:2 E4:2 G4:4 F#4:4 C5:4 B4:4 G5:2 G5:2 G5:4 F#5:2 F#5:2 F#5:4 E5:2 E5:2 E5:4 D#5:2 F#5:2 E5:2 F#5:2 D#5:8', roots: 'E E G C E E E B', chug: 'x..xx.x.x..xx.xx', drum: 'half', rep: 2 },
  godrest: { bpm: 184, bar: 16, lead: '-:12 E4:4 E4:4 B4:4 B4:4 A4:4 G4:4 F#4:4 E4:4 D4:4 E4:4 F#4:4 G4:4 A4:4 B4:12 E4:4 E4:4 B4:4 B4:4 A4:4 G4:4 F#4:4 E4:4 D4:4 E4:4 F#4:4 G4:4 A4:4 B4:12 B4:4 C5:4 A4:4 B4:4 C5:4 D5:4 E5:4 B4:4 A4:4 G4:4 E4:4 F#4:4 G4:4 A4:8 G4:4 A4:4 B4:8 C5:4 B4:4 B4:4 A4:4 G4:4 F#4:4 E4:8 G4:2 F#4:2 E4:4 A4:8 G4:4 A4:4 B4:4 C5:4 D5:4 E5:4 B4:4 A4:4 G4:4 F#4:4 E4:16', roots: 'E E C E B E C E B A G E A G B E A G B E', chug: 'x.xxx.xxx.xxx.xx', drum: 'double' },
  carol: { bpm: 176, bar: 12, lead: 'Bb4:4 A4:2 Bb4:2 G4:4 Bb4:4 A4:2 Bb4:2 G4:4 Bb4:4 A4:2 Bb4:2 G4:4 Bb4:4 A4:2 Bb4:2 G4:4 Bb4:4 A4:2 Bb4:2 G4:4 Bb4:4 A4:2 Bb4:2 G4:4 Bb4:4 A4:2 Bb4:2 G4:4 Bb4:4 A4:2 Bb4:2 G4:4 D5:4 C5:2 D5:2 Bb4:4 D5:4 C5:2 D5:2 Bb4:4 D5:4 C5:2 D5:2 Bb4:4 D5:4 C5:2 D5:2 Bb4:4 G5:4 G5:2 G5:2 F5:2 Eb5:2 D5:4 D5:2 D5:2 C5:2 Bb4:2 C5:4 C5:2 C5:2 D5:2 C5:2 G4:4 G4:2 G4:2 G4:4 D4:2 E4:2 F#4:2 G4:2 A4:2 Bb4:2 C5:2 D5:2 C5:2 Bb4:2 A4:2 G4:2 D4:2 E4:2 F#4:2 G4:2 A4:2 Bb4:2 C5:2 D5:2 C5:2 Bb4:4 A4:2', roots: 'G G F F Eb Eb D D G F Eb D Eb G C G D D D D', chug: 'x.x.xxx.x.xx', drum: 'three' },
  title: { bpm: 96, bar: 12, lead: 'Bb5:4 A5:2 Bb5:2 G5:4 Bb5:4 A5:2 Bb5:2 G5:4 Bb5:4 A5:2 Bb5:2 G5:4 Bb5:4 A5:2 Bb5:2 G5:4 Bb5:4 A5:2 Bb5:2 G5:4 Bb5:4 A5:2 Bb5:2 G5:4 Bb5:4 A5:2 Bb5:2 G5:4 Bb5:4 A5:2 Bb5:2 G5:4', roots: 'G G F F Eb Eb D D', chug: 'x...........', drum: 'bell', bell: true },
};
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freq = n => { const m = /^([A-G])([b#]?)(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };

export async function renderSong(name) {
  const S = SONGS[name], st = 60 / S.bpm / 4, roots = S.roots.split(' '), bars = roots.length, len = bars * S.bar * st, SR = 32000, OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new OC(1, Math.ceil(len * SR), SR), nz = noise(c, 1);
  const drive = c.createWaveShaper(), cv = new Float32Array(512); for (let i = 0; i < 512; i++) cv[i] = Math.tanh((i / 255.5 - 1) * 7); drive.curve = cv;
  const pre = c.createGain(), cab = c.createBiquadFilter(), low = c.createBiquadFilter(), gg = c.createGain(); pre.gain.value = 0.55; cab.type = 'lowpass'; cab.frequency.value = 3000; low.type = 'highpass'; low.frequency.value = 75; gg.gain.value = 0.17; pre.connect(drive); drive.connect(cab); cab.connect(low); low.connect(gg); gg.connect(c.destination);
  const lp = c.createGain(), ls = c.createWaveShaper(), lf = c.createBiquadFilter(), lg = c.createGain(), dl = c.createDelay(1), fb = c.createGain(); ls.curve = cv; lp.gain.value = 0.35; lf.type = 'lowpass'; lf.frequency.value = 3600; lg.gain.value = S.bell ? 0.2 : 0.12; lp.connect(ls); ls.connect(lf); lf.connect(lg); lg.connect(c.destination); dl.delayTime.value = st * 3; fb.gain.value = 0.3; lg.connect(dl); dl.connect(fb); fb.connect(c.destination);
  const note = (to, type, f, t, d, v, rel = 0.02) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.setValueAtTime(v, t + Math.max(0.005, d - rel)); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(to); o.start(t); o.stop(t + d + 0.01); };
  const ping = (f, t, d, v) => { for (const [m, a] of [[1, 1], [2.76, 0.4], [5.4, 0.2]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(v * a, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d / m); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d); } };
  const hit = (type, f, t, d, v) => { const s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); s.buffer = nz; k.type = type; k.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(k); k.connect(g); g.connect(c.destination); s.start(t, Math.random() * 0.4); s.stop(t + d); };
  const kick = (t, v = 0.75) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.09); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.17); hit('highpass', 3000, t, 0.02, v * 0.25); };
  const snare = t => { hit('bandpass', 1900, t, 0.17, 0.75); hit('lowpass', 420, t, 0.09, 0.6); };
  roots.forEach((r, b) => {
    const t0 = b * S.bar * st; let f = freq(r + '2'); if (f > 105) f /= 2;
    if (S.bell) { note(c.destination, 'sine', f, t0, S.bar * st, 0.16, 0.5); note(c.destination, 'triangle', f * 1.5, t0, S.bar * st, 0.05, 0.5); ping(f * 8, t0, 2, 0.05); return; }
    for (let i = 0; i < S.bar; i++) if (S.chug[i] === 'x') { let n = 1; const open = i === 0 || i === S.bar - 4; while (open && n < 3 && S.chug[i + n] === '.') n++; const t = t0 + i * st, d = st * (open ? n : 0.8); for (const m of [1, 1.004, 1.498, open ? 2 : 1]) note(pre, 'sawtooth', f * m, t, d, 0.24); note(c.destination, 'triangle', f, t, d, 0.2); }
    for (let i = 0; i < S.bar; i++) { const t = t0 + i * st; if (S.drum === 'three') { if (i % 2 === 0) hit('highpass', 7500, t, 0.05, 0.13); if (i % 12 === 0 || i === 6 || i === 7 || i === 10) kick(t); if (i === 4 || i === 8) snare(t); } else if (S.drum === 'half') { if (i % 2 === 0) hit('highpass', 7500, t, 0.05, 0.13); if ([0, 3, 6, 10, 11, 14].includes(i)) kick(t); if (i === 8) snare(t); } else { if (i % 4 === 0) hit('highpass', 6000, t, 0.09, 0.18); if (i % 2 === 0 || (b % 4 === 3 && i > 11)) kick(t, 0.6); if (i % 8 === 4) snare(t); } }
    if (b % 4 === 0) hit('highpass', 4200, t0, 0.9, 0.3);
    if (b % 2 === 0) for (let i = 0; i < 4; i++) hit('highpass', 9500, t0 + i * st * 2, 0.06, 0.1);
  });
  let t = 0; const seq = S.lead.split(' '); for (let r = 0; r < (S.rep || 1); r++) for (const n of seq) { const [p, l] = n.split(':'), d = l * st; if (p !== '-' && t < len - 0.01) { const f = freq(p); if (S.bell) ping(f, t, 1.8, 0.13); else { note(lp, 'sawtooth', f, t, d * 0.94, 0.5); note(lp, 'sawtooth', f * 1.006, t, d * 0.94, 0.4); ping(f * 2, t, 0.7, 0.05); } } t += d; }
  return c.startRendering();
}
export async function music(name) {
  want = name; if (!ac) return;
  if (cur && cur.name === name) return;
  if (cur) { const c = cur; cur = null; c.g.gain.linearRampToValueAtTime(0, ac.currentTime + 0.5); c.s.stop(ac.currentTime + 0.6); }
  if (!name) return;
  try { const b = await (cache[name] = cache[name] || renderSong(name)); if (want !== name || cur) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = 1; s.connect(g); g.connect(musBus); s.start(); cur = { name, s, g }; } catch (e) { console.warn('music', e); }
}
