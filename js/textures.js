// 64x64 wall, floor and ceiling textures, painted in code.
// Alpha 255 = lit, alpha 128 = glows.
export const N = 64;
export const TEX = ['planks', 'floorwood', 'ginger', 'carpet', 'metal', 'grate', 'wrapred', 'wrapgreen', 'candy', 'snow', 'ice', 'toxic', 'tile', 'oven', 'shelf', 'strike', 'dental', 'nohoho', 'doorwood', 'doormetal', 'doorred', 'doorgreen', 'doorgold', 'exit', 'stable', 'hay', 'beams', 'lampceil', 'bar', 'log', 'portrait', 'fireplace', 'wanted', 'checker', 'path', 'side'];
export const T = Object.fromEntries(TEX.map((n, i) => [n, i]));

export function makeTextures() {
  const cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const out = new Uint8Array(N * N * 4 * TEX.length);
  let seed = 7, glow = [], noise = 14;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const L = (c, x, y, w, h) => { R(c, x, y, w, h); glow.push([x, y, w, h]); };
  const bevel = (x, y, w, h, base, hi, lo) => { R(base, x, y, w, h); R(hi, x, y, w, 1); R(hi, x, y, 1, h); R(lo, x, y + h - 1, w, 1); R(lo, x + w - 1, y, 1, h); };
  const text = (s, x, y, size, c) => { g.fillStyle = c; g.font = `${size}px "Jersey 10", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  const planks = (cols, vert, n = 4) => { const s = N / n; for (let i = 0; i < n; i++) { const c = cols[i % cols.length]; if (vert) bevel(i * s, 0, s, N, c, '#ffffff22', '#00000066'); else bevel(0, i * s, N, s, c, '#ffffff22', '#00000066'); for (let k = 0; k < 7; k++) { g.fillStyle = '#00000022'; const a = rnd() * N, b = i * s + 2 + rnd() * (s - 4), l = 8 + rnd() * 26; vert ? g.fillRect(b, a, 1, l) : g.fillRect(a, b, l, 1); } const e = (rnd() * N) | 0; if (!vert) { R('#00000066', e, i * s, 1, s); R('#d8b070', e - 3, i * s + 3, 1, 1); R('#d8b070', e + 3, i * s + 3, 1, 1); } } };
  const bricks = (c, m, w = 16, h = 8) => { R(m, 0, 0, N, N); for (let y = 0; y < N; y += h) for (let x = -w; x < N; x += w) bevel(x + ((y / h) & 1 ? w / 2 : 0), y, w - 1, h - 1, c[(rnd() * c.length) | 0], '#ffffff2a', '#00000055'); };
  const door = (c, d, lamp) => { bevel(0, 0, N, N, c, '#ffffff44', '#00000088'); for (const x of [5, 35]) for (const y of [5, 35]) bevel(x, y, 24, 24, d, '#00000066', '#ffffff33'); R('#1a1016', 31, 0, 2, N); L(lamp, 28, 28, 8, 8); R('#ffffff', 30, 30, 2, 2); };
  const poster = (bg, fn) => { planks(['#7a4c2a', '#6d4325', '#835431'], false); bevel(8, 8, 48, 46, bg, '#ffffff66', '#00000066'); R('#c8202a', 30, 6, 4, 4); fn(); for (let i = 0; i < 5; i++) R('#00000018', 8 + rnd() * 40, 8 + rnd() * 40, 8, 5); };
  const P = {
    planks() { planks(['#7a4c2a', '#6d4325', '#835431'], false); },
    floorwood() { planks(['#5d3a22', '#523219', '#654026', '#4b2e19'], false, 8); },
    ginger() { bricks(['#9a5a2a', '#8c4f24', '#a4632f'], '#efe2cc'); for (let i = 0; i < 6; i++) { const c = ['#e23a3a', '#3ab85a', '#f0c040'][i % 3]; R(c, 6 + (i * 23) % 54, 3 + i * 10, 4, 3); } },
    carpet() { noise = 22; R('#7c1420', 0, 0, N, N); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) & 1) R('#8e1a27', i * 8, j * 8, 8, 8); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) R('#c79a3a', i * 16 + 7, j * 16 + 7, 2, 2); },
    metal() { bevel(0, 0, 32, N, '#5c6472', '#8b94a4', '#2a2e38'); bevel(32, 0, 32, 32, '#525a68', '#8b94a4', '#2a2e38'); bevel(32, 32, 32, 32, '#626b7a', '#8b94a4', '#2a2e38'); for (const [x, y] of [[3, 3], [27, 3], [3, 59], [27, 59], [35, 35], [59, 59], [59, 3], [35, 27]]) R('#aab2c0', x, y, 2, 2); for (let i = 0; i < 6; i++) { g.fillStyle = i & 1 ? '#e8b53a' : '#1a1a20'; g.fillRect(32 + i * 6, 25, 6, 5); } R('#7a3a1a55', 8, 20, 2, 40); },
    grate() { R('#23262e', 0, 0, N, N); for (let i = 0; i < 8; i++) { bevel(0, i * 8, N, 5, '#4d5564', '#788294', '#1a1c24'); } for (let i = 0; i < 4; i++) R('#3a404c', i * 16, 0, 2, N); },
    wrapred() { R('#b3202b', 0, 0, N, N); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 16 + (j & 1) * 8, y = j * 16 + 6; R('#f2ede0', x + 3, y, 2, 6); R('#f2ede0', x + 1, y + 2, 6, 2); } R('#d8a838', 0, 0, N, 4); R('#7c121c', 0, 60, N, 4); },
    wrapgreen() { for (let i = 0; i < 8; i++) R(i & 1 ? '#1f7040' : '#2a8a50', i * 8, 0, 8, N); for (let i = 0; i < 9; i++) { const x = (i * 23) % 56, y = (i * 29) % 56; R('#f0c848', x + 2, y, 2, 6); R('#f0c848', x, y + 2, 6, 2); } R('#c8202a', 0, 0, N, 4); R('#10402a', 0, 60, N, 4); },
    candy() { R('#efe8dc', 0, 0, N, N); g.fillStyle = '#c4202c'; for (let i = -2; i < 4; i++) { g.beginPath(); g.moveTo(i * 32, 64); g.lineTo(i * 32 + 16, 64); g.lineTo(i * 32 + 80, 0); g.lineTo(i * 32 + 64, 0); g.fill(); } R('#ffffff66', 6, 0, 3, N); R('#00000044', 54, 0, 10, N); },
    snow() { noise = 9; R('#c4d2e6', 0, 0, N, N); for (let i = 0; i < 40; i++) R(i & 1 ? '#dbe6f4' : '#aebfd8', rnd() * N, rnd() * N, 4 + rnd() * 9, 2); },
    ice() { bricks(['#7fb0d4', '#8fc0e0', '#6fa0c8'], '#c8e6f8', 32, 16); for (let i = 0; i < 8; i++) R('#e8f8ff', rnd() * 60, rnd() * 60, 5, 1); },
    toxic() { noise = 20; R('#3f9a1a', 0, 0, N, N); for (let i = 0; i < 26; i++) { g.fillStyle = ['#7dff3a', '#58c824', '#2f7a14', '#c8ff90'][i % 4]; g.beginPath(); g.arc(rnd() * N, rnd() * N, 2 + rnd() * 6, 0, 7); g.fill(); } glow.push([0, 0, N, N]); },
    tile() { R('#6c7c80', 0, 0, N, N); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) bevel(i * 16, j * 16, 15, 15, (i * 7 + j * 3) % 5 ? '#c3d2cf' : '#a9bab7', '#eef8f4', '#8b9b98'); R('#58c82455', 20, 0, 5, 38); R('#58c82455', 22, 38, 2, 9); R('#7a1a2255', 44, 30, 14, 8); },
    oven() { bricks(['#5a3a34', '#66423a', '#4e322e'], '#2a1c1c'); bevel(10, 14, 44, 40, '#2c2a32', '#6a6874', '#101014'); L('#ff8a2a', 15, 24, 34, 22); L('#ffd23a', 20, 34, 24, 12); L('#fff2a0', 27, 39, 10, 7); for (let i = 0; i < 6; i++) R('#1a1016', 17 + i * 6, 24, 1, 22); L('#ff3a2a', 16, 17, 3, 3); L('#5aff6a', 22, 17, 3, 3); },
    shelf() { R('#3a2416', 0, 0, N, N); const c = ['#e23a3a', '#3a8ae2', '#f0c040', '#3ab85a', '#b05ad0', '#f1ebe0']; for (let j = 0; j < 3; j++) { for (let i = 0; i < 6; i++) { const h = 6 + rnd() * 8; const x = 3 + i * 10; bevel(x, 18 + j * 21 - h, 8, h, c[(rnd() * 6) | 0], '#ffffff55', '#00000055'); if (rnd() > 0.5) R('#26202a', x + 2, 20 + j * 21 - h, 1, 2), R('#26202a', x + 5, 20 + j * 21 - h, 1, 2); } bevel(0, 18 + j * 21, N, 4, '#8a5a33', '#b07a48', '#4a2c16'); } },
    strike() { poster('#f2e6c4', () => { text('ON', 32, 18, 14, '#a3121c'); text('STRIKE', 32, 30, 16, '#a3121c'); R('#26202a', 14, 38, 36, 1); text('LOCAL 1225', 32, 46, 10, '#26202a'); }); },
    dental() { poster('#cfe8f0', () => { text('DENTAL', 32, 18, 14, '#1f5a9a'); text('NOW!', 32, 30, 16, '#1f5a9a'); for (let i = 0; i < 5; i++) bevel(15 + i * 7, 39, 6, 9, i === 3 ? '#5a4a3a' : '#ffffff', '#ffffff', '#9aa8b0'); }); },
    nohoho() { poster('#c8202a', () => { text('NO MORE', 32, 17, 11, '#fffbe0'); text('HO', 20, 30, 15, '#ffd23a'); text('HO', 44, 30, 15, '#ffd23a'); text('HO', 32, 43, 15, '#ffd23a'); g.strokeStyle = '#1a0a10'; g.lineWidth = 3; g.beginPath(); g.moveTo(12, 50); g.lineTo(52, 22); g.stroke(); }); },
    doorwood() { door('#8a5a33', '#6d4325', '#ffd23a'); }, doormetal() { door('#6b7484', '#525a68', '#ffd23a'); },
    doorred() { door('#a8262e', '#801a22', '#ff5a4a'); L('#ff4a4a', 0, 0, N, 3); }, doorgreen() { door('#2a8a44', '#1d6a32', '#7dff7a'); L('#5aff6a', 0, 0, N, 3); }, doorgold() { door('#c89a2a', '#9a741c', '#fff2a0'); L('#ffe14a', 0, 0, N, 3); },
    exit() { bevel(0, 0, N, N, '#2a2430', '#5a5464', '#120c18'); L('#1f7a34', 6, 12, 52, 22); glow.push([6, 12, 52, 22]); text('EXIT', 32, 23, 24, '#eaffea'); for (let i = 0; i < 4; i++) L(['#ff3a2a', '#ffd23a', '#38d0ff', '#5aff6a'][i], 8 + i * 14, 44, 5, 5); },
    stable() { planks(['#6a4428', '#5c3a20', '#744c2e'], true, 4); R('#4a2c16', 0, 26, N, 9); R('#8a5c38', 0, 26, N, 1); for (const x of [6, 24, 40, 56]) R('#aab2c0', x, 29, 2, 2); for (let i = 0; i < 10; i++) R('#d8b048', rnd() * 60, 54 + rnd() * 9, 6, 1); },
    hay() { noise = 26; R('#8f6f2e', 0, 0, N, N); for (let i = 0; i < 90; i++) { g.strokeStyle = ['#d8b048', '#b08a34', '#6d5220', '#e8c868'][i % 4]; g.lineWidth = 1; const x = rnd() * N, y = rnd() * N, a = rnd() * 6.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.stroke(); } },
    beams() { planks(['#3c2616', '#352112'], true, 4); bevel(0, 24, N, 14, '#5d3a22', '#7a5030', '#1c1008'); },
    lampceil() { bevel(0, 0, N, N, '#343844', '#5a6070', '#16181e'); L('#fff0c0', 12, 12, 40, 40); R('#d8b878', 31, 12, 2, 40); glow.push([31, 12, 2, 40]); },
    bar() { R('#2c1a10', 0, 0, N, N); for (let j = 0; j < 2; j++) { for (let i = 0; i < 7; i++) { const x = 3 + i * 9, c = ['#b8651a', '#2f8f3a', '#8a1a2a', '#cfe3ee', '#d8a838'][(rnd() * 5) | 0], y = 8 + j * 30; R(c, x, y + 6, 6, 15); R(c, x + 2, y, 2, 6); R('#ffffff88', x + 1, y + 7, 1, 12); R('#f0e2b8', x + 1, y + 12, 5, 4); } bevel(0, 29 + j * 30, N, 5, '#8a5a33', '#c08a50', '#3a2010'); } },
    log() { for (let i = 0; i < 4; i++) { const g2 = g.createLinearGradient(0, i * 16, 0, i * 16 + 16); g2.addColorStop(0, '#5a3820'); g2.addColorStop(0.35, '#93603a'); g2.addColorStop(1, '#2c1a0e'); g.fillStyle = g2; g.fillRect(0, i * 16, N, 16); R('#e4edf8', 0, i * 16, N, 2); for (let k = 0; k < 4; k++) R('#00000033', rnd() * 50, i * 16 + 4 + rnd() * 9, 12, 1); } },
    portrait() { planks(['#7a4c2a', '#6d4325', '#835431'], false); bevel(12, 6, 40, 50, '#d8a838', '#fff0b0', '#7a5410'); R('#2a3a4a', 16, 10, 32, 42); R('#e79a78', 25, 20, 14, 12); R('#c8202a', 23, 13, 18, 6); R('#f4efe6', 22, 18, 20, 3); R('#f4efe6', 23, 28, 18, 13); R('#c8202a', 18, 41, 28, 11); R('#d8402f', 30, 24, 4, 4); R('#26202a', 27, 23, 2, 2); R('#26202a', 35, 23, 2, 2); R('#5a1a10', 29, 32, 6, 2); g.strokeStyle = '#120c10'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 14); g.lineTo(44, 46); g.moveTo(44, 14); g.lineTo(20, 46); g.stroke(); },
    fireplace() { bricks(['#7c3a30', '#8a443a', '#6c3028'], '#3a2420'); bevel(0, 8, N, 7, '#8a5a33', '#c08a50', '#3a2010'); for (const x of [8, 26, 46]) { R('#c8202a', x, 15, 7, 11); R('#c8202a', x + 3, 23, 8, 5); R('#f4efe6', x, 15, 7, 3); } R('#140a0c', 12, 32, 40, 32); L('#ff6a1a', 18, 46, 28, 18); L('#ffc02a', 23, 51, 18, 13); L('#fff6b0', 28, 57, 8, 7); },
    wanted() { poster('#e8d8b0', () => { text('EMPLOYEE', 32, 16, 10, '#26202a'); text('OF THE YEAR', 32, 24, 9, '#26202a'); R('#cdbb8c', 21, 29, 22, 20); text('?', 32, 39, 22, '#a3121c'); }); },
    checker() { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) bevel(i * 16, j * 16, 16, 16, (i + j) & 1 ? '#c8c2b4' : '#7a2430', '#ffffff33', '#00000033'); },
    path() { noise = 16; R('#8592a8', 0, 0, N, N); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) bevel(i * 16 + (j & 1) * 6 - 4, j * 16, 14, 14, ['#6b7688', '#7a8598', '#606a7c'][(i + j * 2) % 3], '#a8b4c8', '#3c4452'); },
    side() { bevel(0, 0, N, N, '#4a3626', '#7a5c40', '#20140c'); for (let i = 0; i < 4; i++) R('#2c1e12', 0, i * 16 + 14, N, 2); },
  };
  TEX.forEach((name, layer) => {
    glow = []; noise = 14; g.clearRect(0, 0, N, N); P[name]();
    const d = g.getImageData(0, 0, N, N).data, o = layer * N * N * 4;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4, lit = glow.some(r => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]);
      const n = (rnd() - 0.5) * noise;
      for (let k = 0; k < 3; k++) out[o + i + k] = Math.max(0, Math.min(255, Math.round((d[i + k] + n) / 10) * 10));
      out[o + i + 3] = lit ? 128 : 255;
    }
  });
  return out;
}
