import { Model, render } from './model.js';

const SKIN = '#e8a87c', SKIN2 = '#c97f5c', RED = '#c8202a', WHITE = '#f1ebe0', BLACK = '#26202a', GOLD = '#e8b53a',
  STEEL = '#8f98a6', DARK = '#454754', WOOD = '#8a5a33', TOXIC = '#7dff3a', BLOOD = '#a3121c', GREEN = '#2f8f3a';

// ---------- elves ----------
const ELF = {
  picket: { coat: '#2f8f3a', trim: '#e04848', hat: '#c8202a', sock: '#e9e2d0', sock2: '#c8202a', eye: '#ffe14a' },
  nailer: { coat: '#2d5fb0', trim: '#f0c040', hat: '#2d5fb0', sock: '#e9e2d0', sock2: '#2d5fb0', eye: '#ff5a2a' },
  bomber: { coat: '#c8202a', trim: '#f1ebe0', hat: '#6b2a86', sock: '#f0c040', sock2: '#6b2a86', eye: '#ff3a3a' },
  foreman: { coat: '#d9791e', trim: '#ffe14a', hat: '#f2c521', sock: '#454754', sock2: '#6a6d7c', eye: '#ff4020' },
};

function elf(M, type, P) {
  const C = ELF[type], big = type === 'foreman', s = P.swing || 0;
  M.push();
  if (P.fall) { M.at(0, 0.1 * P.fall, 0).rz(P.fall * 1.5).at(P.fall * 0.05, 0, 0); }
  M.at(0, P.bob || 0, 0).rx(P.lean || 0);
  const w = big ? 1.45 : 1;
  // legs and curled boots
  for (const k of [-1, 1]) {
    const f = s * k * 0.13, lift = Math.max(0, s * k) * 0.05;
    M.tube(k * 0.075 * w, 0.32, 0, k * 0.085 * w, 0.09 + lift, f, 0.052 * w, 0.045 * w, C.sock, { c2: C.sock2, f: 6 });
    M.ell(k * 0.09 * w, 0.045 + lift, f + 0.045, 0.055 * w, 0.045, 0.1, big ? '#5b3a22' : '#7a4a20');
    M.tube(k * 0.09 * w, 0.05 + lift, f + 0.13, k * 0.09 * w, 0.12 + lift, f + 0.17, 0.03, 0.015, '#7a4a20');
    M.ball(k * 0.09 * w, 0.14 + lift, f + 0.165, 0.024, GOLD, { spec: 0.8 });
  }
  // body
  M.ell(0, 0.43, 0, 0.15 * w, 0.17, 0.12 * w, C.coat);
  M.cone(0, 0.36, 0, 0.18 * w, 0.12, C.coat, { r2: 0.15 * w });
  M.cyl(0, 0.36, 0, 0.158 * w, 0.022, BLACK, { r2: 0.128 * w });
  M.box(0, 0.36, 0.13 * w, 0.032, 0.028, 0.01, GOLD, { spec: 0.6 });
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; M.cone(Math.sin(a) * 0.09, 0.55, Math.cos(a) * 0.08, 0.05, 0.045, C.trim, { rx: Math.cos(a) * 2, rz: -Math.sin(a) * 2 }); }
  if (big) { // hi-vis stripes and beer belly
    M.ell(0, 0.41, 0.07, 0.17, 0.13, 0.12, C.coat, { c2: C.trim, f: 2.2 });
  }
  if (type === 'bomber') for (let i = -1; i < 2; i++) { // festive dynamite vest
    M.cyl(i * 0.065, 0.45, 0.125 - Math.abs(i) * 0.02, 0.028, 0.065, '#ff3b30', { c2: WHITE, f: 3 });
    M.tube(i * 0.065, 0.52, 0.12, i * 0.03, 0.57, 0.14, 0.008, 0.006, '#ffcf4a', { glow: true });
  }
  // head
  M.push().at(0, 0.7, 0.01).rz(P.tilt || 0).rx(P.nod || 0);
  if (!P.headless) {
    M.ell(0, 0, 0, 0.165, 0.155, 0.145, SKIN);
    M.ell(0, -0.07, 0.03, 0.12, 0.09, 0.11, SKIN);
    for (const k of [-1, 1]) {
      M.cone(k * 0.23, 0.05, -0.01, 0.045, 0.12, SKIN2, { rz: -k * 1.2 });
      M.ell(k * 0.062, 0.02, 0.125, 0.042, 0.038, 0.025, C.eye, { glow: !P.dead });
      if (!P.dead) M.ball(k * 0.055, 0.015, 0.148, 0.014, '#200808');
      else M.box(k * 0.062, 0.02, 0.15, 0.035, 0.008, 0.005, '#200808', { rz: 0.7 });
      M.box(k * 0.066, 0.072, 0.135, 0.052, 0.014, 0.02, big ? '#b5651d' : '#6b3a1c', { rz: k * 0.42 });
      M.ball(k * 0.1, -0.045, 0.1, 0.035, '#e07a62');
    }
    M.ell(0, -0.02, 0.16, 0.034, 0.03, 0.05, '#e58368');
    const mo = P.mouth || 0.5;
    M.ell(0, -0.092, 0.118, 0.07, 0.016 + mo * 0.034, 0.03, '#3a0a10');
    M.box(0, -0.077, 0.143, 0.045, 0.009, 0.007, '#f4eecb');
    if (big) { M.ell(-0.05, -0.058, 0.15, 0.06, 0.022, 0.025, '#b5651d', { rz: 0.3 }); M.ell(0.05, -0.058, 0.15, 0.06, 0.022, 0.025, '#b5651d', { rz: -0.3 }); }
    if (type === 'nailer') { M.cyl(0, 0.085, 0, 0.17, 0.018, BLACK, { r2: 0.15 }); for (const k of [-1, 1]) M.ell(k * 0.062, 0.1, 0.13, 0.045, 0.038, 0.03, '#58e0ff', { spec: 0.9 }); }
    if (P.hurt) M.ell(0.05, 0.1, 0.1, 0.06, 0.03, 0.05, BLOOD);
    // hat
    if (big) {
      M.ell(0, 0.09, 0, 0.18, 0.13, 0.17, C.hat, { spec: 0.6 }); M.cyl(0, 0.08, 0.03, 0.2, 0.012, C.hat, { r2: 0.21 });
      M.box(0, 0.17, 0, 0.02, 0.05, 0.14, '#d8a515');
    } else {
      M.cyl(0, 0.1, 0, 0.158, 0.032, C.trim === WHITE ? '#f0c040' : WHITE, { r2: 0.142 });
      const hx = P.hat || 0.06;
      M.tube(0, 0.12, 0, hx * 0.6, 0.27, -0.02, 0.135, 0.075, C.hat);
      M.tube(hx * 0.6, 0.27, -0.02, hx * 2.6, 0.35, -0.03, 0.07, 0.025, C.hat);
      M.ball(hx * 2.9, 0.34, -0.03, 0.038, type === 'bomber' ? '#ff7a2a' : GOLD, { spec: 0.8, glow: type === 'bomber' });
    }
  } else {
    M.cyl(0, -0.12, 0, 0.05, 0.03, BLOOD); for (let i = 0; i < 5; i++) M.ball(Math.sin(i * 2) * 0.06, -0.08 + (i % 3) * 0.05, Math.cos(i * 2) * 0.05, 0.028, '#d11a26');
  }
  M.pop();
  // arms
  const arm = (k, hx, hy, hz) => {
    const sx = k * 0.15 * w, sy = 0.52, ex = (sx + hx) / 2 + k * 0.05, ey = (sy + hy) / 2 - 0.05, ez = hz / 2;
    M.tube(sx, sy, 0, ex, ey, ez, 0.055 * w, 0.045 * w, C.coat);
    M.tube(ex, ey, ez, hx, hy, hz, 0.045 * w, 0.036 * w, C.coat);
    M.cyl(hx, hy, hz, 0.05 * w, 0.015, C.trim);
    M.ball(hx, hy, hz + 0.02, 0.048 * w, '#efe6d2');
  };
  const at = P.attack || 0;
  if (type === 'picket') {
    const hx = 0.24, hy = 0.42 + at * 0.36, hz = 0.12 + at * 0.02;
    arm(1, hx, hy, hz); arm(-1, -0.2, 0.36 + s * 0.05 + (P.fall ? 0 : at * 0.2), 0.1 - s * 0.08);
    if (!P.drop) {
      M.push().at(hx, hy, hz).rx(at < 0 ? 1.3 : 0.12 - at * 0.5).rz(-0.12);
      M.cyl(0, 0.12, 0, 0.018, 0.34, WOOD);
      M.box(0, 0.46, 0.02, 0.19, 0.13, 0.014, WHITE);
      M.box(0, 0.52, 0.036, 0.15, 0.016, 0.003, RED); M.box(-0.03, 0.465, 0.036, 0.12, 0.016, 0.003, RED); M.box(0.01, 0.41, 0.036, 0.14, 0.016, 0.003, RED);
      M.pop();
    }
  } else if (type === 'nailer') {
    const hy = 0.4 + at * 0.09;
    arm(1, 0.13, hy, 0.17 + at * 0.05); arm(-1, -0.05, hy - 0.02, 0.21 + at * 0.05);
    M.push().at(0.07, hy + 0.03, 0.2 + at * 0.05);
    M.box(0, 0, 0, 0.045, 0.05, 0.13, '#e0a820'); M.box(0, -0.07, -0.03, 0.03, 0.06, 0.035, DARK); M.cyl(0, 0.0, 0.17, 0.022, 0.05, STEEL, { rx: 1.57, spec: 0.8 });
    M.cyl(0, -0.05, 0.06, 0.05, 0.03, STEEL, { rz: 1.57 });
    if (at > 0.8) { M.ball(0, 0, 0.25, 0.05, '#fff2a0', { glow: true }); M.ball(0, 0, 0.3, 0.03, '#ff9a2a', { glow: true }); }
    M.pop();
  } else if (type === 'bomber') {
    arm(1, 0.17, 0.62 + s * 0.04, 0.13); arm(-1, -0.17, 0.62 - s * 0.04, 0.13);
    if (!P.drop) {
      M.box(0, 0.98 + s * 0.02, 0.08, 0.17, 0.13, 0.13, '#2fa04a'); M.box(0, 0.98 + s * 0.02, 0.08, 0.035, 0.133, 0.133, GOLD); M.box(0, 0.98 + s * 0.02, 0.08, 0.173, 0.133, 0.03, GOLD);
      M.ball(-0.06, 1.14, 0.08, 0.05, GOLD); M.ball(0.06, 1.14, 0.08, 0.05, GOLD); M.ball(0.02, 1.2, 0.08, 0.035, P.swing > 0 ? '#ffffff' : '#ff7a2a', { glow: true });
      for (const k of [-1, 1]) M.tube(k * 0.17, 0.62, 0.13, k * 0.16, 0.86, 0.1, 0.045, 0.045, SKIN);
    }
  } else {
    const hx = 0.32, hy = 0.42 + at * 0.45, hz = 0.12;
    arm(1, hx, hy, hz); arm(-1, -0.32, 0.36 - s * 0.04, 0.12 + s * 0.06);
    if (!P.drop) {
      M.push().at(hx, hy, hz).rx(0.15 - at * 0.3).rz(-0.15);
      M.cyl(0, 0.16, 0, 0.038, 0.4, WHITE, { c2: RED, f: 3.5, tw: 0.4 });
      M.tube(0, 0.55, 0, -0.08, 0.66, 0, 0.042, 0.042, RED); M.tube(-0.08, 0.66, 0, -0.18, 0.6, 0, 0.042, 0.042, WHITE);
      M.pop();
    }
  }
  M.pop();
}

