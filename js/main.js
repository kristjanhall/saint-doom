import { build, santaFace, santaHero } from './sprites.js';
import { toCanvas } from './model.js';
import { Renderer } from './render.js';
import { Game, GUNS, freshKit } from './game.js';
import { LEVELS } from './levels.js';
import { makeInput } from './input.js';
import * as audio from './audio.js';
import { DEATH, GRADES, ENDING } from './text.js';

const $ = i => document.getElementById(i), scr = $('screen'), store = { get(k, d) { try { return JSON.parse(localStorage.getItem('saintdoom.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('saintdoom.' + k, JSON.stringify(v)); } catch {} } };
const opt = { sens: 1, sfx: 0.8, music: 0.55, assist: true, auto: false, gore: true, moveLeft: false, ...store.get('opt', {}) };
let save = store.get('save', null), game, rd, S, state = 'load', hero, faces, input, res = 250, start = freshKit();
const pick = a => a[Math.random() * a.length | 0];

// ---- HUD ----
const barks = [], AMMO = { bells: 'Jingle bells', coal: 'Coal', gifts: 'Gifts', stars: 'Stars' };
const ui = {
  msg(t, c = '') { const p = document.createElement('p'); p.textContent = t; p.className = c; if (c === 'santa' || c === 'big') $('msgs').querySelector('.' + c)?.remove(); $('msgs').append(p); while ($('msgs').children.length > 4) $('msgs').firstChild.remove(); setTimeout(() => p.remove(), c === 'warn' ? 5000 : c ? 3600 : 2300); },
  bark(m, t) { if (barks.length > 1) barks.shift().el.remove(); const el = document.createElement('p'); el.textContent = t; $('barks').append(el); barks.push({ m, el, until: game.time + 2.1 }); },
  hurt(r, k) { $('hit').style.setProperty('--hx', r > 0.3 ? '100%' : r < -0.3 ? '0%' : '50%'); hit = Math.max(hit, 0.35 + k * 0.55); try { navigator.vibrate?.(25); } catch {} },
  gun(g) { ui.msg(g.name); }, boss(n) { $('boss').hidden = !n; if (n) $('boss').firstElementChild.textContent = n; },
  dead() { screen('dead'); }, win(s) { state = 'win'; input.on(false); screen('review', s); },
};
let hit = 0, back = 'title'; const shown = {};
const put = (k, v, fn) => { if (shown[k] !== v) { shown[k] = v; fn(v); } };
function hud(dt, t) {
  const p = game.p, g = game.gun();
  put('am', g.ammo ? p.ammo[g.ammo] : '∞', v => $('hAmmo').firstElementChild.textContent = v); put('al', g.ammo ? AMMO[g.ammo] : 'Mittens', v => $('hAmmo').lastElementChild.textContent = v);
  put('hp', Math.ceil(p.hp), v => $('hHp').firstElementChild.textContent = v + '%'); put('co', Math.ceil(p.coat), v => $('hCoat').firstElementChild.textContent = v + '%'); put('ba', Math.round(p.bac * 50) * 2, v => $('bac').firstElementChild.style.width = v + '%');
  ['keyred', 'keygreen', 'keygold'].forEach((k, i) => put(k, p.keys.has(k), v => $('keys').children[i].className = v ? 'rgy'[i] : ''));
  put('ra', p.rageT > 0 ? Math.ceil(p.rageT / 9 * 100) : Math.round(p.rage), v => $('bRage').style.setProperty('--p', v + '%')); put('rr', p.rage >= 100, v => $('bRage').classList.toggle('ready', v));
  const lvl = p.hp > 80 ? 0 : p.hp > 60 ? 1 : p.hp > 40 ? 2 : p.hp > 20 ? 3 : 4, f = p.dead ? 'dead' : p.rageT > 0 ? 'rage' : p.hurtT > 0 ? 'ow' + lvl : game.time - game.lastKill < 0.8 ? 'grin' + lvl : lvl + '' + (p.lookT > 0 ? p.look + 1 : [1, 1, 0, 1, 2, 1][(t * 0.9 | 0) % 6]);
  put('fa', f, k => { const x = $('face').getContext('2d'), c = faces(k); x.clearRect(0, 0, 60, 58); x.drawImage(c, 30 - c.width / 2 | 0, 58 - c.height); });
  hit = Math.max(0, hit - dt * 2.4); put('hi', Math.round(hit * 20) / 20, v => $('hit').style.opacity = v); put('vi', p.rageT > 0 ? 0.55 : p.hp < 25 && !p.dead ? 0.35 : 0, v => $('vig').style.opacity = v);
  if (game.boss) put('bo', Math.max(0, Math.round(game.boss.hp / game.boss.max * 200) / 2), v => $('boss').lastElementChild.firstElementChild.style.width = v + '%');
  const V = $('view'), W = V.clientWidth, H = V.clientHeight;
  for (let i = barks.length; i--;) { const b = barks[i], q = rd.project(b.m.x, b.m.y + (b.m.hp > 0 ? b.m.F.h : 0.4) + 0.12, b.m.z); if (game.time > b.until || (b.m.hp <= 0 && b.until - game.time > 1.7 && b.m.t > 0.4)) { b.el.remove(); barks.splice(i, 1); continue; } if (!q || q[0] < -0.1 || q[0] > 1.1) { b.el.style.opacity = 0; continue; } const w = b.el.offsetWidth, h = b.el.offsetHeight; b.el.style.opacity = 1; b.el.style.transform = `translate(${Math.round(Math.max(4, Math.min(W - w - 4, q[0] * W - w / 2)))}px,${Math.round(Math.max(64, Math.min(H * 0.6, q[1] * H - h - 8)))}px)`; }
}
const faceCache = {};
faces = k => faceCache[k] = faceCache[k] || toCanvas(santaFace(k === 'dead' ? { hurt: 4, dead: 1, squint: 1, mouth: 1 } : k === 'rage' ? { rage: 1, grin: 1, mouth: 1, hurt: 1 } : k.startsWith('ow') ? { hurt: +k[2], squint: 1, mouth: 1 } : k.startsWith('grin') ? { hurt: +k[4], grin: 1, mouth: 0.8 } : { hurt: +k[0], look: +k[1] - 1, yaw: (+k[1] - 1) * 0.35, mouth: 0.1, squint: +k[0] > 2 }));

// ---- screens ----
const SKILLS = [['Nice list', 'Easy. The elves only want to talk. With hammers.'], ['Naughty list', 'Normal. As the union intended.'], ['Krampus', 'Hard. More elves, angrier reindeer, no mercy.']];
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
function screen(name, data) {
  document.body.classList.toggle('playing', name !== 'title' && !(name === 'set' && back === 'title') && name !== 'skill' && name !== 'memo' && name !== 'end');
  scr.className = name === null ? '' : 'on ' + (name === 'title' ? 'title' : 'panel'); scr.scrollTop = 0; if (name === null) { scr.innerHTML = ''; return; }
  const B = (id, t, c = '') => `<button class="btn ${c}" data-a="${id}">${t}</button>`; let h = '';
  if (name === 'title') {
    state = 'title'; const top = save ? save.max : -1;
    h = `<div class="head"><h1>Saint-Doom</h1><p class="tag">He sees you when you're striking.</p></div><div class="menu">${save ? B('cont', 'Continue') + `<div class="chips" aria-label="Levels">${LEVELS.map((l, i) => `<button data-a="lv${i}" ${i > top ? 'disabled' : ''} aria-label="${l.name}">${i + 1}</button>`).join('')}</div>` : ''}<div class="row">${B('new', 'New shift', save ? 'alt' : '')}${B('set', 'Settings', 'low')}</div><p class="warnline">Adults only. Cartoon gore, heavy drinking, labour law violations.</p></div>`;
  } else if (name === 'skill') h = `<div class="card"><h2>How were the elves this year?</h2>${SKILLS.map((s, i) => `${B('sk' + i, s[0], i === 1 ? '' : i ? 'low' : 'alt')}<p>${s[1]}</p>`).join('')}${B('title', 'Back', 'low')}</div>`;
  else if (name === 'memo') { const L = LEVELS[data], m = L.memo; h = `<div class="card memo"><h2>${data + 1}. ${L.name}</h2><div class="paper"><small>From: ${esc(m.from)}<br>To: S. Claus<br>Re: ${esc(m.re)}</small>${m.body.map(p => `<p>${esc(p)}</p>`).join('')}<em>${esc(m.sign)}</em></div>${B('go', 'Lock and coal')}</div>`; }
  else if (name === 'pause') h = `<div class="card"><h2>Smoke break</h2><p>${LEVELS[game.n].name}. ${game.kills} of ${game.total} staff let go. ${game.secrets} of ${game.W.secrets} secret stashes found.</p>${B('resume', 'Back to work')}${B('set', 'Settings', 'alt')}${B('retry', 'Restart level', 'low')}${B('title', 'Quit to title', 'low')}</div>`;
  else if (name === 'set') { const r = (k, t, a, b, s) => `<label>${t}<input type="range" id="o-${k}" min="${a}" max="${b}" step="${s}" value="${opt[k]}"></label>`, c = (k, t) => `<label>${t}<input type="checkbox" id="o-${k}" ${opt[k] ? 'checked' : ''}></label>`; h = `<div class="card settings"><h2>Settings</h2>${r('sens', 'Turn speed', 0.3, 2.5, 0.05)}${r('sfx', 'Sound', 0, 1, 0.05)}${r('music', 'Metal carols', 0, 1, 0.05)}${c('moveLeft', 'Move with left thumb')}${c('assist', 'Aim assist')}${c('auto', 'Auto-fire')}${c('gore', 'Blood (off: confetti)')}${B('setok', 'Done')}</div>`; }
  else if (name === 'dead') { state = 'dead'; input.on(false); h = `<div class="card"><h2>Santa is dead</h2><p>${pick(DEATH)}</p>${B('retry', 'Get back up')}${B('title', 'Quit to title', 'low')}</div>`; }
  else if (name === 'review') { const s = data, k = s.kills / Math.max(1, s.total), g = GRADES.find(q => k >= q[0]), tm = x => `${x / 60 | 0}:${String(x % 60 | 0).padStart(2, '0')}`; h = `<div class="card"><h2>Performance review</h2><div class="grade">${g[1]}</div><p style="text-align:center">${g[2]}</p><div class="stats"><div>Staff let go<b>${s.kills} of ${s.total}</b></div><div>Secret stashes<b>${s.secrets} of ${s.all}</b></div><div>Time (target ${tm(s.par)})<b>${tm(s.time)}</b></div><div>Blood alcohol<b>${s.bac > 0.6 ? 'Flammable' : s.bac > 0.25 ? 'Festive' : 'Suspiciously low'}</b></div></div>${B('next', game.n === LEVELS.length - 1 ? 'Sign the contract' : 'Next department')}</div>`; }
  else if (name === 'end') h = `<div class="card"><h2>Silent night</h2><div class="paper">${ENDING.map(p => `<p>${p}</p>`).join('')}</div>${B('title', 'Pour another one')}</div>`;
  scr.innerHTML = h; if (name === 'title') { hero.className = 'hero'; scr.prepend(hero); }
}
let pending = 0, skill = save ? save.skill : 1;
function begin(n) { pending = n; start = (save && save.kits[n]) || freshKit(); state = 'memo'; screen('memo', n); audio.music(LEVELS[n].song); }
function play() { screen(null); clean(); state = 'play'; last = 0; input.on(true); }
function clean() { $('msgs').innerHTML = ''; barks.splice(0).forEach(b => b.el.remove()); hit = 0; if (!game.boss) $('boss').hidden = true; for (const k in shown) delete shown[k]; }
function launch(n) { game.boss = null; $('boss').hidden = true; game.queue = null; game.load(n, start, skill); play(); if ((n === 0 || !store.get('tip', 0)) && document.body.classList.contains('touch')) store.set('tip', 1), ui.msg('Tap a circle to shoot. Tap, then hold, to keep shooting.', 'warn'); audio.music(LEVELS[n].song); }
function full() { if (!document.body.classList.contains('touch')) return; try { const r = document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); r?.catch?.(() => {}); } catch {} try { navigator.wakeLock?.request('screen').catch(() => {}); } catch {} }
const actions = {
  new() { screen('skill'); }, cont() { skill = save.skill; begin(save.n); }, title() { backdrop(); screen('title'); audio.music('title'); }, go() { full(); audio.sfx('hoho'); launch(pending); }, resume() { play(); }, retry() { launch(game.n); }, set() { back = state; screen('set'); }, setok() { store.set('opt', opt); if (back === 'title') screen('title'); else screen('pause'); },
  next() { const n = game.n + 1; if (n >= LEVELS.length) { save = { ...save, n: LEVELS.length - 1 }; store.set('save', save); screen('end'); audio.music('title'); return; } const kits = { ...save.kits, [n]: game.kit() }; save = { n, max: Math.max(n, save.max), skill, kits }; store.set('save', save); begin(n); },
};
scr.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; audio.unlock(); audio.sfx('click'); const a = b.dataset.a;
  if (a.startsWith('sk')) { skill = +a[2]; save = { n: 0, max: save ? save.max : 0, skill, kits: { ...(save && save.kits), 0: freshKit() } }; store.set('save', save); begin(0); } else if (a.startsWith('lv')) { skill = save.skill; save.n = +a[2]; store.set('save', save); begin(+a[2]); } else actions[a]();
});
scr.addEventListener('input', e => { const k = e.target.id.slice(2); opt[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; audio.setVolume({ sfx: opt.sfx, music: opt.music }); if (k === 'sfx') audio.sfx('item'); });
function pause() { if (state !== 'play' || game.p.dead) return; state = 'pause'; input.on(false); screen('pause'); }
$('pause').onclick = pause; $('hAmmo').onclick = () => state === 'play' && game.cycle(1);
document.addEventListener('visibilitychange', () => { audio.pause(document.hidden); if (document.hidden) pause(); });
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && state === 'play' && !document.body.classList.contains('touch')) pause(); });

