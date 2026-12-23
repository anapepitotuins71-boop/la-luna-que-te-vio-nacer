// Dibuja la Luna con sus mares y cráteres en su sitio real (latitud, longitud, radio en grados).
const N = 760, R = Math.PI / 180;
const MARIA = [[33,-16,18],[28,18,10.5],[9,31,12],[2,38,8],[17,59,7],[-6,51,10],[-15,35,5.5],[-20,-15,10],[-24,-39,6],[20,-55,16],[4,-48,14],[40,-60,11],[-9,-23,7],
  [56,-38,5],[57,-22,5],[58,-5,4.5],[57,10,4.5],[55,25,4.5],[13,4,4],[7,-29,8],[2,1,4],[45,-34,6],[-5,-68,3],[51,-9,1.8],[37,30,5]];
const RAYS = [[-43,-11,2.4,1,26],[10,-20,2.6,.8,12],[8,-38,1.5,.7,9],[24,-47,1.6,1,6],[16,47,1.2,.7,7],[-9,61,2.6,.4,5],[-34,-61,1.2,.6,6],[74,-10,1.6,.6,8]];
let base;

function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const vec = (lat, lon) => [Math.cos(lat * R) * Math.sin(lon * R), Math.sin(lat * R), Math.cos(lat * R) * Math.cos(lon * R)];
function noise3() {
  const r = rng(7), g = new Float32Array(4096).map(() => r());
  const at = (x, y, z) => g[(x & 15) | ((y & 15) << 4) | ((z & 15) << 8)], f = t => t * t * (3 - 2 * t);
  return (x, y, z) => {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = f(x - i), v = f(y - j), w = f(z - k), l = (a, b, t) => a + (b - a) * t;
    return l(l(l(at(i,j,k), at(i+1,j,k), u), l(at(i,j+1,k), at(i+1,j+1,k), u), v), l(l(at(i,j,k+1), at(i+1,j,k+1), u), l(at(i,j+1,k+1), at(i+1,j+1,k+1), u), v), w);
  };
}

function build() {
  const n3 = noise3(), fbm = (x, y, z) => n3(x, y, z) * .5 + n3(x * 2.1, y * 2.1, z * 2.1) * .27 + n3(x * 4.3, y * 4.3, z * 4.3) * .15 + n3(x * 8.7, y * 8.7, z * 8.7) * .08;
  const alb = new Float32Array(N * N), h = new Float32Array(N * N);
  const seas = MARIA.map(([a, b, r]) => [...vec(a, b), Math.cos(r * R), r * R]), rays = RAYS.map(([a, b, r, s, len]) => ({ v: vec(a, b), r: r * R, s, len: len * R }));
  const rad = N / 2;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + .5 - rad) / rad, y = -(j + .5 - rad) / rad, q = x * x + y * y;
    if (q >= 1) continue;
    const z = Math.sqrt(1 - q), wx = x + (fbm(x * 5 + 9, y * 5, z * 5) - .5) * .2, wy = y + (fbm(x * 5, y * 5 + 9, z * 5) - .5) * .2;
    let sea = 0;
    for (const m of seas) { const d = Math.acos(Math.min(1, wx * m[0] + wy * m[1] + z * m[2])) / m[4]; if (d < 1.25) sea = Math.max(sea, Math.min(1, (1.25 - d) / .55)); }
    const grain = fbm(x * 11, y * 11, z * 11);
    let a = .86 + (grain - .5) * .26 - sea * (.4 + (fbm(x * 6, y * 6 + 4, z * 6) - .5) * .28);
    for (const c of rays) {
      const dot = x * c.v[0] + y * c.v[1] + z * c.v[2]; if (dot < .3) continue;
      const d = Math.acos(Math.min(1, dot));
      if (d < c.len * 2) {
        const ang = Math.atan2(y - c.v[1], x - c.v[0]), streak = Math.pow(n3(ang * 5 + 20, c.s * 9, 3), 2) * 1.7;
        a += c.s * .3 * Math.exp(-d / c.len * 2.4) * streak + (d < c.r * 1.5 ? c.s * .16 : 0);
      }
    }
    alb[j * N + i] = a; h[j * N + i] = grain * .006 * (1 - sea * .6);
  }
  const r = rng(21), pit = (cx, cy, size, depth) => {
    const z = Math.sqrt(Math.max(.02, 1 - cx * cx - cy * cy)), px = size * rad, ext = Math.ceil(px * 1.5), ox = (cx + 1) * rad, oy = (1 - cy) * rad, ln = Math.hypot(cx, cy) || 1, ux = cx / ln, uy = -cy / ln;
    for (let j = Math.max(0, oy - ext | 0); j < Math.min(N, oy + ext); j++) for (let i = Math.max(0, ox - ext | 0); i < Math.min(N, ox + ext); i++) {
      const dx = i - ox, dy = j - oy, al = (dx * ux + dy * uy) / z, ac = -dx * uy + dy * ux, d = Math.hypot(al, ac) / px;
      if (d < 1.5) h[j * N + i] += depth * size * (d < 1 ? (d * d - 1) * .55 + d * d * d * .3 : .3 * (1.5 - d) * 2 * (1.5 - d) * 2);
    }
  };
  for (let i = 0; i < 620; i++) {
    const a = r() * 6.283, q = Math.sqrt(r()) * .97, cx = Math.cos(a) * q, cy = Math.sin(a) * q, k = ((1 - cy) * rad | 0) * N + ((cx + 1) * rad | 0);
    if (alb[k] < .66 && r() < .85) continue;
    pit(cx, cy, .007 + Math.pow(r(), 6) * .05, .27);
  }
  RAYS.forEach(([a, b, s]) => { const v = vec(a, b); pit(v[0], v[1], s * R * 1.1, .45); });
  return { alb, h };
}