// ---------- reindeer ----------
function deer(M, type, P) {
  const boss = type === 'rudolph', spit = type === 'spitter', s = P.swing || 0;
  const fur = boss ? '#40302e' : spit ? '#7d7466' : '#8b5a34', fur2 = boss ? '#5c4038' : spit ? '#a39a82' : '#b98352', horn = boss ? '#d6c7a6' : '#cdb48a';
  M.push();
  if (P.fall) M.at(0, 0.16 * P.fall, 0).rz(P.fall * 1.45).at(0, -0.12 * P.fall, 0);
  M.at(0, P.bob || 0, 0);
  if (P.rear) M.at(0, 0.38, -0.25).rx(-P.rear * 0.5).at(0, -0.38, 0.25);
  for (const kx of [-1, 1]) for (const kz of [-1, 1]) {
    let f = s * kx * kz * 0.15, l = Math.max(0, s * kx * kz) * 0.07;
    if (P.rear && kz > 0) { f = 0.16; l = 0.14; }
    const x = kx * 0.11, z = kz * 0.24;
    M.tube(x, 0.42, z, x, 0.23 + l, z + f * 0.4 - 0.02, 0.06, 0.04, fur);
    M.tube(x, 0.23 + l, z + f * 0.4 - 0.02, x, 0.05 + l, z + f, 0.036, 0.028, fur);
    M.cyl(x, 0.03 + l, z + f + 0.01, 0.038, 0.032, '#1c1418');
  }
  M.ell(0, 0.5, 0, 0.17, 0.17, 0.36, fur); M.ell(0, 0.43, 0.02, spit ? 0.21 : 0.13, spit ? 0.2 : 0.13, 0.28, fur2);
  if (spit) for (let i = 0; i < 9; i++) M.ball(Math.sin(i * 2.4) * 0.18, 0.46 + Math.cos(i * 1.9) * 0.13, 0.22 - i * 0.055, 0.035 + (i % 3) * 0.012, TOXIC, { glow: true });
  // harness
  M.cyl(0, 0.5, 0.13, 0.182, 0.03, RED, { rx: 1.57, r2: 0.182 });
  for (let i = -2; i < 3; i++) M.ball(Math.sin(i * 0.6) * 0.185, 0.5 - Math.cos(i * 0.6) * 0.18 + 0.02, 0.17, 0.026, GOLD, { spec: 0.8 });
  M.ell(0, 0.58, -0.36, 0.05, 0.07, 0.05, WHITE);
  // neck, head
  M.tube(0, 0.56, 0.25, 0, 0.8, 0.38, 0.12, 0.085, fur); M.ell(0, 0.6, 0.35, 0.09, 0.13, 0.07, fur2);
  M.push().at(0, 0.86, 0.42).rx((P.nod || 0) + 0.12).rz(P.tilt || 0);
  M.ell(0, 0, 0, 0.1, 0.1, 0.12, fur);
  M.tube(0, -0.015, 0.06, 0, -0.045, 0.21, 0.08, 0.055, fur2);
  const mo = P.mouth || 0.3;
  M.push().at(0, -0.06, 0.08).rx(0.25 + mo * 0.6);
  M.tube(0, 0, 0, 0, -0.02, 0.12, 0.045, 0.035, fur2); for (let i = -1; i < 2; i++) M.cone(i * 0.025, 0.025, 0.13, 0.012, 0.025, '#fffbe0');
  M.pop();
  for (let i = -2; i < 3; i++) M.cone(i * 0.022, -0.1, 0.22 - Math.abs(i) * 0.012, 0.012, 0.026, '#fffbe0', { rx: 3.14 });
  if (!boss) for (let i = 0; i < 6; i++) M.ball(Math.sin(i * 2.1) * 0.05, -0.115 - (i % 3) * 0.035, 0.17 + Math.cos(i * 3) * 0.04, 0.024, i & 1 ? '#c8ffa0' : TOXIC, { glow: true });
  if (boss) { M.ball(0, -0.025, 0.28, 0.068, '#ff2a1a', { glow: true }); M.ball(-0.018, 0.0, 0.335, 0.022, '#ffd0c0', { glow: true }); }
  else M.ell(0, -0.02, 0.265, 0.04, 0.032, 0.025, '#1c1418');
  for (const k of [-1, 1]) {
    M.ball(k * 0.07, 0.035, 0.085, 0.03, boss ? '#ff5a2a' : TOXIC, { glow: !P.dead });
    M.box(k * 0.07, 0.075, 0.09, 0.035, 0.012, 0.025, '#2a1812', { rz: k * 0.5 });
    M.ell(k * 0.14, 0.05, -0.02, 0.07, 0.032, 0.022, fur, { rz: k * 0.4 });
    // antlers
    const A = (x1, y1, z1, x2, y2, z2, r) => M.tube(k * x1, y1, z1, k * x2, y2, z2, r, r * 0.65, horn);
    A(0.045, 0.08, -0.02, 0.13, 0.22, -0.05, 0.022); A(0.13, 0.22, -0.05, 0.25, 0.32, -0.02, 0.018); A(0.25, 0.32, -0.02, 0.27, 0.46, 0.02, 0.015);
    A(0.13, 0.22, -0.05, 0.12, 0.36, 0.0, 0.015); A(0.2, 0.28, -0.03, 0.2, 0.41, 0.03, 0.013); A(0.25, 0.32, -0.02, 0.35, 0.37, 0.02, 0.013); A(0.08, 0.14, -0.02, 0.1, 0.17, 0.1, 0.014);
    if (boss) { A(0.27, 0.46, 0.02, 0.36, 0.55, 0.06, 0.013); M.ball(k * 0.27, 0.44, 0.02, 0.022, '#ff3a2a', { glow: true }); M.ball(k * 0.12, 0.35, 0.0, 0.022, '#38d0ff', { glow: true }); M.ball(k * 0.2, 0.4, 0.03, 0.02, '#ffd23a', { glow: true }); }
  }
  M.pop();
  if (boss) for (let i = 0; i < 6; i++) { M.box(0.13, 0.62 - i * 0.02, 0.18 - i * 0.07, 0.045, 0.006, 0.01, '#d9b8b0', { rz: -0.8 }); M.cone(0, 0.68, 0.22 - i * 0.09, 0.03, 0.05, '#141016'); }
  M.pop();
}

