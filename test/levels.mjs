// Checks every level can be finished: node test/levels.mjs
import { LEVELS } from '../js/levels.js';
let bad = 0; const fail = m => { bad++; console.log('FAIL ' + m); };
LEVELS.forEach((D, n) => {
  const L = D.make(), at = o => (o.z | 0) * L.w + (o.x | 0), tag = `${n + 1} ${D.name}:`;
  for (let i = 0; i < L.w; i++) for (const c of [i, (L.h - 1) * L.w + i]) if (!L.solid[c]) fail(`${tag} open edge at column ${i}`);
  for (let j = 0; j < L.h; j++) for (const c of [j * L.w, j * L.w + L.w - 1]) if (!L.solid[c]) fail(`${tag} open edge at row ${j}`);
  for (const p of L.props) if (!['fire'].includes(p.k) && L.fl[at(p)] < 0.4) L.block[at(p)] = 1;
  const seen = new Set();
  for (const [kind, list] of [['mob', L.mobs], ['item', L.items], ['prop', L.props], ['spawn', L.trigs.flatMap(t => (t.spawn || []).map(s => ({ k: s[0], x: s[1] + .5, z: s[2] + .5 })))]]) for (const o of list) {
    const c = at(o), p = `${kind} ${o.k} at ${o.x | 0},${o.z | 0}`;
    if (L.solid[c] || L.doorAt[c] >= 0) fail(`${tag} ${p} is inside a wall or door`);
    if (kind !== 'prop' && L.hurt[c]) fail(`${tag} ${p} is in goo`);
    if (kind !== 'prop' && L.block[c]) fail(`${tag} ${p} is inside a prop`);
    if (kind === 'item' || kind === 'prop') { if (seen.has(c)) fail(`${tag} ${p} overlaps`); seen.add(c); }
  }
  const keys = new Set(); let D2;
  for (let k = 0; k < 5; k++) { D2 = L.field(L.start[0], L.start[1], 'walk', 999, keys); for (const i of L.items) if (i.k.startsWith('key') && D2[at(i)] >= 0) keys.add(i.k); }
  for (const [kind, list] of [['mob', L.mobs], ['item', L.items]]) for (const o of list) if (D2[at(o)] < 0) fail(`${tag} ${kind} ${o.k} at ${o.x | 0},${o.z | 0} cannot be reached`);
  for (const d of L.doors) { if (D2[d.c] < 0) fail(`${tag} door ${d.x},${d.y} cannot be reached`); const v = !L.solid[d.c - L.w] && !L.solid[d.c + L.w], h = !L.solid[d.c - 1] && !L.solid[d.c + 1]; if (v === h) fail(`${tag} door ${d.x},${d.y} needs a wall on exactly two sides`); }
  if (n < 3 && ![...L.exit].some((e, c) => e && D2[c] >= 0)) fail(`${tag} exit cannot be reached`);
  console.log(`${tag} ${L.mobs.length} enemies, ${L.secrets} secrets, keys ${[...keys].join(' ') || 'none'}`);
});
console.log(bad ? bad + ' problems' : 'all levels can be finished'); process.exit(bad ? 1 : 0);
