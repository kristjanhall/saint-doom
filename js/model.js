// Tiny software modeller. Characters are built from solid primitives and
// rasterised once at load time into pixel-art sprites, the way Doom
// photographed clay models. No image files are needed.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

export function hex(c) {
  if (Array.isArray(c)) return c;
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// 3x4 affine matrices, row major
const mul = (a, b) => {
  const r = new Array(12);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
    r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0);
  }
  return r;
};
const rot = (axis, a) => {
  const c = Math.cos(a), s = Math.sin(a);
  if (axis === 'x') return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0];
  if (axis === 'y') return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0];
  return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0];
};

export class Model {
  constructor() { this.m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; this.stack = []; this.prims = []; }
  push() { this.stack.push(this.m); return this; }
  pop() { this.m = this.stack.pop(); return this; }
  at(x, y, z) { this.m = mul(this.m, [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]); return this; }
  rx(a) { this.m = mul(this.m, rot('x', a)); return this; }
  ry(a) { this.m = mul(this.m, rot('y', a)); return this; }
  rz(a) { this.m = mul(this.m, rot('z', a)); return this; }
  sc(x, y = x, z = x) { this.m = mul(this.m, [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]); return this; }
  add(kind, x, y, z, a, b, c, col, o) {
    o = o || {};
    let m = mul(this.m, [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]);
    if (o.ry) m = mul(m, rot('y', o.ry));
    if (o.rx) m = mul(m, rot('x', o.rx));
    if (o.rz) m = mul(m, rot('z', o.rz));
    m = mul(m, [a, 0, 0, 0, 0, b, 0, 0, 0, 0, c, 0]);
    this.prims.push({ kind, m, col: hex(col), col2: o.c2 ? hex(o.c2) : null, f: o.f || 3, tw: o.tw || 0, glow: !!o.glow, spec: o.spec || 0, u: o.u });
    return this;
  }
  ell(x, y, z, a, b, c, col, o) { return this.add('s', x, y, z, a, b, c, col, o); }
  ball(x, y, z, r, col, o) { return this.add('s', x, y, z, r, r, r, col, o); }
  box(x, y, z, a, b, c, col, o) { return this.add('b', x, y, z, a, b, c, col, o); }
  cyl(x, y, z, r, h, col, o) { return this.add('c', x, y, z, r, h, (o && o.r2) || r, col, o); }
  cone(x, y, z, r, h, col, o) { return this.add('k', x, y, z, r, h, (o && o.r2) || r, col, o); }
  // Tapered limb. Optional stripes along its length.
  tube(x1, y1, z1, x2, y2, z2, r1, r2, col, o) {
    o = o || {};
    const d = Math.hypot(x2 - x1, y2 - y1, z2 - z1);
    const n = Math.max(1, Math.ceil(d / (Math.min(r1, r2) * 0.22)));
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r1 + (r2 - r1) * t;
      const c = o.c2 && (Math.floor(t * (o.f || 6)) & 1) ? o.c2 : col;
      this.add('s', x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, z1 + (z2 - z1) * t, r, r, r, c, { glow: o.glow, spec: o.spec });
    }
    return this;
  }
}

const light = (() => { const v = [-0.5, 0.72, 0.62], l = Math.hypot(...v); return v.map(a => a / l); })();