// ---------- the Nutcracker: a strike-breaking parade float gone rogue ----------
function nutcracker(M, P) {
  const s = P.swing || 0, at = P.attack || 0;
  M.push();
  if (P.fall) M.at(0, 0.18 * P.fall, 0).rz(P.fall * 1.45);
  M.at(0, (P.bob || 0) - 0, 0).rz(s * 0.04);
  for (const k of [-1, 1]) {
    const l = Math.max(0, s * k) * 0.09;
    M.box(k * 0.13, 0.05 + l, 0.04, 0.095, 0.05, 0.14, BLACK, { spec: 0.4 }); M.cyl(k * 0.13, 0.24 + l, 0, 0.08, 0.17, '#2a4a9a'); M.cyl(k * 0.13, 0.24 + l, 0, 0.083, 0.02, GOLD);
    M.ball(k * 0.13, 0.42, 0, 0.08, STEEL, { spec: 0.6 });
  }
  M.cyl(0, 0.68, 0, 0.27, 0.26, RED, { r2: 0.2, spec: 0.15 }); M.cyl(0, 0.46, 0, 0.29, 0.045, BLACK, { r2: 0.22 }); M.box(0, 0.46, 0.22, 0.07, 0.05, 0.02, GOLD, { spec: 0.8 });
  for (let i = 0; i < 3; i++) { M.box(0, 0.58 + i * 0.12, 0.2, 0.17, 0.014, 0.012, GOLD); for (const k of [-1, 1]) M.ball(k * 0.17, 0.58 + i * 0.12, 0.17, 0.028, GOLD, { spec: 0.8 }); }
  // head with an actual working jaw
  M.box(0, 1.1, 0, 0.18, 0.17, 0.15, '#f0c49a');
  M.box(0, 1.03, 0.14, 0.12, 0.05, 0.025, '#f6f2e0'); for (let i = -2; i < 3; i++) M.box(i * 0.045, 1.03, 0.166, 0.004, 0.05, 0.003, BLACK);
  M.box(0, 0.93 - at * 0.05, 0.13, 0.125, 0.05, 0.06, '#e2a878'); M.box(0, 0.85 - at * 0.05, 0.13, 0.08, 0.09, 0.04, WHITE);
  if (at) M.box(0, 0.985, 0.13, 0.11, 0.02, 0.05, '#ff8a2a', { glow: true });
  for (const k of [-1, 1]) {
    M.ell(k * 0.08, 1.16, 0.15, 0.05, 0.045, 0.02, WHITE); M.ball(k * 0.075, 1.155, 0.165, 0.024, '#ff2a1a', { glow: !P.dead }); M.box(k * 0.085, 1.225, 0.155, 0.065, 0.016, 0.02, BLACK, { rz: k * 0.45 });
    M.ell(k * 0.07, 1.075, 0.16, 0.075, 0.025, 0.025, BLACK, { rz: -k * 0.25 }); M.ell(k * 0.2, 1.05, -0.02, 0.05, 0.15, 0.1, WHITE);
  }
  M.ell(0, 1.11, 0.18, 0.03, 0.035, 0.045, '#e58368');
  // tall hat, and its pilot
  M.cyl(0, 1.4, 0, 0.19, 0.15, BLACK, { r2: 0.16, spec: 0.3 }); M.cyl(0, 1.28, 0.03, 0.21, 0.02, BLACK, { r2: 0.21, spec: 0.5 }); M.cyl(0, 1.54, 0, 0.2, 0.02, GOLD, { r2: 0.17 }); M.box(0, 1.42, 0.16, 0.06, 0.07, 0.015, GOLD, { spec: 0.8 });
  if (!P.headless) { M.push().at(0, 1.18, -0.02).sc(0.72); elf(M, 'picket', { drop: 1, mouth: 1, attack: 0.4 + s * 0.4, hat: 0.08 }); M.pop(); }
  // cannon arm and saw arm
  for (const k of [-1, 1]) { M.ell(k * 0.34, 0.85, 0, 0.1, 0.09, 0.1, GOLD, { spec: 0.6 }); }
  const cy = 0.6 + at * 0.16;
  M.tube(0.36, 0.82, 0, 0.42, cy, 0.05, 0.075, 0.07, RED); M.cyl(0.42, cy, 0.24, 0.085, 0.2, WHITE, { rx: 1.57, c2: RED, f: 2.4, tw: 0.5 }); M.cyl(0.42, cy, 0.445, 0.07, 0.012, at > 0.5 ? '#ffd23a' : '#120c14', { rx: 1.57, glow: at > 0.5 });
  M.tube(-0.36, 0.82, 0, -0.43, 0.56 - s * 0.04, 0.07, 0.075, 0.065, RED); M.cyl(-0.43, 0.5 - s * 0.04, 0.24, 0.17, 0.012, STEEL, { rz: 1.57, spec: 0.9 });
  for (let i = 0; i < 10; i++) { const a = i * 0.628 + s; M.box(-0.43, 0.5 - s * 0.04 + Math.sin(a) * 0.17, 0.24 + Math.cos(a) * 0.17, 0.013, 0.03, 0.03, '#c5ccd6', { rx: -a }); }
  M.pop();
}

