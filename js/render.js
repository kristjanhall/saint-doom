// WebGL2 renderer: textured level mesh, lit billboards, sky, weapon overlay.
import { N as TS, TEX, T, makeTextures } from './textures.js';

const LIGHTS = 8, STRIDE = 9;
const COMMON = `precision highp float; precision highp sampler2DArray;
uniform vec4 uL[${LIGHTS}]; uniform vec3 uC[${LIGHTS}]; uniform int uN; uniform vec3 uEye; uniform vec3 uFog; uniform float uT;
vec3 shade(vec3 c, float a, vec3 l, vec3 p){
  for(int i=0;i<uN;i++){ float d=distance(p,uL[i].xyz)/uL[i].w; if(d<1.) l+=uC[i]*(1.-d)*(1.-d); }
  float d=distance(p,uEye); vec2 q=mod(floor(gl_FragCoord.xy),2.); float b=(q.x*2.+q.y*3.-4.*q.x*q.y)*.25-.375;
  l*=1.42/(1.+d*.05); l=floor(l*18.+b+.5)/18.;
  vec3 r = a>.9 ? c*min(l,vec3(1.7)) : c*(1.05+.15*l);
  return mix(r,uFog,clamp((d-9.)/26.,0.,a>.9?.8:.45)); }`;
const VS = (layered) => `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in ${layered ? 'vec3' : 'vec2'} aU; layout(location=2) in vec3 aC;${layered ? '' : 'layout(location=3) in float aF; out float vF;'}
uniform mat4 uM; out ${layered ? 'vec3' : 'vec2'} vU; out vec3 vC; out vec3 vP;
void main(){ gl_Position=uM*vec4(aP,1.); vU=aU; vC=aC; vP=aP; ${layered ? '' : 'vF=aF;'} }`;
const WORLD_FS = `#version 300 es
${COMMON}
uniform sampler2DArray uTex; in vec3 vU; in vec3 vC; in vec3 vP; out vec4 o;
void main(){ vec2 u=vU.xy; float y=floor(vU.z+.5); if(y==${T.toxic}.) u+=vec2(sin(uT*.7+vP.z*2.)*.12, uT*.08);
  vec4 t=texture(uTex,vec3(u,y)); o=vec4(shade(t.rgb, t.a>.75?1.:.5, vC, vP),1.); }`;
const SPRITE_FS = `#version 300 es
${COMMON}
uniform sampler2D uTex; in vec2 vU; in vec3 vC; in vec3 vP; in float vF; out vec4 o;
void main(){ vec4 t=texture(uTex,vU); if(t.a<.3) discard;
  if(vF<-.5){ o=vec4(t.rgb*vC,1.); return; }
  bool g=t.a<.9; vec3 c = g&&vF<1.5 ? shade(t.rgb,.5,vec3(.3),vP) : shade(t.rgb,1.,vC,vP); if(vF>1.5) c=t.rgb*vC;
  o=vec4(vF<1.5?mix(c,vec3(1.,.9,.85),vF):c,1.); }`;