// Renders a model to a trimmed RGBA sprite. Alpha 255 = lit by the world,
// alpha 200 = glows in the dark, 0 = empty.
export function render(model, opt) {
  const { w, h, scale, cx = w / 2, cy = h - 6, yaw = 0, pitch = 0.28, levels = 7, outline = true } = opt;
  const depth = new Float32Array(w * h).fill(1e9);
  const rgb = new Float32Array(w * h * 3), al = new Uint8Array(w * h);
  const cam = mul(rot('x', pitch), rot('y', yaw));
  for (const p of model.prims) {
    const m = mul(cam, p.m);
    const [a, b, c, tx, d, e, f, ty, g, hh, i, tz] = m;
    const A = e * i - f * hh, B = c * hh - b * i, C = b * f - c * e;
    const D = f * g - d * i, E = a * i - c * g, F = c * d - a * f;
    const G = d * hh - e * g, H = b * g - a * hh, I = a * e - b * d;
    const det = a * A + b * D + c * G;
    if (Math.abs(det) < 1e-12) continue;
    const q = 1 / det, inv = [A * q, B * q, C * q, D * q, E * q, F * q, G * q, H * q, I * q];
    const sph = p.kind === 's';
    const ex = sph ? Math.hypot(a, b, c) : Math.abs(a) + Math.abs(b) + Math.abs(c);
    const ey = sph ? Math.hypot(d, e, f) : Math.abs(d) + Math.abs(e) + Math.abs(f);
    const x0 = Math.max(0, Math.floor((tx - ex) * scale + cx)), x1 = Math.min(w - 1, Math.ceil((tx + ex) * scale + cx));
    const y0 = Math.max(0, Math.floor(cy - (ty + ey) * scale)), y1 = Math.min(h - 1, Math.ceil(cy - (ty - ey) * scale));
    const dx = -inv[2], dy = -inv[5], dz = -inv[8];
    for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
      const wx = (px + 0.5 - cx) / scale - tx, wy = (cy - py - 0.5) / scale - ty;
      const ox = inv[0] * wx + inv[1] * wy - inv[2] * tz, oy = inv[3] * wx + inv[4] * wy - inv[5] * tz, oz = inv[6] * wx + inv[7] * wy - inv[8] * tz;
      let s = 1e9, nx = 0, ny = 0, nz = 0;
      if (sph) {
        const qa = dx * dx + dy * dy + dz * dz, qb = ox * dx + oy * dy + oz * dz, qc = ox * ox + oy * oy + oz * oz - 1;
        const k = qb * qb - qa * qc;
        if (k < 0) continue;
        s = (-qb - Math.sqrt(k)) / qa;
        nx = ox + s * dx; ny = oy + s * dy; nz = oz + s * dz;
      } else if (p.kind === 'b') {
        let lo = -1e9, hi = 1e9, ax = 0, sg = 1, ok = true;
        const O = [ox, oy, oz], DD = [dx, dy, dz];
        for (let t = 0; t < 3; t++) {
          if (Math.abs(DD[t]) < 1e-9) { if (Math.abs(O[t]) > 1) { ok = false; break; } continue; }
          let u = (-1 - O[t]) / DD[t], v = (1 - O[t]) / DD[t], g2 = -1;
          if (u > v) { const z = u; u = v; v = z; g2 = 1; }
          if (u > lo) { lo = u; ax = t; sg = g2; }
          if (v < hi) hi = v;
        }
        if (!ok || lo > hi) continue;
        s = lo; if (ax === 0) nx = sg; else if (ax === 1) ny = sg; else nz = sg;
      } else {
        // cylinder, or cone with its tip at +y
        const cone = p.kind === 'k';
        const k0 = cone ? (1 - oy) / 2 : 1, k1 = cone ? -dy / 2 : 0;
        const qa = dx * dx + dz * dz - k1 * k1, qb = ox * dx + oz * dz - k0 * k1, qc = ox * ox + oz * oz - k0 * k0;
        const k = qb * qb - qa * qc;
        if (k >= 0 && Math.abs(qa) > 1e-9) {
          const r = Math.sqrt(k);
          for (const t of [(-qb - r) / qa, (-qb + r) / qa]) {
            const yy = oy + t * dy;
            if (yy >= -1 && yy <= 1 && t < s) { s = t; nx = ox + t * dx; nz = oz + t * dz; ny = cone ? (1 - yy) / 4 : 0; }
          }
        }
        if (Math.abs(dy) > 1e-9) for (const cap of cone ? [-1] : [-1, 1]) {
          const t = (cap - oy) / dy, X = ox + t * dx, Z = oz + t * dz;
          if (t < s && X * X + Z * Z <= 1) { s = t; nx = 0; nz = 0; ny = cap; }
        }
        if (s > 1e8) continue;
      }
      const id = py * w + px;
      if (s >= depth[id]) continue;
      depth[id] = s;
      let col = p.col;
      if (p.col2) {
        const X = ox + s * dx, Y = oy + s * dy, Z = oz + s * dz;
        if (Math.floor((Y + p.tw * Math.atan2(Z, X) / Math.PI) * p.f + 100) & 1) col = p.col2;
      }
      const j = id * 3;
      if (p.glow) { al[id] = 200; rgb[j] = col[0]; rgb[j + 1] = col[1]; rgb[j + 2] = col[2]; continue; }
      let X = inv[0] * nx + inv[3] * ny + inv[6] * nz, Y = inv[1] * nx + inv[4] * ny + inv[7] * nz, Z = inv[2] * nx + inv[5] * ny + inv[8] * nz;
      const l = Math.hypot(X, Y, Z) || 1; X /= l; Y /= l; Z /= l;
      let v = Math.max(0, X * light[0] + Y * light[1] + Z * light[2]) * 0.85 + 0.27 + Math.max(0, Y) * 0.06;
      if (p.spec) v += p.spec * Math.pow(Math.max(0, X * -0.3 + Y * 0.45 + Z * 0.84), 14);
      v = Math.round((v + BAYER[(py & 3) * 4 + (px & 3)] / levels * 0.8) * levels) / levels;
      const sh = Math.max(0, 0.62 - v) * 0.5, hi = Math.max(0, v - 0.95);
      rgb[j] = col[0] * v * (1 - sh * 0.35) + hi * 90;
      rgb[j + 1] = col[1] * v * (1 - sh * 0.7) + hi * 80;
      rgb[j + 2] = col[2] * v * (1 + sh * 0.2) + sh * 16 + hi * 60;
      al[id] = 255;
    }
  }
  // crease lines where depth jumps, dark rim at the silhouette
  let minx = w, miny = h, maxx = -1, maxy = -1;
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const id = y * w + x;
    if (!al[id]) continue;
    if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y;
    let k = 1;
    if (outline && al[id] === 255) {
      const s = depth[id];
      const near = (dx, dy) => { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) return 1e9; return depth[Y * w + X]; };
      const l = near(-1, 0), r = near(1, 0), u = near(0, -1), d = near(0, 1);
      if (l > 1e8 || r > 1e8 || u > 1e8 || d > 1e8) k = 0.42;
      else if (s - Math.min(l, r, u, d) > (opt.crease || 0.055)) k = 0.55;
    }
    const j = id * 3, o = id * 4;
    out[o] = rgb[j] * k; out[o + 1] = rgb[j + 1] * k; out[o + 2] = rgb[j + 2] * k; out[o + 3] = al[id];
  }
  if (maxx < 0) { minx = miny = 0; maxx = maxy = 0; }
  const W = maxx - minx + 1, H = maxy - miny + 1, data = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) data.set(out.subarray(((y + miny) * w + minx) * 4, ((y + miny) * w + minx + W) * 4), y * W * 4);
  return { w: W, h: H, data, ax: cx - minx, ay: cy - miny, scale };
}

// Sprite as an ordinary canvas, for the HUD face and the title art.
export function toCanvas(s) {
  const c = document.createElement('canvas'); c.width = s.w; c.height = s.h;
  const im = new ImageData(s.w, s.h);
  for (let i = 0; i < s.data.length; i += 4) { im.data[i] = s.data[i]; im.data[i + 1] = s.data[i + 1]; im.data[i + 2] = s.data[i + 2]; im.data[i + 3] = s.data[i + 3] ? 255 : 0; }
  c.getContext('2d').putImageData(im, 0, 0);
  return c;
}