// ---- main loop ----
let last = 0, slowT = 0; const still = { x: 34.5, y: 0.62, z: 15.2, yaw: 1.2, zoom: 1 };
function backdrop() { game.on = false; game.queue = null; game.boss = null; $('boss').hidden = true; clean(); game.load(0, freshKit(), 1); game.on = false; }
function frame(now) {
  requestAnimationFrame(frame); const t = now / 1000, dt = Math.min(0.05, last ? t - last : 0.016), raw = last ? t - last : 0.016; last = t;
  const V = $('view'); rd.resize(V.clientWidth, V.clientHeight, res);
  if (state === 'play') { // drop resolution on slow phones
    slowT = slowT * 0.97 + raw * 0.03; if (slowT > 0.029 && res > 150) { res -= 25; slowT = 0.016; }
    const aim = opt.assist && game.target(0.05), inp = input.read(dt, aim && aim.F), n = dt > 0.026 ? 2 : 1; for (let i = 0; i < n && state === 'play'; i++) game.update(dt / n, i ? { ...inp, turn: 0 } : inp);
  }
  if (state === 'title' || (state !== 'play' && scr.classList.contains('title'))) { still.yaw = 0.6 + Math.sin(t * 0.09) * 0.7; game.draw(t, still); } else if (state === 'play' || state === 'dead') { game.draw(t); hud(dt, t); }
}
async function boot() {
  scr.className = 'on panel'; scr.innerHTML = '<div class="card"><h1 style="text-align:center">Saint-Doom</h1><p style="text-align:center">Sobering up Santa...</p><div class="load"><i></i></div></div>';
  const bar = scr.querySelector('i'), tick = () => new Promise(r => setTimeout(r)); await Promise.race([Promise.all([document.fonts.load('20px "Jersey 10"'), document.fonts.load('20px "New Rocker"')]), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  rd = new Renderer($('c')); const it = build(); let r, n = 0; while (!(r = it.next()).done) { bar.style.width = ++n / 18 * 90 + '%'; await tick(); } S = r.value; rd.atlas(S); hero = toCanvas(santaHero(120)); bar.style.width = '100%'; await tick();
  game = new Game(rd, S, ui, opt); input = makeInput(opt, { swap: d => game.cycle(d), rage: () => game.rage(), pause, pick: i => game.select(GUNS[i].id) }); audio.setVolume({ sfx: opt.sfx, music: opt.music });
  $('c').addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  backdrop(); screen('title'); audio.music('title'); addEventListener('pointerdown', () => audio.unlock(), { once: true }); requestAnimationFrame(frame);
  if (location.search.includes('test')) window.sd = { game, launch, still, get state() { return state; }, rd, frame };
  if (location.protocol === 'https:' && window.top === window) navigator.serviceWorker?.register('sw.js').catch(() => {});
}
boot().catch(e => { console.error(e); scr.className = 'on panel'; scr.innerHTML = '<div class="card"><h2>Santa would not start</h2><p></p></div>'; scr.querySelector('p').textContent = e.message; });