const SKY_VS = `#version 300 es
layout(location=0) in vec2 aP; out vec2 v; void main(){ v=aP; gl_Position=vec4(aP,1.,1.); }`;
const SKY_FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec4 uV; uniform float uT, uRed;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ float a=uV.x+atan(v.x*uV.y), y=v.y*uV.z+uV.w;
  vec3 c=mix(vec3(.10,.08,.20),vec3(.015,.02,.07),clamp(y*1.6,0.,1.));
  float w=sin(a*3.+uT*.12)*.07+sin(a*7.-uT*.2)*.03, b=y-.42-w; float au=smoothstep(0.,.03,b)*exp(-b*7.)*(.6+.4*sin(a*42.+sin(uT*.3+a*5.)*4.));
  c+=mix(vec3(.1,.75,.35),vec3(.75,.1,.3),uRed)*au*.75;
  vec2 g=floor(vec2(a*90.,y*110.)); float s=h(g); if(s>.988) c+=vec3(.7,.75,.9)*(.4+.6*fract(s*733.+uT*.25));
  float m=distance(vec2(mod(a-.9+3.1416,6.2832)-3.1416,y),vec2(0.,.62)); if(m<.09) c=mix(vec3(.95,.92,.8),vec3(1.,.45,.3),uRed)*(h(floor(vec2(a*34.,y*34.)))>.8?.82:1.); else c+=vec3(.25,.24,.3)*exp(-(m-.09)*9.);
  float r=.12+.07*sin(a*3.+1.)+.045*sin(a*8.)+.02*sin(a*21.); if(y<r) c=mix(vec3(.10,.13,.24),vec3(.30,.36,.52),smoothstep(.09,.0,r-y)*step(.0,sin(a*21.+y*30.)+.4));
  float t=.03+.05*abs(fract(a*12.)-.5)*2.*(.6+.4*h(vec2(floor(a*12.),1.))); if(y<t) c=vec3(.03,.045,.08);
  o=vec4(floor(c*26.+(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)-.5)*.6+.5)/26.,1.); }`;

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('This phone or browser has no WebGL 2, which the game needs.');
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k); } return { p, u }; };
    this.pW = prog(VS(true), WORLD_FS); this.pS = prog(VS(false), SPRITE_FS); this.pK = prog(SKY_VS, SKY_FS);
    const vao = parts => { const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0, st = parts.reduce((s, n) => s + n, 0) * 4; parts.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, o); o += n * 4; }); return { a, b, n: 0 }; };
    this.level = vao([3, 3, 3]); this.doors = vao([3, 3, 3]); this.spr = vao([3, 2, 3, 1]); this.quad = vao([2]);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    this.buf = new Float32Array(6 * STRIDE * 3000); this.n = 0;
    this.texW = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.texW);
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA, TS, TS, TEX.length, 0, gl.RGBA, gl.UNSIGNED_BYTE, makeTextures());
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    this.lights = []; this.fog = [0.04, 0.035, 0.07];
  }
  // Packs every sprite into one texture.
  atlas(S) {
    const all = [], walk = o => { if (o && o.data) all.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(walk); }; walk(S);
    const mk = a => { const d = new Uint8ClampedArray(4 * 16); for (let i = 0; i < 16; i++) d.set([255, 255, 255, a], i * 4); return { w: 4, h: 4, data: d, ax: 2, ay: 2, scale: 60 }; };
    this.white = mk(255); this.glow = mk(200); all.push(this.white, this.glow);
    const sh = 32, sd = new Uint8ClampedArray(sh * sh * 4); for (let y = 0; y < sh; y++) for (let x = 0; x < sh; x++) if (Math.hypot(x - 15.5, y - 15.5) < 15.5 && ((x + y) & 1 || Math.hypot(x - 15.5, y - 15.5) < 9)) sd[(y * sh + x) * 4 + 3] = 255; this.shadow = { w: sh, h: sh, data: sd, ax: 16, ay: 16, scale: 60 }; all.push(this.shadow);
    const bl = new Uint8ClampedArray(sh * sh * 4); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = i * 0.8, R = 5.5 - i * 0.28; for (let y = 0; y < sh; y++) for (let x = 0; x < sh; x++) if (Math.hypot(x - 16 - Math.sin(a) * r, y - 16 - Math.cos(a) * r) < R) bl.set([255, 255, 255, 255], (y * sh + x) * 4); } this.splat = { w: sh, h: sh, data: bl, ax: 16, ay: 16, scale: 60 }; all.push(this.splat);
    all.sort((a, b) => b.h - a.h);
    const W = 2048; let x = 1, y = 1, row = 0;
    for (const s of all) { if (x + s.w + 1 > W) { x = 1; y += row + 1; row = 0; } s.x = x; s.y = y; x += s.w + 1; row = Math.max(row, s.h); }
    const H = y + row + 1, data = new Uint8Array(W * H * 4), gl = this.gl;
    for (const s of all) { for (let j = 0; j < s.h; j++) data.set(s.data.subarray(j * s.w * 4, (j + 1) * s.w * 4), ((s.y + j) * W + s.x) * 4); s.u0 = s.x / W; s.u1 = (s.x + s.w) / W; s.v0 = s.y / H; s.v1 = (s.y + s.h) / H; delete s.data; }
    this.texS = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.texS);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  }
  setLevel(world) { const gl = this.gl, m = world.mesh(); gl.bindVertexArray(this.level.a); gl.bindBuffer(gl.ARRAY_BUFFER, this.level.b); gl.bufferData(gl.ARRAY_BUFFER, m, gl.STATIC_DRAW); this.level.n = m.length / 9; this.world = world; }
  resize(w, h, res) { const s = Math.max(1, Math.min(w, h) / res); const W = Math.max(2, Math.round(w / s)), H = Math.max(2, Math.round(h / s)); if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; } }
  vert(x, y, z, u, v, c, f) { const b = this.buf, o = this.n * STRIDE; b[o] = x; b[o + 1] = y; b[o + 2] = z; b[o + 3] = u; b[o + 4] = v; b[o + 5] = c[0]; b[o + 6] = c[1]; b[o + 7] = c[2]; b[o + 8] = f; this.n++; }
  quad4(p, s, c, f, mir) { if (this.n + 6 > this.buf.length / STRIDE) return; const u0 = mir ? s.u1 : s.u0, u1 = mir ? s.u0 : s.u1, U = [[u0, s.v1], [u1, s.v1], [u1, s.v0], [u0, s.v0]]; for (const k of [0, 1, 2, 0, 2, 3]) this.vert(p[k][0], p[k][1], p[k][2], U[k][0], U[k][1], c, f); }
  // Camera-facing sprite standing at (x,y,z). f: 0 lit, 0..1 white flash.
  sprite(s, x, y, z, c, o = {}) {
    const k = (o.size || 1) / s.scale, cx = Math.cos(this.yaw), cz = Math.sin(this.yaw), ax = o.mir ? s.w - s.ax : s.ax;
    const l = -ax * k, r = (s.w - ax) * k, b = (s.ay - s.h) * k, t = s.ay * k;
    this.quad4([[x + cx * l, y + b, z + cz * l], [x + cx * r, y + b, z + cz * r], [x + cx * r, y + t, z + cz * r], [x + cx * l, y + t, z + cz * l]], s, c, o.f || 0, o.mir);
  }
  dot(x, y, z, size, c, glow) { const cx = Math.cos(this.yaw) * size, cz = Math.sin(this.yaw) * size; this.quad4([[x - cx, y - size, z - cz], [x + cx, y - size, z + cz], [x + cx, y + size, z + cz], [x - cx, y + size, z - cz]], glow ? this.glow : this.white, c, glow ? 2 : 0); }
  flat(s, x, y, z, r, c, a = 0, f = 0) { const p = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([u, v]) => [x + (u * Math.cos(a) - v * Math.sin(a)) * r, y, z + (u * Math.sin(a) + v * Math.cos(a)) * r]); this.quad4(p, s, c, f); }
  begin(cam) {
    this.n = 0; this.lights.length = 0; this.yaw = cam.yaw; this.cam = cam;
    const asp = this.canvas.width / this.canvas.height, vf = (asp > 1.2 ? 0.98 : 1.22) * (cam.zoom || 1); this.ty = Math.tan(vf / 2); this.tx = this.ty * asp;
  }
  light(x, y, z, r, c) { if (this.lights.length < LIGHTS) this.lights.push([x, y, z, r, c]); }
  end(time, gun, red) {
    const gl = this.gl, cam = this.cam, W = this.canvas.width, H = this.canvas.height, w = this.world;
    gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), n = 0.04, f = 90, A = (f + n) / (n - f), B = 2 * f * n / (n - f), sr = Math.sin(cam.roll || 0), cr = Math.cos(cam.roll || 0);
    // view: right=(c,0,s) up=y back=(-s,0,c)
    const e = [cam.x, cam.y, cam.z], dot = v => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]);
    const rr = [c * cr, sr, s * cr], uu = [-c * sr, cr, -s * sr], bb = [-s, 0, c];
    const row = [[...rr, dot(rr)].map(v => v / this.tx), [...uu, dot(uu)].map(v => v / this.ty), [...bb, dot(bb)]], M = new Float32Array(16);
    const sh = cam.pitch || 0;
    for (let k = 0; k < 4; k++) { M[k * 4] = row[0][k]; M[k * 4 + 1] = row[1][k] - row[2][k] * sh; M[k * 4 + 2] = A * row[2][k] + (k === 3 ? B : 0); M[k * 4 + 3] = -row[2][k]; }
    // sky
    gl.disable(gl.DEPTH_TEST); gl.useProgram(this.pK.p); gl.bindVertexArray(this.quad.a); gl.uniform4f(this.pK.u.uV, cam.yaw, this.tx, this.ty, -sh * this.ty); gl.uniform1f(this.pK.u.uT, time); gl.uniform1f(this.pK.u.uRed, red); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT);
    const setup = (p, m, nl) => { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uM, false, m); gl.uniform3f(p.u.uEye, ...e); gl.uniform3f(p.u.uFog, ...this.fog); if (p.u.uT) gl.uniform1f(p.u.uT, time); const a = new Float32Array(LIGHTS * 4), b = new Float32Array(LIGHTS * 3); this.lights.forEach((l, i) => { a.set([l[0], l[1], l[2], l[3]], i * 4); b.set(l[4], i * 3); }); gl.uniform4fv(p.u.uL, a); gl.uniform3fv(p.u.uC, b); gl.uniform1i(p.u.uN, nl); };
    setup(this.pW, M, this.lights.length); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.texW);
    gl.bindVertexArray(this.level.a); gl.drawArrays(gl.TRIANGLES, 0, this.level.n);
    const dm = []; w.doorMesh(dm); if (dm.length) { gl.bindVertexArray(this.doors.a); gl.bindBuffer(gl.ARRAY_BUFFER, this.doors.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dm), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, dm.length / 9); }
    setup(this.pS, M, this.lights.length); gl.bindTexture(gl.TEXTURE_2D, this.texS); gl.bindVertexArray(this.spr.a); gl.bindBuffer(gl.ARRAY_BUFFER, this.spr.b);
    gl.bufferData(gl.ARRAY_BUFFER, this.buf.subarray(0, this.n * STRIDE), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, this.n);
    if (gun) { // weapon overlay, in screen pixels
      this.n = 0; const g = gun.s, k = Math.min(H / 200, W / 210) * gun.k, x0 = W / 2 + gun.x * k - g.ax * k, y0 = H + gun.y * k - g.ay * k, q = (x, y) => [x / W * 2 - 1, 1 - y / H * 2, 0];
      this.quad4([q(x0, y0 + g.h * k), q(x0 + g.w * k, y0 + g.h * k), q(x0 + g.w * k, y0), q(x0, y0)], g, gun.c, -1);
      const I = new Float32Array(16); I[0] = I[5] = I[10] = I[15] = 1; gl.disable(gl.DEPTH_TEST); setup(this.pS, I, 0); gl.bufferData(gl.ARRAY_BUFFER, this.buf.subarray(0, this.n * STRIDE), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, this.n);
    }
  }
  // World point to 0..1 screen position, or null when behind the camera.
  project(x, y, z) { const c = this.cam, dx = x - c.x, dz = z - c.z, s = Math.sin(c.yaw), k = Math.cos(c.yaw), d = dx * s - dz * k; if (d < 0.2) return null; return [(dx * k + dz * s) / d / this.tx * 0.5 + 0.5, 0.5 - ((y - c.y) / d / this.ty + (c.pitch || 0)) * 0.5, d]; }
}