const cache = new Map();
/** angle: ángulo Luna-Sol. south: vista desde el hemisferio sur. Devuelve un lienzo de N x N. */
export function moonCanvas(angle, south = false, spans = null, paper = false) {
  const key = `${angle.toFixed(1)}|${south}|${spans || ''}|${paper}`;
  if (cache.has(key)) return cache.get(key);
  base ||= build();
  const { alb, h } = base, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d'), im = g.createImageData(N, N), o = im.data, rad = N / 2;
  const suns = (spans || [angle]).map(a => [Math.sin(a * R), 0, -Math.cos(a * R)]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + .5 - rad) / rad, y = -(j + .5 - rad) / rad, q = x * x + y * y, k = j * N + i;
    if (q >= 1.01) continue;
    const z = Math.sqrt(Math.max(0, 1 - q)), rim = Math.min(1, (1 - Math.sqrt(q)) * rad / 1.5);
    const gx = i > 0 && i < N - 1 ? (h[k + 1] - h[k - 1]) * rad * .5 : 0, gy = j > 0 && j < N - 1 ? -(h[k + N] - h[k - N]) * rad * .5 : 0;
    let l = 0;
    for (const s of suns) {
      const flat = x * s[0] + z * s[2], d = (x - gx) * s[0] + (y - gy) * s[1] + z * s[2];
      if (flat > -.03) l = Math.max(l, Math.pow(Math.max(0, d), .55) * Math.min(1, (flat + .03) / .07));
    }
    const v = Math.min(1, alb[k] * l * 1.08), t = south ? (N - 1 - j) * N + (N - 1 - i) : k, p = t * 4;
    // Sombra añil (más clara sobre papel, como la luz cenicienta) y luz algo cálida
    const e = paper ? 1 + (alb[k] - .8) * .35 : 1, sr = (paper ? 88 : 18) * e, sg = (paper ? 101 : 25) * e, sb = (paper ? 174 : 80) * e;
    o[p] = sr + v * (255 - sr); o[p + 1] = sg + v * (250 - sg); o[p + 2] = sb + v * (230 - sb); o[p + 3] = Math.max(0, Math.min(1, rim)) * 255;
  }
  g.putImageData(im, 0, 0);
  if (cache.size > 12) cache.delete(cache.keys().next().value);
  cache.set(key, c);
  return c;
}
export function paint(canvas, ...args) {
  const g = canvas.getContext('2d'); g.clearRect(0, 0, canvas.width, canvas.height);
  g.imageSmoothingQuality = 'high'; g.drawImage(moonCanvas(...args), 0, 0, canvas.width, canvas.height);
}
