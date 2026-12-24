// Two thumb circles: left turns, right moves (opt.moveLeft flips them). A quick tap on either one shoots,
// and tap-then-hold keeps shooting while that thumb steers. Also keyboard and mouse.
const TAP = 210, AGAIN = 320, REACH = 50, BURST = 230;

export function makeInput(opt, act) {
  const $ = i => document.getElementById(i), app = $('app'), keys = new Set();
  let live = false, turn = 0, wheel = 0, mouseFire = false, shootUntil = 0;
  const looks = new Map(); // fingers dragging on the picture itself (upright only)
  const touchMode = on => document.body.classList.toggle('touch', on);
  touchMode(matchMedia('(pointer:coarse)').matches);
  const portrait = () => innerHeight > innerWidth;

  const makeStick = (el, dead) => {
    const knob = el.firstElementChild, s = { id: null, x: 0, y: 0, fire: false }; let ox = 0, oy = 0, x0 = 0, y0 = 0, t0 = 0, lastTap = -1e9, moved = false;
    s.down = (e, deck) => {
      s.id = e.pointerId; t0 = performance.now(); moved = false; x0 = ox = e.clientX; y0 = oy = e.clientY; s.fire = t0 - lastTap < AGAIN; el.classList.toggle('on', s.fire);
      const r = el.offsetWidth / 2, cx = Math.max(deck.left + r, Math.min(deck.right - r, ox)), cy = Math.max(deck.top + r * 0.8, Math.min(deck.bottom - r * 0.8, oy));
      el.style.cssText = `left:${cx - deck.left - r}px;top:${cy - deck.top - r}px;right:auto;bottom:auto;margin:0`;
    };
    s.move = e => {
      let x = e.clientX - ox, y = e.clientY - oy; const l = Math.hypot(x, y); if (Math.hypot(e.clientX - x0, e.clientY - y0) > 14) moved = true;
      if (l > REACH) { const k = 1 - REACH / l; ox += x * k * 0.35; oy += y * k * 0.35; x *= REACH / l; y *= REACH / l; }
      knob.style.transform = `translate(${x}px,${y}px)`; const k = Math.min(1, l / REACH), d = k < dead ? 0 : (k - dead) / (1 - dead), h = Math.hypot(x, y) || 1; s.x = x / h * d; s.y = -y / h * d;
    };
    s.reset = () => { s.id = null; s.x = s.y = 0; s.fire = false; el.classList.remove('on'); el.style.cssText = ''; knob.style.transform = ''; };
    s.up = cancelled => { const n = performance.now(); if (!cancelled && !moved && n - t0 < TAP) { lastTap = n; shootUntil = n + BURST; } s.reset(); };
    return s;
  };
  const left = makeStick($('stick'), 0.13), right = makeStick($('stickR'), 0.13);

  app.addEventListener('pointerdown', e => {
    if (!live || e.target.closest('#pause,#hAmmo')) return;
    if (e.pointerType === 'mouse') { if (document.pointerLockElement !== $('c')) { try { $('c').requestPointerLock()?.catch?.(() => {}); } catch {} } if (e.button === 0) mouseFire = true; return; }
    touchMode(true); e.preventDefault(); const b = e.target.closest('#deck button');
    if (b) return b.id === 'bSwap' ? act.swap(1) : act.rage();
    const deck = $('deck').getBoundingClientRect();
    if (portrait() && e.clientY < deck.top) { looks.set(e.pointerId, e.clientX); return; }
    const s = e.clientX < innerWidth / 2 ? left : right; if (s.id === null) s.down(e, deck);
  });
  addEventListener('pointermove', e => {
    if (!live) return; if (e.pointerType === 'mouse') { turn += (e.movementX || 0) * 0.0024 * opt.sens; return; }
    for (const s of [left, right]) if (e.pointerId === s.id) return s.move(e);
    if (looks.has(e.pointerId)) { const d = e.clientX - looks.get(e.pointerId); looks.set(e.pointerId, e.clientX); turn += d * 0.0068 * opt.sens * (1 + Math.min(1, Math.abs(d) / 26) * 0.7); }
  });
  const up = e => { if (e.pointerType === 'mouse') mouseFire = false; for (const s of [left, right]) if (e.pointerId === s.id) s.up(e.type === 'pointercancel'); looks.delete(e.pointerId); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (!live) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); if (e.repeat) return; keys.add(e.code);
    if (e.code === 'KeyQ') act.swap(-1); if (e.code === 'KeyE') act.swap(1); if (e.code === 'KeyR') act.rage(); if (e.code === 'Escape' || e.code === 'KeyP') act.pause(); if (/^Digit[1-6]$/.test(e.code)) act.pick(+e.code[5] - 1);
  });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); mouseFire = false; });
  addEventListener('wheel', e => { if (!live) return; const n = performance.now(); if (n - wheel > 140) { wheel = n; act.swap(e.deltaY > 0 ? 1 : -1); } }, { passive: true });
  return {
    on(v) { live = v; $('stick').firstElementChild.textContent = opt.moveLeft ? 'Move' : 'Turn'; $('stickR').firstElementChild.textContent = opt.moveLeft ? 'Turn' : 'Move'; if (!v) { keys.clear(); looks.clear(); mouseFire = false; shootUntil = 0; turn = 0; left.reset(); right.reset(); if (document.pointerLockElement) document.exitPointerLock(); } },
    // onTarget: an enemy is in the sights, so the circle turns slower for finer aim.
    read(dt, onTarget) {
      const k = (...a) => a.some(c => keys.has(c)) ? 1 : 0, mv = opt.moveLeft ? left : right, tn = opt.moveLeft ? right : left, r = Math.sign(tn.x) * Math.abs(tn.x) ** 1.8 * 3.6 * opt.sens * (onTarget ? 0.5 : 1);
      const o = { mx: mv.x + k('KeyD') - k('KeyA'), my: mv.y + k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown'), turn: turn + (r + (k('ArrowRight') - k('ArrowLeft')) * 2.7) * dt, fire: mouseFire || left.fire || right.fire || performance.now() < shootUntil || !!k('Space', 'ControlLeft', 'ControlRight'), rage: false };
      turn = 0; return o;
    },
  };
}
