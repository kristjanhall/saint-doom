// Two-thumb touch, plus keyboard and mouse. One state object read every frame.
export function makeInput(opt, act) {
  const $ = i => document.getElementById(i), app = $('app'), stick = $('stick'), knob = stick.firstElementChild, keys = new Set();
  const st = { mx: 0, my: 0, turn: 0, fire: false, rage: false }; let live = false, sid = null, ox = 0, oy = 0, sx = 0, sy = 0, wheel = 0, mouseFire = false;
  const looks = new Map(), fires = new Set();
  const touchMode = on => document.body.classList.toggle('touch', on);
  touchMode(matchMedia('(pointer:coarse)').matches);
  const setKnob = (x, y) => { knob.style.transform = `translate(${x}px,${y}px)`; };
  const home = () => { sid = null; sx = sy = 0; setKnob(0, 0); stick.style.cssText = ''; };
  const portrait = () => innerHeight > innerWidth;
  app.addEventListener('pointerdown', e => {
    if (!live || e.target.closest('#pause,#hAmmo')) return;
    if (e.pointerType === 'mouse') { if (document.pointerLockElement !== $('c')) { try { $('c').requestPointerLock()?.catch?.(() => {}); } catch {} } if (e.button === 0) mouseFire = true; return; }
    touchMode(true); e.preventDefault(); const b = e.target.closest('#deck button');
    if (b) { if (b.id === 'bSwap') return act.swap(1); if (b.id === 'bRage') return act.rage(); fires.add(e.pointerId); b.classList.add('on'); looks.set(e.pointerId, e.clientX); return; }
    const deck = $('deck').getBoundingClientRect();
    if (sid === null && e.clientX < innerWidth * 0.46 && (!portrait() || e.clientY > deck.top)) {
      sid = e.pointerId; const r = 62; ox = Math.max(deck.left + r, e.clientX); oy = Math.min(deck.bottom - r * 0.6, Math.max(deck.top + r * 0.6, e.clientY));
      stick.style.cssText = `left:${ox - deck.left - stick.offsetWidth / 2}px;top:${oy - deck.top - stick.offsetHeight / 2}px;bottom:auto;margin:0`; ox = e.clientX; oy = e.clientY;
    } else looks.set(e.pointerId, e.clientX);
  });
  addEventListener('pointermove', e => {
    if (!live) return; if (e.pointerType === 'mouse') { st.turn += (e.movementX || 0) * 0.0024 * opt.sens; return; }
    if (e.pointerId === sid) { let x = e.clientX - ox, y = e.clientY - oy; const l = Math.hypot(x, y), m = 50; if (l > m) { ox += x * (1 - m / l) * 0.35; oy += y * (1 - m / l) * 0.35; x *= m / l; y *= m / l; } setKnob(x, y); const k = Math.min(1, l / m), d = k < 0.16 ? 0 : (k - 0.16) / 0.84; sx = l ? x / Math.hypot(x, y) * d : 0; sy = l ? -y / Math.hypot(x, y) * d : 0; }
    else if (looks.has(e.pointerId)) { const d = e.clientX - looks.get(e.pointerId); looks.set(e.pointerId, e.clientX); st.turn += d * 0.0068 * opt.sens * (1 + Math.min(1, Math.abs(d) / 26) * 0.7); }
  });
  const up = e => { if (e.pointerType === 'mouse') mouseFire = false; if (e.pointerId === sid) home(); looks.delete(e.pointerId); if (fires.delete(e.pointerId) && !fires.size) $('bFire').classList.remove('on'); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (!live) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); if (e.repeat) return; keys.add(e.code);
    if (e.code === 'KeyQ') act.swap(-1); if (e.code === 'KeyE') act.swap(1); if (e.code === 'KeyR') act.rage(); if (e.code === 'Escape' || e.code === 'KeyP') act.pause(); if (/^Digit[1-6]$/.test(e.code)) act.pick(+e.code[5] - 1);
  });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); mouseFire = false; });
  addEventListener('wheel', e => { if (!live) return; const n = performance.now(); if (n - wheel > 140) { wheel = n; act.swap(e.deltaY > 0 ? 1 : -1); } }, { passive: true });
  return {
    on(v) { live = v; if (!v) { keys.clear(); looks.clear(); fires.clear(); mouseFire = false; $('bFire').classList.remove('on'); home(); if (document.pointerLockElement) document.exitPointerLock(); } },
    read(dt) { const k = (...a) => a.some(c => keys.has(c)) ? 1 : 0; st.mx = sx + k('KeyD') - k('KeyA'); st.my = sy + k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown'); st.turn += (k('ArrowRight') - k('ArrowLeft')) * dt * 2.7; st.fire = mouseFire || fires.size > 0 || !!k('Space', 'ControlLeft', 'ControlRight'); const o = { ...st }; st.turn = 0; return o; },
  };
}