// ---------- the big man ----------
export function santaHead(M, P) {
  const hurt = P.hurt || 0;
  M.ell(0, 0, 0, 0.3, 0.3, 0.27, '#e79a78'); M.ell(0, -0.1, 0.05, 0.27, 0.2, 0.23, '#e79a78');
  for (const k of [-1, 1]) {
    M.ball(k * 0.17, -0.055, 0.19, 0.085, '#e0604c'); M.ell(k * 0.3, -0.02, 0, 0.05, 0.08, 0.04, '#d98566');
    M.ell(k * 0.105, 0.055, 0.225, 0.062, P.squint ? 0.026 : 0.044, 0.04, P.rage ? '#ffd23a' : '#f3dfcf', { glow: P.rage });
    M.ball(k * 0.105 + (P.look || 0) * 0.03, 0.05, 0.258, 0.022, P.rage ? '#ff1a0a' : '#2b5fa8');
    M.ell(k * 0.105, 0.012, 0.235, 0.062, 0.018, 0.03, '#b05a60');
    M.box(k * 0.11, 0.122 - (P.rage || P.grin ? 0.015 : 0), 0.24, 0.085, 0.026, 0.035, WHITE, { rz: k * (P.rage ? 0.5 : P.grin ? 0.35 : 0.22) });
  }
  M.ell(0, -0.02, 0.29, 0.066, 0.056, 0.07, '#d8402f', { spec: 0.5 });
  for (const k of [-1, 1]) M.ell(k * 0.095, -0.115, 0.255, 0.115, 0.042, 0.05, WHITE, { rz: -k * 0.28 });
  const mo = P.mouth || 0;
  M.ell(0, -0.175, 0.24, P.grin ? 0.1 : 0.07, 0.02 + mo * 0.05, 0.03, '#3a0a10');
  if (P.grin || mo > 0.4) { M.box(0, -0.158, 0.268, P.grin ? 0.075 : 0.05, 0.014, 0.008, '#f0e0a0'); M.box(0.03, -0.158, 0.274, 0.012, 0.014, 0.006, GOLD, { glow: true }); }
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.05 + (i % 9) * 0.026; M.ball(Math.sin(a) * r * 1.1, -0.3 - Math.cos(a) * r * 0.8 - (i % 4) * 0.03, 0.17 - r * 0.35, 0.075, i % 7 === 3 && hurt > 1 ? '#b85a55' : '#e9e3d8'); }
  for (const k of [-1, 1]) for (let i = 0; i < 4; i++) M.ball(k * (0.27 - i * 0.03), -0.08 - i * 0.07, 0.07 + i * 0.03, 0.075, '#e9e3d8');
  // hat
  M.cyl(0, 0.17, 0, 0.3, 0.055, '#f4efe6', { r2: 0.28 }); for (let i = 0; i < 12; i++) M.ball(Math.sin(i * 0.5236) * 0.29, 0.17, Math.cos(i * 0.5236) * 0.265, 0.062, '#f4efe6');
  M.tube(0, 0.2, 0, 0.09, 0.42, -0.02, 0.26, 0.15, RED); M.tube(0.09, 0.42, -0.02, 0.33, 0.38, 0.05, 0.13, 0.06, RED); M.ball(0.38, 0.32, 0.07, 0.075, '#f4efe6');
  const blood = [[-0.2, -0.02, 0.21, 0.035], [0.1, -0.27, 0.22, 0.05], [-0.02, 0.12, 0.26, 0.03], [-0.2, -0.05, 0.2, 0.055], [0.08, 0.13, 0.25, 0.04], [0.03, -0.24, 0.24, 0.07], [-0.1, -0.31, 0.2, 0.06], [0.14, -0.1, 0.27, 0.035]];
  for (let i = 0; i < Math.min(blood.length, hurt * 2); i++) { const b = blood[i]; M.ell(b[0], b[1], b[2], b[3], b[3] * 1.3, 0.05, i & 1 ? '#c21a24' : BLOOD); }
}

export function santaFace(P) {
  const M = new Model();
  if (P.dead) M.rz(0.5);
  santaHead(M, P);
  return render(M, { w: 60, h: 62, scale: 62, cx: 29, cy: 33, yaw: P.yaw || 0, pitch: 0.05, crease: 0.05 });
}

export function santaHero(scale) {
  const M = new Model();
  M.push().at(0, 1.38, 0.1).rx(0.12).rz(0.06); santaHead(M, { rage: 1, grin: 1, hurt: 1, mouth: 0.7 }); M.pop();
  M.ell(0, 0.7, 0, 0.47, 0.5, 0.4, RED); M.ell(0, 0.55, 0.12, 0.44, 0.38, 0.36, RED); M.ell(0, 1.0, -0.02, 0.44, 0.22, 0.27, RED);
  for (let i = 0; i < 6; i++) M.ball(Math.sin(i) * 0.02, 1.02 - i * 0.09, 0.3 + Math.sin((i + 1) / 9 * 3) * 0.19, 0.062, '#f4efe6');
  M.cyl(0, 0.44, 0.06, 0.46, 0.06, BLACK, { r2: 0.43, spec: 0.3 }); M.box(0, 0.44, 0.49, 0.1, 0.085, 0.03, GOLD, { spec: 0.9 }); M.box(0, 0.44, 0.515, 0.055, 0.045, 0.02, BLACK);
  for (const k of [-1, 1]) { M.tube(k * 0.2, 0.3, 0, k * 0.24, 0.05, 0.03, 0.2, 0.16, RED); M.tube(k * 0.25, 0.05, 0.03, k * 0.26, -0.25, 0.05, 0.16, 0.14, BLACK); }
  // left arm: bottle. right arm: shotgun over the shoulder
  M.tube(-0.4, 1.0, 0, -0.64, 0.72, 0.16, 0.17, 0.13, RED); M.tube(-0.64, 0.72, 0.16, -0.58, 0.88, 0.42, 0.13, 0.1, RED); M.ball(-0.575, 0.9, 0.44, 0.115, '#f4efe6'); M.ball(-0.56, 0.97, 0.5, 0.1, BLACK);
  M.push().at(-0.55, 1.02, 0.55).rz(0.25); M.cyl(0, 0, 0, 0.075, 0.15, '#9a5a1a', { spec: 0.9 }); M.cyl(0, 0, 0.01, 0.079, 0.06, '#f0e2b8'); M.cone(0, 0.2, 0, 0.075, 0.06, '#9a5a1a'); M.cyl(0, 0.25, 0, 0.03, 0.08, '#9a5a1a', { spec: 0.9 }); M.pop();
  M.tube(0.4, 1.0, 0, 0.64, 0.68, 0.14, 0.17, 0.13, RED); M.tube(0.64, 0.68, 0.14, 0.56, 0.82, 0.42, 0.13, 0.1, RED); M.ball(0.56, 0.84, 0.44, 0.115, '#f4efe6'); M.ball(0.55, 0.92, 0.5, 0.1, BLACK);
  M.push().at(0.56, 0.95, 0.52).rz(-0.42).rx(-0.2); M.box(0, -0.2, 0, 0.05, 0.17, 0.07, WOOD, { rx: 0.25 }); M.box(0, 0.05, 0, 0.065, 0.1, 0.06, STEEL, { spec: 0.6 });
  for (const k of [-1, 1]) M.cyl(k * 0.035, 0.42, 0.01, 0.036, 0.34, DARK, { spec: 0.9 }); M.box(0, 0.28, 0.03, 0.075, 0.12, 0.05, WOOD); M.pop();
  return render(M, { w: scale * 2, h: Math.round(scale * 2.35), scale, cx: scale, cy: scale * 2.2, yaw: -0.18, pitch: 0.08, levels: 9, crease: 0.07 });
}

