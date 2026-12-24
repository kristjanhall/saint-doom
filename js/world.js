// Level grid: every cell has its own floor and ceiling height, textures and
// baked light. Also collision, line of sight and path finding.
import { T } from './textures.js';

export const STEP = 0.36;
const SIDES = { n: 0, e: 1, s: 2, w: 3 }, DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0];

export class World {
  constructor(w, h, amb = [0.2, 0.2, 0.27]) {
    this.w = w; this.h = h; const n = w * h; this.amb = amb;
    this.solid = new Uint8Array(n).fill(1); this.fl = new Float32Array(n); this.ce = new Float32Array(n).fill(1.5);
    this.ft = new Uint8Array(n); this.ct = new Uint8Array(n); this.wt = new Uint8Array(n); this.sky = new Uint8Array(n);
    this.hurt = new Uint8Array(n); this.exit = new Uint8Array(n); this.doorAt = new Int16Array(n).fill(-1); this.block = new Uint8Array(n);
    this.light = new Float32Array(n * 3); this.faces = new Map();
    this.doors = []; this.lights = []; this.mobs = []; this.items = []; this.props = []; this.trigs = []; this.start = [1.5, 1.5, 0]; this.secrets = 0;
  }
  // ---- level building ----
  each(x, y, w, h, fn) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) fn(j * this.w + i, i, j); return this; }
  room(x, y, w, h, o) { return this.each(x, y, w, h, c => { this.solid[c] = 0; this.fl[c] = o.f || 0; this.ce[c] = (o.f || 0) + (o.c || 1.5); this.ft[c] = T[o.ft]; this.ct[c] = T[o.ct || 'beams']; this.wt[c] = T[o.wt]; this.sky[c] = o.sky ? 1 : 0; this.hurt[c] = 0; }); }
  patch(x, y, w, h, o) { return this.each(x, y, w, h, c => { if (o.f !== undefined) this.fl[c] = o.f; if (o.c !== undefined) this.ce[c] = o.c; if (o.ft) this.ft[c] = T[o.ft]; if (o.ct) this.ct[c] = T[o.ct]; if (o.wt) this.wt[c] = T[o.wt]; if (o.hurt) this.hurt[c] = 1; }); }
  wall(x, y, w = 1, h = 1, tex) { return this.each(x, y, w, h, (c, i, j) => { this.solid[c] = 1; if (tex) for (const s in SIDES) this.faces.set(c * 4 + SIDES[s], { t: T[tex], all: true }); }); }
  face(x, y, side, tex) { this.faces.set((y * this.w + x) * 4 + SIDES[side], { t: T[tex] }); return this; }
  door(x, y, kind, o = {}) {
    const c = y * this.w + x, d = { x, y, c, kind, open: 0, t: 0, tex: T[o.tex || 'door' + kind], secret: !!o.secret, lock: { red: 'keyred', green: 'keygreen', gold: 'keygold' }[kind], found: false };
    this.solid[c] = 0; this.ce[c] = 1.35; this.fl[c] = o.f || 0; this.ft[c] = T[o.ft || 'grate']; this.ct[c] = T.beams; this.wt[c] = T[o.secret ? 'planks' : 'metal'];
    this.doorAt[c] = this.doors.length; this.doors.push(d); if (o.secret) this.secrets++; return this;
  }
  lamp(x, y, col, r = 6, i = 1) { this.lights.push({ x: x + 0.5, z: y + 0.5, col, r, i }); return this; }
  lamps(col, r, i, ...ps) { for (const p of ps) { this.lamp(p[0], p[1], col, r, i); const c = p[1] * this.w + p[0]; if (!this.sky[c] && !p[2]) this.ct[c] = T.lampceil; } return this; }
  mob(k, ...ps) { for (const p of ps) this.mobs.push({ k, x: p[0] + 0.5, z: p[1] + 0.5, skill: p[2] || 0 }); return this; }
  item(k, ...ps) { for (const p of ps) this.items.push({ k, x: p[0] + 0.5, z: p[1] + 0.5 }); return this; }
  prop(k, ...ps) { for (const p of ps) this.props.push({ k, x: p[0] + 0.5, z: p[1] + 0.5 }); return this; }
  trig(x, y, w, h, o) { this.trigs.push({ x, y, w, h, ...o }); return this; }
  // ---- queries ----
  cell(x, z) { const i = x | 0, j = z | 0; return x < 0 || z < 0 || i >= this.w || j >= this.h ? 0 : j * this.w + i; }
  shut(c) { const d = this.doorAt[c]; return d >= 0 && this.doors[d].open < 0.7; }
  floorAt(x, z) { return this.fl[this.cell(x, z)]; }
  // Moves a circle with wall sliding. Returns true if something was hit.
  move(o, dx, dz, r, fly = false) {
    let hit = false;
    const bad = (x, z) => {
      for (let j = Math.floor(z - r); j <= Math.floor(z + r); j++) for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) {
        const c = this.cell(i + 0.5, j + 0.5);
        const qx = Math.max(i, Math.min(x, i + 1)) - x, qz = Math.max(j, Math.min(z, j + 1)) - z;
        if (qx * qx + qz * qz >= r * r) continue;
        if (this.solid[c] || this.shut(c) || this.fl[c] - o.y > STEP || this.ce[c] - Math.max(o.y, this.fl[c]) < 0.8) return true;
        if (!fly && !o.isPlayer && this.hurt[c] && !this.hurt[this.cell(o.x, o.z)]) return true;
      }
      return false;
    };
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (r * 0.6)));
    for (let k = 0; k < n; k++) {
      if (!bad(o.x + dx / n, o.z)) o.x += dx / n; else hit = true;
      if (!bad(o.x, o.z + dz / n)) o.z += dz / n; else hit = true;
    }
    return hit;
  }
  // Distance along a ray to the first wall, step, ceiling or shut door.
  ray(x, y, z, dx, dy, dz, max) {
    let i = Math.floor(x), j = Math.floor(z); const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const ix = Math.abs(dx) < 1e-9 ? 1e9 : 1 / Math.abs(dx), iz = Math.abs(dz) < 1e-9 ? 1e9 : 1 / Math.abs(dz);
    let tx = (dx > 0 ? i + 1 - x : x - i) * ix, tz = (dz > 0 ? j + 1 - z : z - j) * iz, t = 0;
    for (let k = 0; k < 90; k++) {
      const c = this.cell(i + 0.5, j + 0.5), y0 = y + dy * t;
      if (this.solid[c] || this.shut(c) || y0 < this.fl[c] || (!this.sky[c] && y0 > this.ce[c])) return t;
      const n = Math.min(tx, tz, max), y1 = y + dy * n;
      if (y1 < this.fl[c]) return Math.max(t, (this.fl[c] - y) / dy);
      if (!this.sky[c] && y1 > this.ce[c]) return Math.max(t, (this.ce[c] - y) / dy);
      if (n >= max) return max;
      t = n; if (tx < tz) { tx += ix; i += sx; } else { tz += iz; j += sz; }
    }
    return t;
  }
  sees(ax, ay, az, bx, by, bz) { const d = Math.hypot(bx - ax, by - ay, bz - az) || 1e-6; return this.ray(ax, ay, az, (bx - ax) / d, (by - ay) / d, (bz - az) / d, d) >= d - 0.02; }
  // Steps to (x,z) from everywhere. mode: 'walk' passes unlocked doors, 'sound' stops at shut ones.
  field(x, z, mode, max = 999, keys) {
    const D = new Int16Array(this.w * this.h).fill(-1), q = [this.cell(x, z)]; D[q[0]] = 0;
    for (let k = 0; k < q.length; k++) {
      const c = q[k]; if (D[c] >= max) continue;
      for (const n of [c - this.w, c + 1, c + this.w, c - 1]) {
        if (D[n] >= 0 || this.solid[n]) continue;
        const d = this.doorAt[n] >= 0 ? this.doors[this.doorAt[n]] : null;
        if (d && d.open < 0.7) { if (mode === 'sound') continue; if (keys ? d.lock && !keys.has(d.lock) : d.lock || d.secret) continue; }
        if (mode !== 'sound' && ((keys ? this.fl[n] - this.fl[c] : this.fl[c] - this.fl[n]) > STEP || this.block[n] || (!keys && this.hurt[n]))) continue;
        D[n] = D[c] + 1; q.push(n);
      }
    }
    return D;
  }
  // ---- lighting and geometry ----
  bake() {
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) {
      const c = j * this.w + i; if (this.solid[c]) continue;
      const out = this.sky[c] ? [this.amb[0] + 0.02, this.amb[1] + 0.05, this.amb[2] + 0.14] : this.amb.slice();
      if (this.hurt[c]) { out[0] += 0.08; out[1] += 0.28; out[2] += 0.05; }
      for (const l of this.lights) {
        const d = Math.hypot(l.x - i - 0.5, l.z - j - 0.5); if (d > l.r) continue;
        const y = Math.max(this.fl[c], this.floorAt(l.x, l.z)) + 1.05;
        if (d > 0.6 && !this.sees(l.x, y, l.z, i + 0.5, y, j + 0.5)) continue;
        const a = (1 - d / l.r) ** 1.5 * l.i; for (let k = 0; k < 3; k++) out[k] += l.col[k] * a;
      }
      this.light.set(out, c * 3);
    }
  }
  lightAt(x, z) {
    const fx = x - 0.5, fz = z - 0.5, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, o = [0, 0, 0]; let W = 0;
    for (const [a, b, w] of [[i, j, (1 - u) * (1 - v)], [i + 1, j, u * (1 - v)], [i, j + 1, (1 - u) * v], [i + 1, j + 1, u * v]]) { const c = this.cell(a + 0.5, b + 0.5); if (this.solid[c]) continue; W += w; for (let k = 0; k < 3; k++) o[k] += this.light[c * 3 + k] * w; }
    return W > 0.001 ? o.map(v => v / W) : this.amb;
  }
  corner(i, j, c) { // smooth light at a grid corner
    const o = [0, 0, 0]; let n = 0;
    for (const [a, b] of [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]]) { if (a < 0 || b < 0 || a >= this.w || b >= this.h) continue; const q = b * this.w + a; if (this.solid[q] || (this.doorAt[q] >= 0 && q !== c)) continue; n++; for (let k = 0; k < 3; k++) o[k] += this.light[q * 3 + k]; }
    return n ? o.map(v => v / n) : this.amb;
  }
  mesh() {
    const V = [];
    const quad = (p, uv, layer, l, sh) => { for (const k of [0, 1, 2, 0, 2, 3]) V.push(p[k][0], p[k][1], p[k][2], uv[k][0], uv[k][1], layer, l[k][0] * sh, l[k][1] * sh, l[k][2] * sh); };
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) {
      const c = j * this.w + i; if (this.solid[c]) continue;
      const L = [this.corner(i, j, c), this.corner(i + 1, j, c), this.corner(i + 1, j + 1, c), this.corner(i, j + 1, c)], f = this.fl[c], h = this.ce[c];
      const uv = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
      quad([[i, f, j], [i + 1, f, j], [i + 1, f, j + 1], [i, f, j + 1]], uv, this.ft[c], L, 1);
      if (!this.sky[c]) quad([[i, h, j], [i + 1, h, j], [i + 1, h, j + 1], [i, h, j + 1]], uv, this.ct[c], L, 0.8);
      for (let s = 0; s < 4; s++) {
        const ni = i + DX[s], nj = j + DZ[s], n = nj * this.w + ni, sol = this.solid[n];
        const A = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]][s], B = [[i + 1, j], [i + 1, j + 1], [i, j + 1], [i, j]][s];
        const la = this.corner(A[0], A[1], c), lb = this.corner(B[0], B[1], c), sh = s & 1 ? 0.82 : 1;
        const strip = (y0, y1, tex, base) => {
          for (let y = y0; y < y1 - 0.001;) {
            const e = Math.min(y1, Math.floor(y - base + 1.0001) + base), v0 = 1 - (y - base - Math.floor(y - base + 0.0001)), v1 = v0 - (e - y), k = tex(y - base);
            const ao0 = y - f < 0.01 && sol ? 0.72 : 1, up = Math.max(0.6, 1 - (e - f) * 0.07);
            quad([[A[0], y, A[1]], [B[0], y, B[1]], [B[0], e, B[1]], [A[0], e, A[1]]], [[0, v0], [1, v0], [1, v1], [0, v1]], k, [la.map(q => q * ao0), lb.map(q => q * ao0), lb.map(q => q * up), la.map(q => q * up)], sh); y = e;
          }
        };
        if (sol) { const F = this.faces.get(n * 4 + ((s + 2) & 3)); strip(f, h, y => F && (F.all || y < 0.99) ? F.t : this.wt[c], f); } else {
          if (this.fl[n] > f) strip(f, this.fl[n], () => this.hurt[c] ? T.metal : T.side, f);
          if (!(this.sky[c] && this.sky[n]) && this.ce[n] < h) strip(this.ce[n], h, () => this.wt[c], f);
        }
      }
    }
    return new Float32Array(V);
  }
  // Moving door slabs, rebuilt every frame.
  doorMesh(out) {
    for (const d of this.doors) {
      if (d.open >= 0.99) continue;
      const { x: i, y: j } = d, y0 = this.fl[d.c] + d.open * 1.32, y1 = this.ce[d.c] + 0.01, l = this.light.subarray(d.c * 3, d.c * 3 + 3);
      const L = [0, 1, 2].map(k => { let m = l[k]; for (const n of [d.c - 1, d.c + 1, d.c - this.w, d.c + this.w]) if (!this.solid[n]) m = Math.max(m, this.light[n * 3 + k] * 0.9); return m; });
      const ns = !this.solid[d.c - this.w] || !this.solid[d.c + this.w], in0 = d.secret ? 0.001 : 0.32, H = y1 - y0;
      for (const s of [0, 1]) {
        const o = s ? 1 - in0 : in0, p = ns ? [[i, y0, j + o], [i + 1, y0, j + o], [i + 1, y1, j + o], [i, y1, j + o]] : [[i + o, y0, j], [i + o, y0, j + 1], [i + o, y1, j + 1], [i + o, y1, j]];
        const v0 = 1, v1 = d.secret ? 1 - H : 1 - H / 1.36, q = [[0, v0], [1, v0], [1, v1], [0, v1]];
        for (const k of [0, 1, 2, 0, 2, 3]) out.push(...p[k], ...q[k], d.tex, ...L);
      }
      const a = ns ? [[i, y0, j + in0], [i + 1, y0, j + in0], [i + 1, y0, j + 1 - in0], [i, y0, j + 1 - in0]] : [[i + in0, y0, j], [i + 1 - in0, y0, j], [i + 1 - in0, y0, j + 1], [i + in0, y0, j + 1]];
      for (const k of [0, 1, 2, 0, 2, 3]) out.push(...a[k], 0, 0, T.metal, ...L.map(v => v * 0.5));
    }
  }
}
