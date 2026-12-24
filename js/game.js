import { LEVELS } from './levels.js';
import { sfx } from './audio.js';
import { BARKS, SANTA, ITEM, LOCKED } from './text.js';

export const GUNS = [
  { id: 'fists', name: 'Naughty & Nice', dmg: 34, rate: 0.34, range: 1.45, fx: 'punch', k: 1 },
  { id: 'pistol', name: 'Silent Night', dmg: 16, rate: 0.27, ammo: 'bells', use: 1, spread: 0.008, fx: 'pistol', auto: 1, k: 1 },
  { id: 'shotgun', name: 'Chimney Sweep', dmg: 10, n: 9, rate: 0.92, ammo: 'coal', use: 1, spread: 0.075, fx: 'shotgun', k: 1.05 },
  { id: 'sleigher', name: 'The Sleigher', dmg: 12, rate: 0.085, ammo: 'bells', use: 1, spread: 0.03, fx: 'sleigher', k: 1.05 },
  { id: 'launcher', name: 'Gift Giver', dmg: 125, rate: 0.8, ammo: 'gifts', use: 1, shot: 'gift', speed: 10, fx: 'launcher', k: 1.05 },
  { id: 'topper', name: 'Tree Topper', dmg: 260, rate: 1.4, ammo: 'stars', use: 1, shot: 'star', speed: 8, fx: 'topper', k: 1.05 },
];
export const CAPS = { bells: 300, coal: 60, gifts: 40, stars: 12 };
const GIVE = { bells: 30, coal: 6, gifts: 3, stars: 2 };
const FLOCK = { // enemies
  picket: { hp: 32, sp: 2.2, r: 0.24, h: 0.8, dmg: 9, reach: 0.95, pain: 0.7, wind: 0.32, cool: 0.75, rage: 7 },
  nailer: { hp: 42, sp: 1.5, r: 0.24, h: 0.8, dmg: 8, shot: 'nail', ss: 5.6, burst: 3, pain: 0.55, wind: 0.45, cool: 1.7, rage: 8 },
  bomber: { hp: 26, sp: 3.1, r: 0.24, h: 1.0, dmg: 42, pain: 0.15, rage: 8 },
  foreman: { hp: 170, sp: 1.35, r: 0.34, h: 1.05, dmg: 22, reach: 1.15, shot: 'cane', ss: 6.5, burst: 1, pain: 0.2, wind: 0.5, cool: 1.5, rage: 18 },
  charger: { hp: 95, sp: 2.1, r: 0.33, h: 1.15, dmg: 20, reach: 1.05, charge: 7, pain: 0.25, wind: 0.45, cool: 1.4, rage: 12, deer: 1 },
  spitter: { hp: 115, sp: 1.6, r: 0.35, h: 1.15, dmg: 14, shot: 'goo', ss: 5, burst: 1, fan: 3, pain: 0.22, wind: 0.5, cool: 1.9, rage: 14, deer: 1 },
  rudolph: { hp: 1300, sp: 2.3, r: 0.48, h: 1.7, dmg: 18, reach: 1.4, shot: 'nose', ss: 7, burst: 3, charge: 8.5, pain: 0.02, wind: 0.5, cool: 1.2, rage: 60, deer: 1, boss: 'RUDOLPH, THE RED-EYED REINDEER', mass: 1 },
  nutcracker: { hp: 2300, sp: 1.5, r: 0.5, h: 2, dmg: 18, reach: 1.45, shot: 'cane', ss: 7, burst: 2, fan: 3, pain: 0.01, wind: 0.55, cool: 1.1, rage: 60, boss: 'THE NUTCRACKER', mass: 1 },
};
const SHOT = { nail: { r: 0.08, c: [1, 0.6, 0.2] }, cane: { r: 0.12, c: [1, 0.5, 0.4] }, goo: { r: 0.14, c: [0.3, 1, 0.2] }, nose: { r: 0.18, c: [1, 0.25, 0.1] }, gift: { r: 0.12, c: [1, 0.7, 0.3] }, star: { r: 0.22, c: [1, 0.95, 0.5] } };
const R = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const turn = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
export const freshKit = () => ({ hp: 100, coat: 0, bac: 0, rage: 0, guns: ['fists', 'pistol'], gun: 'pistol', ammo: { bells: 60, coal: 0, gifts: 0, stars: 0 } });