// ---------- first person weapons ----------
// Drawn in a frame where +y is up and the barrel recedes along -z.
function hand(M, x, y, z, k, col = BLACK) {
  M.tube(x + k * 0.06, y - 0.12, z + 0.1, x + k * 0.34, y - 0.62, z + 0.5, 0.13, 0.19, RED);
  for (let i = 0; i < 8; i++) M.ball(x + k * 0.075 + Math.sin(i * 0.785) * 0.1, y - 0.13 + Math.cos(i * 0.785) * 0.055, z + 0.12, 0.062, '#f4efe6');
  M.ell(x, y, z, 0.1, 0.09, 0.12, col); for (let i = 0; i < 4; i++) M.ell(x - 0.065 + i * 0.043, y + 0.055, z - 0.06, 0.027, 0.045, 0.055, col); M.ell(x - k * 0.1, y + 0.02, z, 0.035, 0.06, 0.05, col);
}
const flash = (M, x, y, z, r, a = '#ffd23a', b = '#fffbe0') => { for (let i = 0; i < 7; i++) M.cone(x + Math.sin(i * 0.9) * r * 0.5, y + Math.cos(i * 0.9) * r * 0.5, z, r * 0.28, r * 0.75, a, { rz: -i * 0.9, glow: true }); M.ball(x, y, z + 0.05, r * 0.55, b, { glow: true }); };
const VM = {
  fists(M, f) {
    for (const k of [-1, 1]) {
      const hit = (f === 1 && k === 1) || (f === 2 && k === -1), x = k * (hit ? 0.12 : 0.42), y = hit ? 0.5 : 0.2, z = hit ? -0.4 : 0;
      M.push(); hand(M, x, y, z, k, '#5b3a22');
      M.box(x, y + 0.075, z - 0.075, 0.105, 0.03, 0.03, GOLD, { spec: 0.9 }); for (let i = 0; i < 4; i++) M.cone(x - 0.075 + i * 0.05, y + 0.115, z - 0.085, 0.022, 0.03, GOLD, { spec: 0.9 });
      M.pop();
    }
  },
  pistol(M, f) {
    M.push().at(0.02, f ? 0.05 : 0, 0).rx(f ? 0.16 : 0);
    hand(M, 0, 0.12, 0, 1); hand(M, -0.07, 0.06, 0.02, -1);
    M.box(0, 0.24, -0.08, 0.05, 0.065, 0.24, STEEL, { spec: 0.6 }); M.box(0, 0.31, -0.08, 0.035, 0.012, 0.23, '#c5ccd6'); M.box(0, 0.33, 0.12, 0.04, 0.02, 0.015, BLACK);
    M.cyl(0, 0.26, -0.5, 0.055, 0.22, '#2f8f3a', { rx: 1.57, c2: RED, f: 2 }); M.ball(0, 0.32, -0.7, 0.02, '#ffd23a', { glow: true });
    if (f === 1) flash(M, 0, 0.36, -0.78, 0.13); M.pop();
  },
  shotgun(M, f) {
    M.push().at(0.04, 0, f === 1 ? 0.1 : 0).rx(f === 1 ? 0.18 : f === 2 ? -0.25 : 0);
    hand(M, 0.05, 0.08, 0.12, 1); hand(M, -0.05, 0.15, -0.45, -1);
    M.box(0, 0.14, 0.12, 0.075, 0.07, 0.16, WOOD); M.box(0, 0.22, -0.02, 0.09, 0.06, 0.1, STEEL, { spec: 0.6 });
    if (f === 2) M.push().at(0, 0.2, -0.1).rx(-0.55).at(0, -0.2, 0.1);
    for (const k of [-1, 1]) M.cyl(k * 0.052, 0.25, -0.5, 0.055, 0.42, '#565a68', { rx: 1.57, spec: 1 });
    M.box(0, 0.32, -0.88, 0.015, 0.025, 0.015, GOLD); M.box(0, 0.2, -0.42, 0.115, 0.05, 0.16, WOOD);
    M.tube(-0.11, 0.24, -0.3, 0.11, 0.24, -0.3, 0.02, 0.02, '#2f8f3a'); M.ball(-0.11, 0.26, -0.27, 0.035, RED, { spec: 0.6 });
    if (f === 2) M.pop();
    if (f === 1) { flash(M, -0.07, 0.42, -0.95, 0.24); flash(M, 0.1, 0.4, -0.95, 0.2, '#ff9a2a'); } M.pop();
  },
  sleigher(M, f) {
    M.push().at(0, 0, f ? 0.05 : 0); hand(M, 0.14, 0.05, 0.1, 1); hand(M, -0.18, 0.08, -0.18, -1);
    M.box(0, 0.15, 0.05, 0.13, 0.11, 0.2, RED, { spec: 0.3 }); M.box(0, 0.27, 0.05, 0.05, 0.03, 0.15, GOLD, { spec: 0.6 });
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + (f === 2 ? 0.5 : 0); M.cyl(Math.sin(a) * 0.075, 0.19 + Math.cos(a) * 0.075, -0.52, 0.03, 0.4, i & 1 ? '#a9b1bf' : '#6c7280', { rx: 1.57, spec: 1 }); }
    M.cyl(0, 0.19, -0.28, 0.125, 0.035, GOLD, { rx: 1.57, spec: 0.6 }); M.cyl(0, 0.19, -0.72, 0.12, 0.03, GOLD, { rx: 1.57, spec: 0.6 });
    for (let i = 0; i < 5; i++) M.ball(0.16 + i * 0.05, 0.13 - i * i * 0.022, 0.0, 0.035, GOLD, { spec: 0.9 });
    if (f) flash(M, f === 1 ? -0.03 : 0.04, 0.36, -0.95, f === 1 ? 0.2 : 0.16, f === 1 ? '#ffd23a' : '#ff9a2a'); M.pop();
  },
  launcher(M, f) {
    M.push().at(0.05, 0, f === 1 ? 0.14 : 0).rx(f === 1 ? 0.12 : 0); hand(M, 0.1, 0.02, 0.1, 1); hand(M, -0.14, 0.06, -0.3, -1);
    M.cyl(0, 0.2, -0.25, 0.17, 0.48, WHITE, { rx: 1.57, c2: RED, f: 2.6, tw: 0.8, spec: 0.3 }); M.cyl(0, 0.2, -0.75, 0.2, 0.04, GOLD, { rx: 1.57, spec: 0.7 }); M.cyl(0, 0.2, 0.22, 0.185, 0.03, GOLD, { rx: 1.57, spec: 0.7 });
    M.cyl(0, 0.2, 0.255, 0.14, 0.01, '#1a1016', { rx: 1.57 }); if (f !== 1) { M.box(0, 0.2, 0.24, 0.08, 0.08, 0.03, '#2fa04a'); M.box(0, 0.2, 0.245, 0.018, 0.082, 0.032, GOLD); }
    M.box(-0.16, 0.36, -0.2, 0.02, 0.06, 0.06, DARK); M.ball(-0.16, 0.42, -0.2, 0.03, '#ff3a2a', { glow: true });
    if (f === 1) flash(M, 0, 0.45, -0.85, 0.28, '#ff9a2a'); M.pop();
  },
  topper(M, f) {
    M.push().at(0, 0, f === 1 ? 0.12 : 0); hand(M, 0.17, 0.02, 0.1, 1); hand(M, -0.17, 0.05, -0.1, -1);
    M.cyl(0, 0.14, -0.05, 0.13, 0.26, '#1f6b34', { rx: 1.57 }); M.cone(0, 0.16, -0.42, 0.2, 0.18, '#2f8f3a', { rx: -1.57 }); M.cone(0, 0.18, -0.6, 0.15, 0.15, '#38a546', { rx: -1.57 });
    for (let i = 0; i < 10; i++) { const a = i * 1.3; M.ball(Math.sin(a) * 0.15, 0.17 + Math.cos(a) * 0.14, -0.1 - i * 0.04, 0.026, ['#ff3a2a', '#ffd23a', '#38d0ff'][i % 3], { glow: true }); }
    const r = f === 1 ? 0.2 : f === 2 ? 0.15 : 0.11;
    for (let i = 0; i < 5; i++) M.cone(Math.sin(i * 1.2566) * r, 0.42 + Math.cos(i * 1.2566) * r, -0.8, r * 0.45, r * 0.85, '#ffe14a', { rz: -i * 1.2566, glow: true }); M.ball(0, 0.42, -0.76, r * 0.75, '#fffbe0', { glow: true }); M.pop();
  },
};

