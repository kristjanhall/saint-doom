// A bot plays a level start to finish without drawing it.
// node test/bot.mjs [level 1-4] [skill 0-2] [runs]
import { Game, GUNS, CAPS, freshKit } from '../js/game.js';
import { LEVELS } from '../js/levels.js';
const [lv, skill, runs] = [2, 3, 4].map((i, k) => +(process.argv[i] ?? [1, 1, 3][k]));
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
const KIT = n => { const k = freshKit(); if (n > 0) { k.guns.push('shotgun'); k.ammo.bells = 110; k.ammo.coal = 24; } if (n > 1) { k.guns.push('sleigher', 'launcher'); k.ammo.gifts = 8; k.ammo.bells = 160; } if (n > 2) { k.guns.push('topper'); k.ammo.stars = 3; } return k; };
for (let run = 0; run < runs; run++) {
  let done = null; const ui = { msg() {}, bark() {}, hurt() {}, gun() {}, boss() {}, dead() { done = 'dead'; }, win(s) { done = 'win'; } };
  const g = new Game({ setLevel() {} }, {}, ui, { assist: true, auto: false, gore: true });
  g.load(lv - 1, KIT(lv - 1), skill); const W = g.W, dt = 1 / 30; let goal = null, D = null, t = 0, react = 0, low = 100, stuck = 0, lx = 0, lz = 0, log = '';
  while (!done && t < 900) {
    t += dt; const p = g.p, inp = { mx: 0, my: 0, turn: 0, fire: false, rage: p.rage >= 100 };
    const foes = g.mobs.filter(m => m.hp > 0 && m.sees && Math.hypot(m.x - p.x, m.z - p.z) < 14).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)), foe = foes[0];
    react = foe ? react + dt : 0; let want = p.yaw;
    if (!goal || Math.hypot(goal.x - p.x, goal.z - p.z) < 0.45 || goal.until < t || (goal.it && !g.items.includes(goal.it))) {
      const F = W.field(p.x, p.z, 'walk', 999, p.keys), at = o => F[W.cell(o.x, o.z)], ok = g.items.filter(i => at(i) >= 0 && !(goal && goal.it === i));
      const need = i => i.k.startsWith('key') ? 0.2 : GUNS.some(q => q.id === i.k) ? (p.guns.includes(i.k) ? 9 : 0.3) : ['eggnog', 'whiskey', 'schnapps'].includes(i.k) ? (p.hp < 65 ? 0.4 : 9) : ['coat', 'plate'].includes(i.k) ? (p.coat < 40 ? 1 : 9) : p.ammo[i.k] >= CAPS[i.k] ? 9 : p.ammo[i.k] < 40 && i.k === 'bells' ? 0.7 : 2.5;
      const best = ok.filter(i => need(i) < 5).sort((a, b) => at(a) * need(a) - at(b) * need(b))[0], boss = g.mobs.find(m => m.F.boss && m.hp > 0); let e = null;
      if (best && at(best) * need(best) < 60) e = { x: best.x, z: best.z, it: best };
      else if (boss && at(boss) >= 0) { let x, z, n = 0; do { x = boss.x + (Math.random() - .5) * 10; z = boss.z + (Math.random() - .5) * 10; } while (n++ < 40 && !(F[W.cell(x, z)] >= 0)); e = { x, z, until: t + 3 }; }
      else for (let c = 0; c < W.exit.length; c++) if (W.exit[c] && F[c] >= 0) { e = { x: c % W.w + .5, z: (c / W.w | 0) + .5 }; break; }
      goal = e || goal || { x: p.x, z: p.z }; goal.until = goal.until || t + 40; D = W.field(goal.x, goal.z, 'walk', 999, new Set(['keyred', 'keygreen', 'keygold']));
    }
    const c = W.cell(p.x, p.z); let b = D[c] < 0 ? 999 : D[c], n = -1; for (const q of [c - W.w, c + 1, c + W.w, c - 1]) if (D[q] >= 0 && D[q] < b && (!W.hurt[q] || p.hp > 60)) { b = D[q]; n = q; }
    let gx = goal.x - p.x, gz = goal.z - p.z; if (n >= 0 && D[c] > 0) { gx = n % W.w + .5 - p.x; gz = (n / W.w | 0) + .5 - p.z; }
    if (foe) { want = Math.atan2(foe.x - p.x, -(foe.z - p.z)); const d = Math.hypot(foe.x - p.x, foe.z - p.z); if (react > 0.3 && Math.abs(turn(want - p.yaw)) < 0.12) inp.fire = true;
      const pref = d < 1.4 && !p.ammo.coal ? 'fists' : foe.F.boss && p.ammo.stars ? 'topper' : foe.F.hp > 100 && d > 3 && p.ammo.gifts ? 'launcher' : d < 4.5 && p.ammo.coal ? 'shotgun' : p.guns.includes('sleigher') && p.ammo.bells > 20 ? 'sleigher' : p.ammo.bells ? 'pistol' : p.ammo.coal ? 'shotgun' : 'fists'; if (g.has(GUNS.find(q => q.id === pref))) g.select(pref);
      if (d < 3 && p.gun !== 'fists') { gx = p.x - foe.x + (foe.z - p.z) * Math.sin(t) * 1.5; gz = p.z - foe.z - (foe.x - p.x) * Math.sin(t) * 1.5; } else if (p.gun === 'fists') { gx = foe.x - p.x; gz = foe.z - p.z; } else if (d < 9) { const s = Math.sin(t * 1.3) > 0 ? 1 : -1; gx = (foe.z - p.z) * s; gz = -(foe.x - p.x) * s; } } else want = Math.atan2(gx, -gz);
    inp.turn = Math.max(-3.4 * dt, Math.min(3.4 * dt, turn(want - p.yaw))); const l = Math.hypot(gx, gz) || 1, s = Math.sin(p.yaw), k = Math.cos(p.yaw); inp.my = (gx * s - gz * k) / l; inp.mx = (gx * k + gz * s) / l;
    if ((stuck += dt) > 6) { stuck = 0; if (!foe && Math.hypot(p.x - lx, p.z - lz) < 0.6) { log = `stuck near ${p.x.toFixed(1)},${p.z.toFixed(1)} going to ${goal.it?.k || 'point'} ${goal.x | 0},${goal.z | 0}`; goal = null; } lx = p.x; lz = p.z; }
    g.update(dt, inp); if (![p.x, p.y, p.z, p.hp].every(Number.isFinite)) { done = 'NaN'; } low = Math.min(low, p.hp);
  }
  const p = g.p; console.log(`L${lv} ${LEVELS[lv - 1].name} skill ${skill}: ${done || 'TIMEOUT'} ${t | 0}s kills ${g.kills}/${g.total} secrets ${g.secrets} hp ${p.hp | 0} (low ${low | 0}) ammo ${JSON.stringify(p.ammo)} at ${p.x | 0},${p.z | 0} keys ${[...p.keys]} ${log}`);
}