export class Game {
  constructor(rd, S, ui, opt) { this.rd = rd; this.S = S; this.ui = ui; this.opt = opt; this.on = false; }
  load(n, kit, skill) {
    const D = LEVELS[n], W = this.W = D.make(); this.n = n; this.def = D; this.skill = skill; this.time = 0; this.over = null;
    this.mobs = []; this.shots = []; this.parts = []; this.stains = []; this.gibs = []; this.booms = []; this.flash = 0;
    this.kills = 0; this.secrets = 0; this.total = 0; this.lastKill = -9; this.streak = 0; this.talk = 0; this.barkT = 0; this.fieldT = 0; this.boss = null; this.shake = 0; this.slow = 0;
    this.props = W.props.map(p => ({ ...p, y: W.floorAt(p.x, p.z), hp: p.k === 'keg' ? 18 : 0, r: { tree: 0.3, lamp: 0.14, keg: 0.24, presents: 0.3, snowman: 0.28, guard: 0.3, cauldron: 0.36, fire: 0 }[p.k] || 0 }));
    for (const p of this.props) if (p.r) W.block[W.cell(p.x, p.z)] = 1;
    this.items = W.items.map(i => ({ ...i, y: W.floorAt(i.x, i.z), ph: R(6) }));
    for (const m of W.mobs) if (m.skill <= skill) this.spawn(m.k, m.x, m.z);
    const [x, z, yaw] = W.start; const k = JSON.parse(JSON.stringify(kit));
    this.p = { ...k, isPlayer: true, x, z, y: W.floorAt(x, z), vy: 0, yaw, r: 0.27, keys: new Set(), cool: 0, frame: 0, bob: 0, kick: 0, rageT: 0, hurtT: 0, swap: 0, side: 1, look: 0, lookT: 0, dead: 0, mvx: 0, mvz: 0 };
    W.bake(); this.rd.setLevel(W); this.rd.fog = D.song === 'plum' ? [0.03, 0.055, 0.04] : W.sky.some(Boolean) ? [0.05, 0.06, 0.12] : [0.045, 0.03, 0.05];
    this.field = W.field(x, z, 'walk'); this.on = true;
  }
  spawn(k, x, z, awake) {
    const F = FLOCK[k], hp = F.hp * (F.boss ? [0.65, 1, 1.25][this.skill] : 1), a = R(6.28);
    const m = { k, F, x, z, y: this.W.floorAt(x, z), hp, max: hp, fx: Math.sin(a), fz: Math.cos(a), st: awake ? 'chase' : 'idle', t: R(1), cool: R(0.4, 1.2), anim: R(4), vx: 0, vz: 0, flash: 0, burst: 0, side: R() < 0.5 ? 1 : -1 };
    this.mobs.push(m); this.total++; return m;
  }
  kit() { const p = this.p; return { hp: Math.max(p.hp, 50), coat: p.coat, bac: p.bac * 0.5, rage: p.rage, guns: p.guns, gun: p.gun, ammo: p.ammo }; }
  say(list, force) { if (!force && this.time < this.talk) return; this.talk = this.time + 5; this.ui.msg(Array.isArray(list) ? pick(list) : list, 'santa'); }
  hear(name, x, z, v) { const p = this.p, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); sfx(name, d, d > 0.4 ? (dx * Math.cos(p.yaw) + dz * Math.sin(p.yaw)) / d * 0.8 : 0, v); }
  bark(m, set, force) { if (!force && this.time < this.barkT) return; this.barkT = this.time + 1.6; this.ui.bark(m, pick(BARKS[set])); }

  // ---- combat ----
  gun() { return GUNS.find(g => g.id === this.p.gun); }
  has(g) { return this.p.guns.includes(g.id) && (!g.ammo || this.p.ammo[g.ammo] >= g.use); }
  select(id) { const p = this.p; if (p.gun === id || !p.guns.includes(id) || p.dead) return; p.gun = id; p.swap = 0.3; p.cool = Math.max(p.cool, 0.25); p.frame = 0; sfx('click'); this.ui.gun(this.gun()); }
  cycle(d) { const l = GUNS.filter(g => this.has(g)), i = l.findIndex(g => g.id === this.p.gun); if (l.length) this.select(l[(i + d + l.length) % l.length].id); }
  target(tol) { // nearest enemy to the crosshair that Santa can see
    const p = this.p, ey = p.y + 0.6; let best = null, bs = 1e9;
    for (const m of this.mobs) {
      if (m.hp <= 0) continue; const dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz); if (d > 24) continue;
      const a = Math.abs(turn(Math.atan2(dx, -dz) - p.yaw)); const edge = Math.max(0, a - Math.atan(m.F.r * 1.1 / d));
      if (edge > tol) continue; const s = edge * 14 + d * 0.06; if (s >= bs) continue;
      if (!this.W.sees(p.x, ey, p.z, m.x, m.y + m.F.h * 0.6, m.z)) continue; best = m; bs = s;
    }
    for (const q of this.props) { if (q.k !== 'keg' || q.hp <= 0) continue; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), a = Math.abs(turn(Math.atan2(dx, -dz) - p.yaw)); if (d > 1.8 && d < 16 && a < Math.atan(0.24 / d) && d * 0.06 + 0.1 < bs && this.W.sees(p.x, ey, p.z, q.x, q.y + 0.3, q.z)) { best = q; bs = d * 0.06 + 0.1; } }
    return best;
  }
  power() { return (1 + this.p.bac * 0.6) * (this.p.rageT > 0 ? 2.4 : 1); }
  fire() {
    const p = this.p, g = this.gun(); if (p.cool > 0 || p.dead) return;
    if (!this.has(g)) { sfx('empty'); p.cool = 0.25; const alt = [...GUNS].reverse().find(q => q.id !== 'topper' && this.has(q)); if (alt) this.select(alt.id); return; }
    if (g.ammo) p.ammo[g.ammo] -= g.use;
    p.cool = g.rate * (p.rageT > 0 && g.id === 'fists' ? 0.6 : p.rageT > 0 ? 0.8 : 1); p.shotT = 0; p.kick = 1; p.side = -p.side; sfx(g.fx);
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw), ey = p.y + 0.58, tgt = this.target(this.opt.assist ? 0.1 : 0.02);
    let yaw = p.yaw, vy = 0;
    if (tgt) { const dx = tgt.x - p.x, dz = tgt.z - p.z; yaw = p.yaw + turn(Math.atan2(dx, -dz) - p.yaw) * 0.9; vy = (tgt.y + (tgt.F ? tgt.F.h * 0.62 : 0.3) - ey) / Math.max(0.5, Math.hypot(dx, dz)); }
    if (g.id === 'fists') {
      const hit = this.mobs.filter(m => m.hp > 0 && Math.hypot(m.x - p.x, m.z - p.z) < g.range + m.F.r && Math.abs(turn(Math.atan2(m.x - p.x, -(m.z - p.z)) - p.yaw)) < 0.75 && this.W.sees(p.x, ey, p.z, m.x, m.y + 0.5, m.z)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).slice(0, p.rageT > 0 ? 4 : 1);
      for (const m of hit) { this.hurt(m, g.dmg * this.power() * R(0.85, 1.15), s, -c, 5, 'fists'); sfx('hit'); this.shake = Math.max(this.shake, 0.25); }
      if (!hit.length) { const k = this.props.find(q => q.k === 'keg' && q.hp > 0 && Math.hypot(q.x - p.x, q.z - p.z) < 1.1); if (k) this.hurtProp(k, 20); }
      this.noise(6); return;
    }
    this.flash = 0.06; this.noise(17);
    if (g.shot) { this.shots.push({ k: g.shot, mine: true, x: p.x + s * 0.35 + c * 0.05, y: ey - 0.1, z: p.z - c * 0.35 + s * 0.05, vx: Math.sin(yaw) * g.speed, vy: vy * g.speed, vz: -Math.cos(yaw) * g.speed, dmg: g.dmg * this.power(), t: 0 }); this.shake = 0.3; return; }
    this.shake = Math.max(this.shake, g.n ? 0.35 : 0.08);
    for (let i = 0; i < (g.n || 1); i++) {
      const a = yaw + (R() - R()) * g.spread, e = vy + (R() - R()) * g.spread * 0.6, l = Math.hypot(1, e); this.bullet(p.x, ey, p.z, Math.sin(a) / l, e / l, -Math.cos(a) / l, g.dmg * this.power() * R(0.8, 1.2));
    }
  }
  bullet(x, y, z, dx, dy, dz, dmg) {
    let t = this.W.ray(x, y, z, dx, dy, dz, 40), hit = null;
    const test = (o, r, h) => { const ox = o.x - x, oz = o.z - z, b = ox * dx + oz * dz, q = dx * dx + dz * dz, near = b / q; if (near < 0) return; const d2 = (ox - dx * near) ** 2 + (oz - dz * near) ** 2; if (d2 > r * r) return; const k = Math.max(0, near - Math.sqrt(r * r - d2)); if (k >= t) return; const yy = y + dy * near; if (yy < o.y - 0.1 || yy > o.y + h) return; t = k; hit = o; };
    for (const m of this.mobs) if (m.hp > 0) test(m, m.F.r * 1.15, m.F.h); for (const p of this.props) if (p.hp > 0) test(p, 0.24, 0.6);
    const px = x + dx * t, py = y + dy * t, pz = z + dz * t;
    if (!hit) { if (t < 39) this.puff(px - dx * 0.04, py, pz - dz * 0.04, 3, [0.75, 0.7, 0.62], 1.2); return; }
    if (hit.F) { this.hurt(hit, dmg, dx, dz, 1.4); this.blood(px, py, pz, 3); } else this.hurtProp(hit, dmg);
  }
  noise(n) { const W = this.W, D = W.field(this.p.x, this.p.z, 'sound', n); for (const m of this.mobs) if (m.st === 'idle' && D[W.cell(m.x, m.z)] >= 0) m.st = 'chase', m.cool = R(0.3, 1.1); }
  hurtProp(q, d) { if (q.hp <= 0) return; q.hp -= d; if (q.hp <= 0) { this.props.splice(this.props.indexOf(q), 1); this.W.block[this.W.cell(q.x, q.z)] = 0; this.boom(q.x, q.y + 0.3, q.z, 75, 2.3, true, [0.4, 1, 0.2]); } }
  hurt(m, d, dx = 0, dz = 0, push = 1, how) {
    if (m.hp <= 0) return; if (m.F.boss && m.st === 'idle') this.wakeBoss(m);
    m.hp -= d; m.flash = 0.09; if (!m.F.mass) { const k = push / (m.F.hp > 100 ? 2.2 : 1); m.vx += dx * k; m.vz += dz * k; }
    if (m.hp > 0) { if (m.st === 'idle') m.st = 'chase'; if (R() < m.F.pain * Math.min(1, d / 14) && m.st !== 'charge') { m.st = 'pain'; m.t = 0.26; m.burst = 0; this.hear(m.F.deer ? 'deerpain' : 'elfpain', m.x, m.z); } return; }
    const p = this.p, gib = !m.F.deer && !m.F.boss && (m.hp < -28 || how === 'boom'); m.st = 'dead'; m.t = 0; m.gib = gib; this.kills++;
    this.hear(m.F.deer ? 'deerdie' : gib ? 'splat' : 'elfdie', m.x, m.z); this.blood(m.x, m.y + 0.45, m.z, gib ? 22 : 9); this.stain(m.x, m.z, gib ? 0.7 : 0.45);
    if (gib) for (const k of ['hat', 'boot', 'meat', 'meat', 'candy']) this.gibs.push({ k, x: m.x, y: m.y + 0.5, z: m.z, vx: R(-2.4, 2.4) + dx * 2, vy: R(2, 4.2), vz: R(-2.4, 2.4) + dz * 2, t: 0 });
    if (p.rageT > 0) p.hp = Math.min(150, p.hp + 4); else if (p.rage < 100) { p.rage = Math.min(100, p.rage + m.F.rage); if (p.rage >= 100) this.ui.msg('RAGE READY! Let it out.', 'big'); }
    this.streak = this.time - this.lastKill < 1.6 ? this.streak + 1 : 1; this.lastKill = this.time;
    if (m.F.boss) { this.bossDown(m); return; }
    if (this.streak >= 3) this.say(SANTA.multi); else if (R() < 0.24) this.say(m.F.deer ? SANTA.deer : gib ? SANTA.gib : SANTA.kill); else if (!gib && !m.F.deer && R() < 0.22) this.bark(m, 'die');
    if (m.k === 'bomber' && how !== 'self' && R() < 0.8) this.later(0.12, () => this.boom(m.x, m.y + 0.4, m.z, 45, 1.8, true)); 
    if (R() < 0.24) this.items.push({ k: m.k === 'nailer' ? 'bells' : m.k === 'foreman' ? 'coal' : m.k === 'bomber' ? 'gifts' : 'eggnog', x: m.x, z: m.z, y: this.W.floorAt(m.x, m.z), ph: 0, drop: true });
  }
  later(t, fn) { (this.queue = this.queue || []).push([this.time + t, fn, this.W]); }
  wakeBoss(m) { m.st = 'chase'; m.cool = 1.4; if (this.boss) return; this.boss = m; this.hear('boss', m.x, m.z, 1.6); this.shake = 0.8; this.ui.boss(m.F.boss); }
  bossDown(m) {
    this.shake = 1.4; this.slow = 1.6; this.ui.boss(null); for (let i = 0; i < 7; i++) this.later(i * 0.28, () => this.boom(m.x + R(-0.7, 0.7), m.y + R(0.3, 1.4), m.z + R(-0.7, 0.7), 0, 1.5, true));
    for (const o of this.mobs) if (o !== m && o.hp > 0) this.later(R(0.4, 1.6), () => this.hurt(o, 999, 0, 0, 0));
    if (m.k === 'rudolph') { this.later(2.2, () => { this.props.push({ k: 'sleigh', x: 22.5, z: 2.6, y: 0, r: 0, hp: 0 }); this.say('His nose went out. Well. Sleigh\'s parked at the north wall.', true); }); } else this.later(4.5, () => this.finish());
  }
  boom(x, y, z, dmg, rad, all, col = [1, 0.6, 0.25]) {
    this.booms.push({ x, y, z, t: 0, r: rad, c: col }); this.hear('boom', x, z, 1.1); const d0 = Math.hypot(x - this.p.x, z - this.p.z); this.shake = Math.max(this.shake, clamp(1.1 - d0 * 0.12, 0, 0.9));
    this.puff(x, y, z, 18, col, 4.5, true); this.puff(x, y, z, 8, [0.25, 0.23, 0.27], 2);
    if (!dmg) return;
    for (const m of [...this.mobs]) { if (m.hp <= 0) continue; const d = Math.max(0, Math.hypot(m.x - x, m.z - z) - m.F.r); if (d < rad && this.W.sees(x, y, z, m.x, m.y + 0.5, m.z)) { const l = Math.hypot(m.x - x, m.z - z) || 1; this.hurt(m, dmg * (1 - d / rad * 0.7), (m.x - x) / l, (m.z - z) / l, 4, 'boom'); } }
    for (const q of [...this.props]) if (q.hp > 0 && Math.hypot(q.x - x, q.z - z) < rad) this.later(0.12, () => this.hurtProp(q, 99));
    if (all && d0 < rad && this.W.sees(x, y, z, this.p.x, this.p.y + 0.5, this.p.z)) this.hurtSanta(dmg * 0.42 * (1 - d0 / rad * 0.8), x, z);
  }
  hurtSanta(d, x, z) {
    const p = this.p; if (p.dead || this.over || this.god) return; d *= [0.4, 0.75, 1.2][this.skill] * (p.rageT > 0 ? 0.35 : 1); const a = Math.min(p.coat, d * 0.5); p.coat -= a; p.hp -= d - a; p.hurtT = 0.45; this.shake = Math.max(this.shake, 0.3);
    if (x !== undefined) { const r = turn(Math.atan2(x - p.x, -(z - p.z)) - p.yaw); p.look = r > 0.3 ? 1 : r < -0.3 ? -1 : 0; p.lookT = 0.8; this.ui.hurt(r, Math.min(1, d / 25)); }
    if (p.hp <= 0) { p.hp = 0; p.dead = 0.01; sfx('santadie'); this.over = 'dead'; this.later(1.9, () => this.ui.dead()); } else { sfx('santapain'); if (p.hp < 25) this.say(SANTA.low); }
  }
  rage() { const p = this.p; if (p.rage < 100 || p.rageT > 0 || p.dead) return false; p.rage = 0; p.rageT = 9; p.hp = Math.min(150, p.hp + 25); sfx('rage'); this.say(SANTA.rage, true); this.shake = 0.7; this.noise(22); return true; }
  finish() { if (this.over) return; this.over = 'win'; this.on = false; this.ui.win({ kills: this.kills, total: this.total, secrets: this.secrets, all: this.W.secrets, time: this.time, par: this.def.par, bac: this.p.bac }); }

  // ---- effects ----
  puff(x, y, z, n, c, sp, glow) { for (let i = 0; i < n; i++) this.parts.push({ x, y, z, vx: R(-sp, sp) * 0.5, vy: R(-0.2, sp * 0.7), vz: R(-sp, sp) * 0.5, t: R(0.25, 0.6), s: R(0.012, glow ? 0.045 : 0.028), c, glow, g: glow ? 3 : 5 }); }
  blood(x, y, z, n) { const nice = !this.opt.gore; for (let i = 0; i < n; i++) this.parts.push({ x, y, z, vx: R(-1.5, 1.5), vy: R(0.3, 2.6), vz: R(-1.5, 1.5), t: R(0.4, 0.9), s: R(0.012, 0.032), c: nice ? pick([[1, 0.3, 0.3], [0.3, 0.9, 0.4], [1, 0.85, 0.2], [0.3, 0.7, 1]]) : [R(0.55, 0.8), 0.03, 0.06], g: 8 }); }
  stain(x, z, r) { this.stains.push({ x: x + R(-0.1, 0.1), z: z + R(-0.1, 0.1), r: r * R(0.8, 1.2), a: R(6.28), c: this.opt.gore ? [0.42, 0.02, 0.05] : pick([[0.9, 0.7, 0.1], [0.2, 0.6, 0.9], [0.8, 0.2, 0.7]]) }); if (this.stains.length > 70) this.stains.shift(); }

  // ---- update ----
  update(dt, inp) {
    if (!this.on) return; if (this.slow > 0) { this.slow -= dt; dt *= 0.35; }
    this.time += dt; if (this.queue) { const q = this.queue; this.queue = []; for (const e of q) if (e[2] === this.W) e[0] <= this.time ? e[1]() : this.queue.push(e); if (!this.on) return; }
    const p = this.p, W = this.W; this.flash = Math.max(0, this.flash - dt); this.shake = Math.max(0, this.shake - dt * 2.2);
    if (p.dead) p.dead = Math.min(1, p.dead + dt * 1.6); else this.player(dt, inp);
    if ((this.fieldT -= dt) <= 0) { this.fieldT = 0.3; this.field = W.field(p.x, p.z, 'walk'); }
    for (const d of W.doors) {
      const near = (o, r) => Math.hypot(o.x - d.x - 0.5, o.z - d.y - 0.5) < r; let want = false;
      if (!p.dead && near(p, d.secret && !d.found ? 0.98 : 1.35)) {
        if (d.lock && !p.keys.has(d.lock)) { if (!(d.nag > this.time)) { d.nag = this.time + 3; sfx('locked'); this.ui.msg(LOCKED[d.lock], 'warn'); } }
        else { want = true; if (d.secret && !d.found) { d.found = true; this.secrets++; sfx('secret'); this.ui.msg('SECRET STASH FOUND', 'big'); this.say(SANTA.secret, true); } if (d.lock) d.lock = null; }
      }
      if (!want && !d.lock && !d.secret) want = this.mobs.some(m => (m.hp > 0 && m.st !== 'idle' && near(m, 1.0)) || near(m, 0.75)); if (d.secret && d.found) want = true;
      if (want) { if (d.open === 0) this.hear('door', d.x + 0.5, d.y + 0.5); d.t = 1.4; } else d.t -= dt;
      d.open = clamp(d.open + (d.t > 0 ? dt * 3.2 : -dt * 2), 0, 1);
    }
    for (const m of this.mobs) this.mob(m, dt);
    for (let i = this.shots.length; i--;) if (this.shot(this.shots[i], dt)) this.shots.splice(i, 1);
    for (let i = this.parts.length; i--;) { const q = this.parts[i]; q.t -= dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const f = W.floorAt(q.x, q.z); if (q.y < f + 0.01) { q.y = f + 0.01; q.vx = q.vz = q.vy = 0; } if (q.t <= 0) this.parts.splice(i, 1); }
    for (const q of this.gibs) { if (q.rest) continue; q.vy -= 9 * dt; const c = W.cell(q.x + q.vx * dt, q.z + q.vz * dt); if (W.solid[c] || W.shut(c)) { q.vx *= -0.4; q.vz *= -0.4; } else { q.x += q.vx * dt; q.z += q.vz * dt; } q.y += q.vy * dt; const f = W.floorAt(q.x, q.z); if (q.y < f) { q.y = f; q.vy *= -0.35; q.vx *= 0.5; q.vz *= 0.5; if (Math.abs(q.vy) < 0.5) { q.rest = true; this.stain(q.x, q.z, 0.16); } } }
    if (this.gibs.length > 60) this.gibs.splice(0, this.gibs.length - 60); if (this.parts.length > 420) this.parts.splice(0, this.parts.length - 420);
    for (let i = this.booms.length; i--;) if ((this.booms[i].t += dt * 2.6) > 1) this.booms.splice(i, 1);
  }
  player(dt, inp) {
    const p = this.p, W = this.W; p.yaw += inp.turn; p.cool -= dt; p.hurtT -= dt; p.lookT -= dt; p.swap = Math.max(0, p.swap - dt); p.kick = Math.max(0, p.kick - dt * 6); p.shotT = (p.shotT || 0) + dt;
    const was = p.bac; p.bac = Math.max(0, p.bac - dt * 0.012); if (was > 0.7 && p.bac > 0.7) this.say(SANTA.drunk);
    if (p.rageT > 0) p.rageT -= dt;
    p.yaw += Math.sin(this.time * 1.1) * p.bac * 0.09 * dt * (Math.abs(p.mvx) + Math.abs(p.mvz) > 0.3 ? 1.6 : 0.5);
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw), sp = p.rageT > 0 ? 4.5 : 3.5; let mx = inp.mx, my = inp.my; const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
    const k = 1 - Math.exp(-dt * 11), tx = (s * my + c * mx) * sp, tz = (-c * my + s * mx) * sp; p.mvx += (tx - p.mvx) * k; p.mvz += (tz - p.mvz) * k;
    W.move(p, p.mvx * dt, p.mvz * dt, p.r);
    for (const q of this.props) if (q.r) this.apart(p, q, q.r + p.r); for (const m of this.mobs) if (m.hp > 0) this.apart(p, m, m.F.r + p.r - 0.04);
    const f = this.stand(p); if (p.y > f + 0.01) { p.vy -= 12 * dt; p.y = Math.max(f, p.y + p.vy * dt); } else { p.vy = 0; p.y += (f - p.y) * Math.min(1, dt * 16); }
    p.bob += Math.hypot(p.mvx, p.mvz) * dt * 2.6;
    const cell = W.cell(p.x, p.z); if (W.hurt[cell] && p.y < f + 0.05) { p.goo = (p.goo || 0) + dt; if (p.goo > 0.5) { p.goo = 0; this.hurtSanta(6); this.puff(p.x, p.y + 0.2, p.z, 6, [0.4, 1, 0.2], 2, true); } }
    if (W.exit[cell]) { const b = this.mobs.find(m => m.F.boss && m.hp > 0); if (!b) return this.finish(); }
    const t = this.opt.auto ? this.target(0.03) : null, G = this.gun();
    if (inp.fire || (t && t.F && (G.id !== 'fists' || Math.hypot(t.x - p.x, t.z - p.z) < 1.5))) this.fire(); if (inp.rage) this.rage();
    for (let i = this.items.length; i--;) { const q = this.items[i]; if (Math.hypot(q.x - p.x, q.z - p.z) < 0.55 && Math.abs(q.y - p.y) < 0.8 && this.take(q)) this.items.splice(i, 1); }
    for (const T of W.trigs) {
      if (T.done || p.x < T.x || p.z < T.y || p.x >= T.x + T.w || p.z >= T.y + T.h || (T.need && !p.keys.has(T.need))) continue; T.done = true; if (T.say) this.say(T.say, true); if (T.boss) { const b = this.mobs.find(m => m.k === T.boss); if (b && b.hp > 0) this.wakeBoss(b); }
      for (const [k, x, y] of T.spawn || []) { const m = this.spawn(k, x + 0.5, y + 0.5, true); m.cool = 1; this.puff(m.x, m.y + 0.5, m.z, 16, [1, 0.3, 0.35], 3, true); this.bark(m, 'wake'); this.hear('elf', m.x, m.z); }
    }
  }
  stand(o) { const W = this.W, r = o.r * 0.7; let f = W.floorAt(o.x, o.z); for (const [a, b] of [[-r, 0], [r, 0], [0, -r], [0, r]]) { const c = W.cell(o.x + a, o.z + b); if (!W.solid[c] && W.fl[c] - o.y <= 0.37) f = Math.max(f, W.fl[c]); } return f; }
  apart(a, b, r) { const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz); if (d < r && d > 0.001) this.W.move(a, dx / d * (r - d), dz / d * (r - d), a.r || a.F.r); }
  take(q) {
    const p = this.p, k = q.k; let ok = true;
    if (k === 'eggnog' || k === 'whiskey' || k === 'schnapps') { const [hp, cap, bac] = { eggnog: [10, 100, 0.08], whiskey: [28, 100, 0.25], schnapps: [100, 150, 0.6] }[k]; if (p.hp >= cap) return false; p.hp = Math.min(cap, p.hp + hp); p.bac = Math.min(1, p.bac + bac); sfx('drink'); if (R() < 0.4) this.say(SANTA.drink); }
    else if (k === 'coat' || k === 'plate') { const cap = k === 'coat' ? 100 : 50, v = k === 'coat' ? 100 : 20; if (p.coat >= cap) return false; p.coat = Math.min(cap, p.coat + v); sfx('item'); }
    else if (GIVE[k]) { if (p.ammo[k] >= CAPS[k]) return false; const n = Math.ceil(GIVE[k] * (q.drop ? 0.5 : 1) * (this.skill === 0 ? 1.5 : 1)); p.ammo[k] = Math.min(CAPS[k], p.ammo[k] + n); sfx('item'); this.ui.msg(`${ITEM[k]} +${n}`); return true; }
    else if (k.startsWith('key')) { p.keys.add(k); sfx('key'); this.ui.msg(ITEM[k], 'big'); return true; }
    else { const g = GUNS.find(g => g.id === k), a = { shotgun: 10, sleigher: 80, launcher: 6, topper: 3 }[k]; p.ammo[g.ammo] = Math.min(CAPS[g.ammo], p.ammo[g.ammo] + a); const fresh = !p.guns.includes(k); if (fresh) { p.guns.push(k); this.select(k); } sfx('weapon'); this.ui.msg(ITEM[k], 'big'); return true; }
    this.ui.msg(ITEM[k]); return ok;
  }
  mob(m, dt) {
    const p = this.p, W = this.W, F = m.F; m.flash = Math.max(0, m.flash - dt); m.t += m.st === 'dead' ? dt : 0;
    if (Math.abs(m.vx) + Math.abs(m.vz) > 0.02) { W.move(m, m.vx * dt, m.vz * dt, F.r); const k = Math.exp(-dt * 7); m.vx *= k; m.vz *= k; }
    const fl = W.floorAt(m.x, m.z); m.y += (fl - m.y) * Math.min(1, dt * 12); if (m.st === 'dead') return;
    const dx = p.x - m.x, dz = p.z - m.z, d = Math.hypot(dx, dz) || 0.01, ux = dx / d, uz = dz / d;
    m.seeT = (m.seeT || R(0.2)) - dt; if (m.seeT <= 0) { m.seeT = 0.16; m.sees = !p.dead && d < 20 && W.sees(m.x, m.y + F.h * 0.7, m.z, p.x, p.y + 0.55, p.z); }
    if (m.st === 'idle') { if (m.sees && d < 13 && (m.fx * ux + m.fz * uz > -0.2 || d < 3)) { if (F.boss) return this.wakeBoss(m); m.st = 'chase'; m.cool = R(0.4, 1.1); this.bark(m, BARKS[m.k] ? m.k : 'wake', d < 7 && R() < 0.5); this.hear(F.deer ? 'deer' : 'elf', m.x, m.z); } return; }
    if (p.dead) { m.anim += dt * 5; return; }
    m.cool -= dt; const face = (k = 9) => { m.fx += (ux - m.fx) * Math.min(1, dt * k); m.fz += (uz - m.fz) * Math.min(1, dt * k); };
    if (m.st === 'pain') { if ((m.t -= dt) <= 0) m.st = 'chase'; return; }
    if (m.st === 'wind') {
      face(); if ((m.t -= dt) > 0) return;
      if (m.act === 'melee') { if (d < F.reach + 0.35) { this.hurtSanta(F.dmg * R(0.8, 1.2), m.x, m.z); this.hear('hit', m.x, m.z); } m.st = 'after'; m.t = 0.25; }
      else if (m.act === 'charge') { m.st = 'charge'; m.t = 1.3; m.cx = ux; m.cz = uz; m.hit = false; this.hear(F.boss ? 'boss' : 'deer', m.x, m.z); }
      else if (m.act === 'call') { const kind = m.k === 'rudolph' ? 'charger' : pick(['picket', 'bomber']); for (let i = 0; i < 2 + this.skill; i++) { let x, z, n = 0; do { x = m.x + R(-5, 5); z = m.z + R(-5, 5); n++; } while (n < 30 && (W.solid[W.cell(x, z)] || this.field[W.cell(x, z)] < 3 || W.block[W.cell(x, z)])); if (n < 30) { const q = this.spawn(kind, x, z, true); this.puff(x, q.y + 0.5, z, 14, [1, 0.3, 0.3], 3, true); } } this.hear('boss', m.x, m.z); m.st = 'after'; m.t = 0.5; }
      else { this.throw(m, d); if (--m.burst > 0) { m.t = F.boss ? 0.3 : 0.17; return; } m.st = 'after'; m.t = 0.22; }
      return;
    }
    if (m.st === 'after') { if ((m.t -= dt) <= 0) { m.st = 'chase'; m.cool = F.cool * R(0.7, 1.3) * (F.boss && m.hp < m.max * 0.4 ? 0.55 : 1) * [1.3, 1, 0.75][this.skill]; } return; }
    if (m.st === 'charge') {
      m.anim += dt * 14; m.t -= dt; m.fx = m.cx; m.fz = m.cz; const hit = W.move(m, m.cx * F.charge * dt, m.cz * F.charge * dt, F.r);
      if (!m.hit && d < F.r + p.r + 0.28) { m.hit = true; this.hurtSanta(F.dmg * 1.15, m.x, m.z); W.move(p, m.cx * 0.5, m.cz * 0.5, p.r); p.mvx += m.cx * 6; p.mvz += m.cz * 6; this.hear('stomp', m.x, m.z); m.t = Math.min(m.t, 0.15); }
      if (hit || m.t <= 0) { if (hit) { this.hear('stomp', m.x, m.z); if (d < 6) this.shake = Math.max(this.shake, 0.3); } m.st = 'after'; m.t = hit ? 0.8 : 0.35; } return;
    }
    // chase
    if (m.k === 'bomber' && d < 0.95) { m.hp = 0; m.st = 'dead'; m.t = 9; m.gib = true; m.gone = true; this.kills++; this.boom(m.x, m.y + 0.4, m.z, F.dmg * 1.6, 1.9, true); this.blood(m.x, m.y + 0.4, m.z, 14); this.stain(m.x, m.z, 0.7); return; }
    if (m.cool <= 0 && m.sees) {
      const go = (a, t) => { m.act = a; m.st = 'wind'; m.t = t; m.burst = F.burst || 1; };
      if (F.reach && d < F.reach) return go('melee', F.wind * 0.8);
      if (F.boss) { const live = this.mobs.reduce((n, q) => n + (q.hp > 0 && !q.F.boss), 0), r = R(); if (r < 0.2 && live < 5 && m.hp < m.max * 0.85) return go('call', 0.8); if (F.charge && r < 0.55 && d > 2 && d < 10) return go('charge', 0.55); if (d < 16) return go('shoot', F.wind); }
      else if (F.charge && d > 1.8 && d < 8 && Math.abs(p.y - m.y) < 0.4) return go('charge', F.wind); else if (F.shot && d < 13) return go('shoot', F.wind); else m.cool = 0.3;
    }
    let gx = ux, gz = uz; const c = W.cell(m.x, m.z), D = this.field;
    if (!m.sees || d > 6 || m.k === 'bomber') { let b = D[c] < 0 ? 999 : D[c], n = -1; for (const q of [c - W.w, c + 1, c + W.w, c - 1]) if (D[q] >= 0 && D[q] < b) { b = D[q]; n = q; } if (n >= 0) { const x = n % W.w + 0.5 - m.x, z = (n / W.w | 0) + 0.5 - m.z, l = Math.hypot(x, z) || 1; gx = x / l; gz = z / l; } else if (D[c] !== 0 && !m.sees) { m.anim += dt; return; } }
    else if (F.shot && !F.boss) { if (d < 3.2) { gx = -ux; gz = -uz; } else if (d < 7) { gx = ux * 0.3 + -uz * m.side; gz = uz * 0.3 + ux * m.side; if (R() < dt * 0.5) m.side *= -1; } }
    else if (d < (F.reach || 0.5) * 0.8) { gx = gz = 0; }
    const sp = F.sp * (F.boss && m.hp < m.max * 0.4 ? 1.35 : 1) * [0.85, 1, 1.12][this.skill], l = Math.hypot(gx, gz); if (l > 0.1) { if (W.move(m, gx / l * sp * dt, gz / l * sp * dt, F.r * 0.9)) m.side *= R() < 0.1 ? -1 : 1; m.fx += (gx / l - m.fx) * Math.min(1, dt * 8); m.fz += (gz / l - m.fz) * Math.min(1, dt * 8); m.anim += dt * sp * 3.1; }
    for (const o of this.mobs) if (o !== m && o.hp > 0 && Math.abs(o.x - m.x) < 1) this.apart(m, o, (F.r + o.F.r) * 0.95); for (const q of this.props) if (q.r) this.apart(m, q, q.r + F.r);
    if (F.boss && (m.step = (m.step || 0) + dt * sp) > 1.1) { m.step = 0; this.hear('stomp', m.x, m.z, 0.7); if (d < 7) this.shake = Math.max(this.shake, 0.12); }
    if (R() < dt * 0.035) { this.hear(F.deer ? 'deer' : 'elf', m.x, m.z, 0.7); if (!F.deer && d < 9 && m.sees) this.bark(m, BARKS[m.k] ? m.k : 'wake'); }
  }
  throw(m, d) {
    const F = m.F, p = this.p, h = m.y + F.h * 0.55, lead = F.boss ? 0.5 : 0.25, t = d / F.ss, tx = p.x + p.mvx * t * lead, tz = p.z + p.mvz * t * lead, a0 = Math.atan2(tx - m.x, tz - m.z), n = F.fan ? (m.hp < m.max * 0.5 && F.boss ? 5 : F.fan) : 1;
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.24 + R(-0.03, 0.03), lob = m.k === 'foreman'; this.shots.push({ k: F.shot, x: m.x + Math.sin(a) * F.r, y: h, z: m.z + Math.cos(a) * F.r, vx: Math.sin(a) * F.ss, vz: Math.cos(a) * F.ss, vy: (p.y + 0.4 - h) / Math.max(0.2, t) + (lob ? t * 2.5 : 0), g: lob ? 5 : 0, dmg: F.dmg, t: 0, blast: lob }); }
    this.hear(F.shot === 'nail' ? 'nail' : F.shot === 'goo' ? 'goo' : 'launcher', m.x, m.z, 0.8);
  }
  shot(q, dt) {
    q.t += dt; if (q.t > 6) return true; q.vy -= (q.g || 0) * dt; const n = 2, W = this.W, p = this.p, s = SHOT[q.k];
    for (let i = 0; i < n; i++) {
      q.x += q.vx * dt / n; q.y += q.vy * dt / n; q.z += q.vz * dt / n; const c = W.cell(q.x, q.z);
      const wall = W.solid[c] || W.shut(c) || q.y < W.fl[c] || (!W.sky[c] && q.y > W.ce[c]) || this.props.some(o => o.r > 0.2 && o.k !== 'tree' && q.y < o.y + 0.7 && Math.hypot(o.x - q.x, o.z - q.z) < o.r + 0.05 && (o.hp > 0 ? (this.hurtProp(o, q.dmg), true) : true));
      if (q.mine) { const m = this.mobs.find(m => m.hp > 0 && Math.hypot(m.x - q.x, m.z - q.z) < m.F.r + s.r && q.y > m.y - 0.1 && q.y < m.y + m.F.h + 0.2); if (m || wall) { if (m) this.hurt(m, q.dmg * 0.6, q.vx / 8, q.vz / 8, 3, 'boom'); if (q.k === 'star') this.nova(q, m); else this.boom(q.x - q.vx * 0.012, Math.max(q.y, 0.1), q.z - q.vz * 0.012, q.dmg, 2.3, true); return true; } }
      else { if (!p.dead && Math.hypot(p.x - q.x, p.z - q.z) < p.r + s.r && q.y > p.y - 0.1 && q.y < p.y + 0.95) { this.hurtSanta(q.dmg * R(0.8, 1.2), q.x - q.vx, q.z - q.vz); this.puff(q.x, q.y, q.z, 6, s.c, 2, true); if (q.k === 'goo') this.hear('splat', q.x, q.z); return true; } if (wall) { if (q.blast) this.boom(q.x - q.vx * 0.02, Math.max(q.y, W.floorAt(q.x, q.z) + 0.1), q.z - q.vz * 0.02, 0, 0.8, false); this.puff(q.x - q.vx * 0.02, q.y, q.z - q.vz * 0.02, 6, s.c, 2, true); if (q.blast && Math.hypot(p.x - q.x, p.z - q.z) < 1.2) this.hurtSanta(q.dmg * 0.4, q.x, q.z); return true; } }
    }
    if (R() < dt * 30) this.parts.push({ x: q.x, y: q.y + (q.k === 'star' ? 0.2 : 0.1), z: q.z, vx: R(-0.3, 0.3), vy: R(0, 0.5), vz: R(-0.3, 0.3), t: 0.3, s: 0.025, c: s.c, glow: true, g: 0 });
    return false;
  }
  nova(q, hit) { this.boom(q.x, Math.max(q.y, 0.2), q.z, 0, 3.4, false, [1, 0.95, 0.5]); this.shake = 1; for (const m of [...this.mobs]) { if (m.hp <= 0 || m === hit && !m.F.boss) continue; const d = Math.hypot(m.x - q.x, m.z - q.z); if (d < 6 && this.W.sees(q.x - q.vx * 0.03, 1, q.z - q.vz * 0.03, m.x, m.y + 0.6, m.z)) { for (let i = 0; i < 12; i++) this.parts.push({ x: q.x + (m.x - q.x) * i / 12, y: 0.6 + R(-0.1, 0.1), z: q.z + (m.z - q.z) * i / 12, vx: 0, vy: 0, vz: 0, t: R(0.2, 0.5), s: 0.05, c: [1, 0.95, 0.5], glow: true, g: 0 }); this.hurt(m, q.dmg * 0.75 * (1 - d / 12), 0, 0, 0, 'boom'); } } }

  // ---- draw ----
  draw(time, still) {
    const rd = this.rd, p = this.p, W = this.W, S = this.S, sh = this.shake * this.shake * 0.09, bob = Math.sin(p.bob * 2) * 0.022 * Math.min(1, Math.hypot(p.mvx, p.mvz) / 2), drunk = p.bac;
    const cam = still || { x: p.x + R(-sh, sh), y: p.y + 0.66 + bob + R(-sh, sh) - p.dead * 0.48, z: p.z + R(-sh, sh), yaw: p.yaw + Math.sin(time * 0.9) * drunk * 0.05, roll: Math.sin(time * 0.75) * drunk * 0.1 + p.dead * 0.5 + (p.hurtT > 0 ? p.look * p.hurtT * 0.07 : 0), zoom: 1 + Math.sin(time * 1.3) * drunk * 0.07 + (p.rageT > 0 ? 0.09 : 0), pitch: p.kick * 0.012 };
    rd.begin(cam); const near = o => { const dx = o.x - cam.x, dz = o.z - cam.z; return dx * Math.sin(cam.yaw) - dz * Math.cos(cam.yaw) > -1 && dx * dx + dz * dz < 1300; };
    const cx = Math.cos(cam.yaw), cz = Math.sin(cam.yaw), L = (x, z, k = 1) => W.lightAt(x, z).map(v => v * k), up = 0.004;
    if (this.flash > 0) rd.light(cam.x + Math.sin(cam.yaw) * 0.5, cam.y, cam.z - Math.cos(cam.yaw) * 0.5, 6, [1.3, 1, 0.55]);
    if (p.rageT > 0 && !still) rd.light(cam.x, cam.y, cam.z, 5, [0.8, 0.08, 0.05]);
    for (const b of this.booms) if (near(b)) { const k = 1 - b.t; rd.light(b.x, b.y, b.z, b.r * 2.6, b.c.map(v => v * 2 * k)); }
    for (const s of this.stains) if (near(s)) rd.flat(rd.splat, s.x, W.floorAt(s.x, s.z) + up, s.z, s.r, s.c.map((v, i) => v * Math.min(1.3, W.light[W.cell(s.x, s.z) * 3 + i] + 0.35)), s.a);
    for (const o of this.props) if (near(o)) { if (o.r) rd.flat(rd.shadow, o.x, o.y + up, o.z, o.r * 1.25, [0, 0, 0]); rd.sprite(S.prop[o.k], o.x, o.y, o.z, L(o.x, o.z), { size: o.k === 'fire' ? 1 + Math.sin(time * 13 + o.x) * 0.06 : 1, mir: o.k === 'fire' && (time * 8 | 0) & 1 }); }
    for (const o of this.items) if (near(o)) { const k = o.k.startsWith('key') || GUNS.some(g => g.id === o.k); rd.flat(rd.shadow, o.x, o.y + up, o.z, 0.13, [0, 0, 0]); rd.sprite(S.item[o.k], o.x, o.y + 0.04 + (k ? 0.1 + Math.sin(time * 3 + o.ph) * 0.04 : 0), o.z, L(o.x, o.z).map(v => Math.max(v, 0.6) * (1 + Math.sin(time * 5 + o.ph) * 0.15)), { size: k ? 1.25 : 1.05 }); if (k) rd.light(o.x, o.y + 0.4, o.z, 1.8, o.k === 'keygreen' ? [0.1, 0.7, 0.2] : o.k === 'keyred' ? [0.8, 0.15, 0.1] : [0.7, 0.55, 0.15]); }
    for (const g of this.gibs) if (near(g)) rd.sprite(S.gib[g.k], g.x, g.y, g.z, L(g.x, g.z));
    for (const m of this.mobs) {
      if (m.gone || !near(m)) continue; const A = S.mob[m.k]; let s, mir = false;
      const vx = cam.x - m.x, vz = cam.z - m.z, vl = Math.hypot(vx, vz) || 1, a = Math.atan2(m.fx * cx + m.fz * cz, (m.fx * vx + m.fz * vz) / vl), k = Math.min(4, Math.round(Math.abs(a) / (Math.PI / 4)));
      if (m.st === 'dead') { const seq = m.gib && A.gib.length ? A.gib : A.die; s = seq[Math.min(2, m.t / 0.16 | 0)]; mir = m.side < 0; } else if (m.st === 'pain') s = A.pain; else if (m.st === 'wind' && k < 2) s = A.attack[m.t < 0.16 ? 1 : 0]; else if (m.st === 'after' && k < 2) s = A.attack[1]; else { s = A.walk[m.st === 'idle' ? 0 : (m.anim | 0) & 3][k]; mir = a < 0; }
      const c = L(m.x, m.z).map(v => Math.max(v, 0.62)); if (m.st !== 'dead') rd.flat(rd.shadow, m.x, W.floorAt(m.x, m.z) + up, m.z, m.F.r * 0.95, [0, 0, 0]); rd.sprite(s, m.x, m.y, m.z, c, { mir, f: m.flash > 0 ? 0.75 : 0 });
      if (m.k === 'rudolph' && m.hp > 0) rd.light(m.x + m.fx * 0.7, m.y + 1.2, m.z + m.fz * 0.7, 4.5, [1.4, 0.15, 0.08]);
    }
    for (const q of this.shots) { rd.sprite(S.shot[q.k], q.x, q.y - 0.12, q.z, [1, 1, 1], { mir: (time * 14 | 0) & 1 }); rd.light(q.x, q.y, q.z, 2.4, SHOT[q.k].c.map(v => v * 0.8)); }
    for (const q of this.parts) if (near(q) && Math.hypot(q.x - cam.x, q.z - cam.z) > 0.55) rd.dot(q.x, q.y, q.z, q.s, q.glow ? q.c : q.c.map((v, i) => v * Math.min(1.2, W.light[W.cell(q.x, q.z) * 3 + i] + 0.4)), q.glow);
    for (const b of this.booms) { const k = Math.sin(Math.min(1, b.t) * Math.PI); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = b.r * 0.32 * b.t * (0.5 + (i % 3) * 0.4); rd.dot(b.x + Math.cos(a) * r * cx, b.y + Math.sin(a) * r, b.z + Math.cos(a) * r * cz, k * b.r * (0.13 - (i % 4) * 0.02), i % 3 ? b.c : [1, 1, 0.85], true); } }
    if (W.sky[W.cell(cam.x, cam.z)] || still) for (let i = 0; i < 170; i++) { const h = i * 12.9898, f = v => (v % 1 + 1) % 1, x = Math.floor(cam.x) + f(Math.sin(h) * 4375.5 + time * 0.06 * (1 + i % 3) - 0) * 11 - 5.5, z = Math.floor(cam.z) + f(Math.sin(h * 1.7) * 9631.2) * 11 - 5.5, y = 3.3 - f(Math.sin(h * 2.3) * 731.7 + time * (0.16 + i % 5 * 0.03)) * 3.4; const c = W.cell(x, z); if (W.sky[c] && !W.solid[c] && y > W.fl[c] && Math.hypot(x - cam.x, z - cam.z) > 0.9) rd.dot(x, y, z, 0.011 + i % 3 * 0.004, [0.85, 0.9, 1], true); }
    let gun = null;
    if (!still && !p.dead) {
      const g = this.gun(), t = p.shotT, fr = g.id === 'fists' ? (t < 0.17 ? (p.side > 0 ? 1 : 2) : 0) : g.id === 'shotgun' ? (t < 0.1 ? 1 : t > 0.34 && t < 0.7 ? 2 : 0) : g.id === 'sleigher' ? (t < 0.08 ? ((time * 24 | 0) & 1) + 1 : 0) : t < 0.09 ? 1 : g.id === 'topper' && t < 0.4 ? 2 : 0;
      const l = L(p.x, p.z).map(v => clamp(v * 1.1 + 0.15 + (this.flash > 0 ? 0.6 : 0), 0.35, 1.35)), mv = Math.min(1, Math.hypot(p.mvx, p.mvz) / 3);
      gun = { s: S.gun[g.id][fr], k: g.k, x: Math.sin(p.bob) * 9 * mv + Math.sin(time * 0.8) * drunk * 9, y: Math.abs(Math.cos(p.bob)) * 6 * mv + p.swap * 260 + p.kick * (g.id === 'fists' ? 0 : 7) + Math.sin(time * 1.7) * 1.2 + 6, c: p.rageT > 0 ? [l[0] * 1.3, l[1] * 0.75, l[2] * 0.75] : l };
    }
    rd.end(time, gun, this.boss && this.boss.hp > 0 ? 1 : p.rageT > 0 ? 1 : 0);
  }
}