// ---------- pickups, props, shots ----------
const bottle = (M, col, lab, h = 0.13) => { M.cyl(0, h, 0, 0.075, h, col, { spec: 1 }); M.cyl(0, h, 0, 0.078, h * 0.45, lab); M.cone(0, h * 2.35, 0, 0.075, h * 0.45, col); M.cyl(0, h * 2.7, 0, 0.028, h * 0.55, col, { spec: 1 }); M.cyl(0, h * 3.3, 0, 0.034, 0.02, GOLD); };
const star = (M, y, r, c = '#ffe14a') => { for (let i = 0; i < 5; i++) M.cone(Math.sin(i * 1.2566) * r, y + Math.cos(i * 1.2566) * r, 0, r * 0.45, r * 0.8, c, { rz: -i * 1.2566, glow: true, r2: r * 0.3 }); M.ball(0, y, 0, r * 0.7, '#fffbe0', { glow: true }); };
const cookie = (M, col) => { M.push().at(0, 0.2, 0); M.ell(0, 0.1, 0, 0.075, 0.075, 0.03, '#b06a30'); M.ell(0, -0.03, 0, 0.065, 0.09, 0.03, '#b06a30'); for (const k of [-1, 1]) { M.tube(k * 0.04, 0.02, 0, k * 0.13, 0.05, 0, 0.035, 0.032, '#b06a30'); M.tube(k * 0.03, -0.09, 0, k * 0.07, -0.17, 0, 0.036, 0.034, '#b06a30'); M.ball(k * 0.028, 0.115, 0.032, 0.012, WHITE); M.box(k * 0.13, 0.05, 0.03, 0.012, 0.035, 0.01, col, { glow: true }); } M.box(0, 0.03, 0.032, 0.055, 0.014, 0.01, col, { glow: true }); for (let i = 0; i < 3; i++) M.ball(0, 0 - i * 0.04, 0.034, 0.016, col, { glow: true }); M.pop(); };
const gift = (M, x, y, z, a, b, c, col, rib) => { M.box(x, y + b, z, a, b, c, col); M.box(x, y + b, z, a * 0.2, b * 1.02, c * 1.02, rib); M.box(x, y + b, z, a * 1.02, b * 1.02, c * 0.2, rib); M.ball(x - a * 0.3, y + b * 2.1, z, a * 0.28, rib); M.ball(x + a * 0.3, y + b * 2.1, z, a * 0.28, rib); };
const gun3 = (M, fn) => { M.push().at(0, 0.1, 0).ry(1.35).rz(0.1); fn(); M.pop(); };

const ITEMS = {
  eggnog: M => { M.cyl(0, 0.1, 0, 0.09, 0.1, '#cfe3ee', { spec: 0.8 }); M.cyl(0, 0.185, 0, 0.082, 0.02, '#f7eab0'); M.ball(0.02, 0.21, 0.02, 0.04, WHITE); M.tube(0.09, 0.15, 0, 0.15, 0.1, 0, 0.018, 0.018, '#cfe3ee'); M.tube(0.15, 0.1, 0, 0.09, 0.05, 0, 0.018, 0.018, '#cfe3ee'); },
  whiskey: M => bottle(M, '#b8651a', '#f0e2b8'),
  schnapps: M => { bottle(M, '#3ad8e8', '#e8fbff', 0.16); M.ball(0, 0.2, 0.09, 0.05, '#fffbe0', { glow: true }); },
  coat: M => { M.ell(0, 0.17, 0, 0.17, 0.16, 0.08, RED); for (const k of [-1, 1]) M.tube(k * 0.13, 0.25, 0, k * 0.2, 0.1, 0.03, 0.06, 0.05, RED); for (let i = 0; i < 6; i++) M.ball(0, 0.06 + i * 0.05, 0.085, 0.034, '#f4efe6'); M.cyl(0, 0.13, 0, 0.175, 0.022, BLACK, { r2: 0.09 }); },
  plate: M => { M.ell(0, 0.13, 0, 0.13, 0.12, 0.07, STEEL, { spec: 0.9 }); M.cyl(0, 0.24, 0, 0.09, 0.025, '#f4efe6', { r2: 0.05 }); M.box(0, 0.12, 0.07, 0.03, 0.05, 0.01, GOLD); },
  bells: M => { for (const [x, y] of [[-0.07, 0.07], [0.07, 0.07], [0, 0.17]]) { M.ball(x, y, 0, 0.075, GOLD, { spec: 1 }); M.box(x, y - 0.02, 0.068, 0.045, 0.01, 0.012, BLACK); } },
  coal: M => { M.box(0, 0.07, 0, 0.14, 0.07, 0.09, RED); M.box(0, 0.07, 0.092, 0.09, 0.03, 0.004, '#f0e2b8'); for (let i = 0; i < 5; i++) M.ell(-0.1 + i * 0.05, 0.16, 0, 0.04, 0.035, 0.05, '#2a2630', { spec: 0.6 }); },
  gifts: M => { gift(M, -0.07, 0, 0, 0.07, 0.07, 0.07, '#2fa04a', GOLD); gift(M, 0.09, 0, 0.02, 0.06, 0.055, 0.06, RED, WHITE); },
  stars: M => star(M, 0.17, 0.08),
  shotgun: M => gun3(M, () => { M.box(0, 0.02, 0.27, 0.03, 0.05, 0.12, WOOD, { rx: 0.2 }); for (const k of [-1, 1]) M.cyl(k * 0.03, 0.08, -0.12, 0.032, 0.27, '#5d6270', { rx: 1.57, spec: 1 }); M.box(0, 0.05, -0.08, 0.055, 0.035, 0.1, WOOD); }),
  sleigher: M => gun3(M, () => { M.box(0, 0.06, 0.15, 0.08, 0.09, 0.13, RED); for (let i = 0; i < 6; i++) M.cyl(Math.sin(i * 1.05) * 0.05, 0.07 + Math.cos(i * 1.05) * 0.05, -0.15, 0.022, 0.22, STEEL, { rx: 1.57, spec: 1 }); M.cyl(0, 0.07, -0.3, 0.085, 0.02, GOLD, { rx: 1.57 }); }),
  launcher: M => gun3(M, () => { M.cyl(0, 0.08, 0, 0.09, 0.33, WHITE, { rx: 1.57, c2: RED, f: 3, tw: 0.8 }); M.cyl(0, 0.08, -0.33, 0.11, 0.025, GOLD, { rx: 1.57, spec: 0.7 }); M.box(0, -0.04, 0.05, 0.03, 0.06, 0.03, DARK); }),
  topper: M => { M.cone(0, 0.14, 0, 0.15, 0.14, '#2f8f3a'); M.cone(0, 0.24, 0, 0.11, 0.1, '#38a546'); star(M, 0.42, 0.08); },
  keyred: M => cookie(M, '#ff4a4a'), keygreen: M => cookie(M, '#5aff6a'), keygold: M => cookie(M, '#ffd23a'),
};
const tree = (M, sick) => { M.cyl(0, 0.1, 0, 0.07, 0.1, WOOD); const g = sick ? ['#4c5a2a', '#5a6a30', '#6a7a3a'] : ['#1f6b34', '#27803e', '#2f9549']; for (let i = 0; i < 4; i++) M.cone(0, 0.42 + i * 0.27, 0, 0.42 - i * 0.09, 0.26, g[i % 3]); for (let i = 0; i < 26; i++) { const y = 0.24 + i * 0.043, r = 0.4 - (y - 0.2) * 0.33; M.ball(Math.sin(i * 2.4) * r, y, Math.cos(i * 2.4) * r, 0.034, ['#ff3a2a', '#ffd23a', '#38d0ff', '#ff6ad0'][i % 4], { glow: true }); } star(M, 1.55, 0.09); };
const PROPS = {
  tree: M => tree(M), 
  lamp: M => { M.cyl(0, 0.62, 0, 0.055, 0.6, WHITE, { c2: RED, f: 5, tw: 0.8 }); M.cyl(0, 0.03, 0, 0.12, 0.04, DARK); M.box(0, 1.33, 0, 0.1, 0.12, 0.1, '#ffd27a', { glow: true }); M.cone(0, 1.5, 0, 0.17, 0.07, DARK); for (const k of [-1, 1]) M.box(k * 0.1, 1.33, 0.1, 0.012, 0.12, 0.012, BLACK); },
  keg: M => { M.cyl(0, 0.27, 0, 0.17, 0.27, '#8a5a33'); M.ell(0, 0.27, 0, 0.195, 0.2, 0.195, '#8a5a33'); for (const y of [0.1, 0.44]) M.cyl(0, y, 0, 0.2, 0.025, STEEL, { spec: 0.6 }); M.cyl(0, 0.54, 0, 0.13, 0.015, TOXIC, { glow: true }); M.box(0, 0.28, 0.185, 0.085, 0.07, 0.015, '#f0c040'); M.box(0, 0.3, 0.203, 0.012, 0.035, 0.004, BLACK); M.box(0, 0.24, 0.203, 0.012, 0.01, 0.004, BLACK); for (let i = 0; i < 4; i++) M.tube(Math.sin(i * 1.9) * 0.15, 0.54, Math.cos(i * 1.9) * 0.15, Math.sin(i * 1.9) * 0.2, 0.42 - i * 0.03, Math.cos(i * 1.9) * 0.2, 0.028, 0.014, TOXIC, { glow: true }); },
  presents: M => { gift(M, -0.13, 0, 0, 0.17, 0.15, 0.16, '#7a2a9a', GOLD); gift(M, 0.2, 0, 0.05, 0.13, 0.12, 0.13, '#2d8fd0', WHITE); gift(M, -0.06, 0.3, 0, 0.12, 0.1, 0.12, RED, '#5aff6a'); },
  snowman: M => { M.ball(0, 0.22, 0, 0.26, '#e8eef6'); M.ball(0, 0.56, 0, 0.19, '#e8eef6'); for (const k of [-1, 1]) M.tube(k * 0.16, 0.6, 0, k * 0.42, 0.72 + k * 0.08, 0.03, 0.018, 0.012, WOOD); for (let i = 0; i < 3; i++) M.ball(0, 0.48 + i * 0.08, 0.18, 0.022, BLACK); M.ell(0.02, 0.74, 0, 0.1, 0.03, 0.1, BLOOD); M.push().at(0.34, 0.12, 0.2).rz(1.1); M.ball(0, 0, 0, 0.14, '#e8eef6'); M.cone(0, 0, 0.2, 0.03, 0.09, '#ff8a2a', { rx: 1.57 }); for (const k of [-1, 1]) M.ball(k * 0.05, 0.05, 0.12, 0.022, BLACK); M.cyl(0, 0.14, 0, 0.12, 0.012, BLACK); M.cyl(0, 0.22, 0, 0.08, 0.08, BLACK); M.pop(); },
  guard: M => { M.push().sc(0.85); nutcracker(M, { headless: 1, dead: 1 }); M.pop(); },
  cauldron: M => { M.ell(0, 0.26, 0, 0.34, 0.27, 0.34, '#3a3a48', { spec: 0.5 }); M.cyl(0, 0.48, 0, 0.32, 0.035, '#55586a', { spec: 0.5 }); M.cyl(0, 0.5, 0, 0.27, 0.025, TOXIC, { glow: true }); for (let i = 0; i < 6; i++) M.ball(Math.sin(i * 2.2) * 0.17, 0.53 + (i % 3) * 0.03, Math.cos(i * 2.2) * 0.17, 0.05, i & 1 ? '#c8ffa0' : TOXIC, { glow: true }); M.cyl(0.12, 0.75, 0, 0.03, 0.27, WHITE, { c2: RED, f: 4, tw: 0.5, rz: -0.3 }); },
  fire: M => { for (let i = 0; i < 3; i++) M.cyl(0, 0.06, 0, 0.05, 0.2, WOOD, { rz: 1.57, ry: i * 1.05 }); for (let i = 0; i < 7; i++) M.cone(Math.sin(i * 2.3) * 0.08, 0.24 + (i % 3) * 0.05, Math.cos(i * 2.3) * 0.06, 0.08, 0.16, i % 2 ? '#ff7a1a' : '#ffd23a', { glow: true }); },
  sleigh: M => { M.push().ry(0.75); for (const k of [-1, 1]) { M.tube(k * 0.36, 0.06, -0.6, k * 0.36, 0.06, 0.6, 0.035, 0.035, GOLD, { spec: 0.6 }); M.tube(k * 0.36, 0.06, 0.6, k * 0.36, 0.36, 0.86, 0.035, 0.03, GOLD); for (const z of [-0.35, 0.35]) M.tube(k * 0.36, 0.06, z, k * 0.32, 0.25, z, 0.025, 0.025, GOLD); } M.box(0, 0.36, 0, 0.36, 0.13, 0.5, RED, { spec: 0.3 }); M.box(0, 0.62, -0.46, 0.36, 0.26, 0.07, RED, { spec: 0.3 }); M.ell(0, 0.42, 0.48, 0.35, 0.22, 0.16, RED, { spec: 0.3 }); M.box(0, 0.5, 0, 0.37, 0.025, 0.5, GOLD); M.box(0, 0.88, -0.46, 0.37, 0.025, 0.08, GOLD); M.ell(0, 0.72, -0.2, 0.28, 0.27, 0.22, '#6e4a2c'); M.pop(); },
};
const SHOTS = {
  nail: M => { M.push().at(0, 0.1, 0); M.ball(0, 0, 0, 0.05, '#ff9a2a', { glow: true }); M.ball(0, 0, 0.04, 0.028, '#fffbe0', { glow: true }); M.pop(); },
  cane: M => { M.push().at(0, 0.15, 0); M.tube(0, -0.13, 0, 0, 0.08, 0, 0.035, 0.035, WHITE, { c2: RED, f: 6 }); M.tube(0, 0.08, 0, 0.1, 0.1, 0, 0.035, 0.035, RED); M.ball(0, -0.15, 0, 0.03, '#ffd23a', { glow: true }); M.pop(); },
  goo: M => { M.push().at(0, 0.14, 0); M.ball(0, 0, 0, 0.1, TOXIC, { glow: true }); M.ball(-0.03, 0.03, 0.07, 0.04, '#e8ffd0', { glow: true }); for (let i = 0; i < 5; i++) M.ball(Math.sin(i * 1.3) * 0.11, Math.cos(i * 1.3) * 0.11, 0, 0.03, '#4ac81a', { glow: true }); M.pop(); },
  nose: M => { M.push().at(0, 0.18, 0); M.ball(0, 0, 0, 0.14, '#ff3a1a', { glow: true }); M.ball(0, 0, 0.05, 0.1, '#ff9a5a', { glow: true }); M.ball(0, 0, 0.1, 0.05, '#fffbe0', { glow: true }); M.pop(); },
  gift: M => { M.push().ry(0.5); gift(M, 0, 0, 0, 0.09, 0.09, 0.09, RED, GOLD); M.pop(); },
  star: M => { M.push().at(0, 0.3, 0); star(M, 0, 0.17); M.pop(); },
};
const GIBS = {
  hat: M => { M.tube(0, 0.04, 0, 0.05, 0.16, 0, 0.09, 0.03, RED); M.cyl(0, 0.03, 0, 0.1, 0.02, WHITE); M.ball(0.08, 0.18, 0, 0.03, GOLD); },
  boot: M => { M.tube(0, 0.18, 0, 0, 0.06, 0, 0.04, 0.04, WHITE, { c2: RED, f: 4 }); M.ell(0.05, 0.04, 0, 0.09, 0.04, 0.045, '#7a4a20'); M.ball(0, 0.2, 0, 0.03, BLOOD); },
  meat: M => { M.ell(0, 0.05, 0, 0.07, 0.05, 0.06, BLOOD); M.ball(0.05, 0.07, 0.03, 0.035, '#d8404a'); M.ball(-0.04, 0.06, 0.04, 0.02, WHITE); },
  candy: M => { M.tube(-0.08, 0.04, 0, 0.08, 0.06, 0, 0.028, 0.028, WHITE, { c2: RED, f: 5 }); },
};

const WALK = [0, 1, 0, -1];
function mobFrames(kind) {
  const big = kind === 'rudolph' || kind === 'nutcracker', dr = kind === 'charger' || kind === 'spitter' || kind === 'rudolph';
  const draw = (P) => { const M = new Model(); if (dr) deer(M, kind, P); else if (kind === 'nutcracker') nutcracker(M, P); else elf(M, kind, P); return M; };
  const sc = kind === 'rudolph' ? 88 : kind === 'nutcracker' ? 84 : dr ? 66 : kind === 'foreman' ? 74 : 70;
  const R = (P, yaw = 0) => render(draw(P), { w: 260, h: 230, scale: sc, cx: 130, cy: 190, yaw, pitch: dr ? 0.22 : 0.18, crease: 0.05 });
  const out = { walk: [], attack: [], pain: null, die: [], gib: [] };
  for (let f = 0; f < 4; f++) {
    const P = { swing: WALK[f], bob: f & 1 ? 0.02 : 0, tilt: WALK[f] * 0.06, hat: 0.06 + WALK[f] * 0.02, mouth: 0.4 };
    out.walk.push([0, 1, 2, 3, 4].map(a => R(P, a * Math.PI / 4)));
  }
  if (dr) { out.attack = [R({ rear: 0.6, mouth: 0.7 }), R({ rear: 1, mouth: 1.1, nod: 0.2 })]; } else out.attack = [R({ attack: 0.5, mouth: 0.8 }), R({ attack: 1, mouth: 1.1, lean: 0.08 })];
  out.pain = R({ swing: 0.4, tilt: -0.3, nod: -0.3, lean: -0.15, hurt: 1, mouth: 1 });
  for (const f of [0.25, 0.62, 1]) out.die.push(R({ fall: f, swing: f * 0.7, hurt: 1, mouth: 1.1, dead: 1, drop: 1, tilt: f * 0.2 }));
  if (!dr && !big) for (const f of [0, 0.5, 1]) out.gib.push(R({ fall: f, swing: 0.5, headless: 1, drop: 1, dead: 1 }));
  return out;
}

export const MOBS = ['picket', 'nailer', 'bomber', 'foreman', 'charger', 'spitter', 'rudolph', 'nutcracker'];
const one = (fn, scale, pitch = 0.3) => { const M = new Model(); fn(M); return render(M, { w: 220, h: 220, scale, cx: 110, cy: 190, pitch, yaw: 0, crease: 0.04 }); };

// Generates every sprite in small steps so a loading bar can move.
export function* build() {
  const S = { mob: {}, item: {}, prop: {}, shot: {}, gib: {}, gun: {} };
  for (const k of MOBS) { S.mob[k] = mobFrames(k); yield; }
  for (const k in ITEMS) S.item[k] = one(ITEMS[k], 80); yield;
  for (const k in PROPS) S.prop[k] = one(PROPS[k], 64, 0.2); yield;
  for (const k in SHOTS) S.shot[k] = one(SHOTS[k], 72, 0); for (const k in GIBS) S.gib[k] = one(GIBS[k], 72); yield;
  for (const k in VM) { S.gun[k] = [0, 1, 2].map(f => { const M = new Model(); VM[k](M, f); return render(M, { w: 240, h: 200, scale: 118, cx: 120, cy: 150, pitch: 0.42, crease: 0.07, levels: 9 }); }); yield; }
  return S;
}
