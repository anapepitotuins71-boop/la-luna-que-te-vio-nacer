// Imagen vertical para guardar o compartir. Se dibuja aquí mismo, en el dispositivo.
import { moonCanvas } from './moonart.js?v=2';
const W = 1080, H = 1920, C = { anil: '#2136b4', hondo: '#0f1a63', tinta: '#141b54', papel: '#fbfcff', rojo: '#dc2219', luna: '#ffe89a' };
const T = s => `900 ${s}px Taco, Impact, sans-serif`, X = (s, w = 650) => `${w} ${s}px Texto, sans-serif`;
async function wall(lit) {
  await Promise.all([document.fonts.load(T(40)), document.fonts.load(X(40))]);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = C.hondo; g.fillRect(0, 0, W, H); g.globalAlpha = .25 + lit * .75; g.fillStyle = C.anil; g.fillRect(0, 0, W, H);
  g.globalAlpha = .03 + lit * .23; g.fillStyle = '#cfdcff'; g.setTransform(1, 0, -.3, 1, 420, 0);
  for (const [x, y] of [[0, -60], [470, -60], [0, 820], [470, 820]]) g.fillRect(x, y, 420, 820);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; return [c, g];
}
function wrap(g, text, x, y, max, lh, limit = 9) {
  let line = ''; const out = [];
  for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; }
  out.push(line);
  if (out.length > limit) { out.length = limit; out[limit - 1] = out[limit - 1].replace(/[\s,.;:]*\S*$/, '') + '…'; }
  out.forEach((l, i) => g.fillText(l, x, y + i * lh)); return out.length;
}
export async function leafCard(r) {
  const [c, g] = await wall(r.lit), w = 660, h = 980, x = (W - w) / 2, y = 110, u = w / 27;
  g.shadowColor = '#050a3a8c'; g.shadowBlur = 90; g.shadowOffsetX = 45; g.shadowOffsetY = 80; g.fillStyle = '#b4bcdb'; g.fillRect(x, y, w, h + 40);
  g.shadowColor = 'transparent';
  [['#eef1fb', 31], ['#c3cae4', 23], ['#f3f5fd', 15], ['#cfd5ea', 8]].forEach(([k, d]) => { g.fillStyle = k; g.fillRect(x, y, w, h + d); });
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = C.papel; g.fillRect(x, y, w, h);
  g.drawImage(moonCanvas(r.angle, r.south, null, true), x + w - 19.2 * u, y + 6.9 * u, 21.4 * u, 21.4 * u);
  g.fillStyle = C.rojo; g.fillRect(x, y, w, 2.3 * u);
  g.fillStyle = C.tinta; g.textBaseline = 'alphabetic'; g.font = T(2.7 * u); g.fillText(r.month, x + 1.35 * u, y + 5.75 * u); g.textAlign = 'right'; g.fillText(r.p.y, x + w - 1.35 * u, y + 5.75 * u);
  g.fillStyle = r.week === 'domingo' ? C.rojo : C.tinta; g.textAlign = 'left'; g.font = T(5 * u); g.fillText(r.week, x + 1.35 * u, y + h - 5.4 * u);
  g.font = T(21.5 * u); g.letterSpacing = `${-.035 * 21.5 * u}px`; g.fillText(r.p.d, x + 1.075 * u, y + 30.2 * u); g.letterSpacing = '0px';
  g.fillStyle = C.tinta; g.font = X(1.3 * u); g.fillText(`${r.phase[0].toUpperCase() + r.phase.slice(1)}, ${r.pct} %`, x + 1.35 * u, y + h - 1.5 * u);
  g.restore();
  g.fillStyle = '#8d96c4'; g.beginPath(); g.arc(W / 2, y - 26, 17, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = T(128); g.fillText('El día que nací', 90, 1290);
  const { people, songs, events } = r.day, rows = [];
  if (people[0]) rows.push(['Nació conmigo', people[0][0]]);
  if (songs[0]) rows.push([`Número uno en ${songs[0].place}`, `${songs[0].title}, de ${songs[0].artist}`]);
  const news = events.k[0] || events.s[0] || events.p[0] || events.c[0]; if (news) rows.push(['Ese mismo día', news]);
  if (rows.length < 3) rows.push(['La luna', `${r.phase[0].toUpperCase() + r.phase.slice(1)}, iluminada al ${r.pct} %`]);
  let at = 1372;
  for (const [a, b] of rows) {
    g.fillStyle = C.luna; g.font = X(36); g.fillText(a, 90, at);
    g.fillStyle = '#fff'; g.font = T(66); at += 64 + wrap(g, b, 90, at + 66, 900, 66, 2) * 66;
  }
  g.fillStyle = '#fff'; g.font = X(30, 500); g.fillText('La luna que te vio nacer', 90, 1868);
  return c;
}
export async function pairCard(a, b, pct) {
  const [c, g] = await wall(pct / 100); g.fillStyle = '#fff'; g.textAlign = 'center';
  g.font = T(150); g.fillText('Dos lunas', W / 2, 260); g.fillText('en una', W / 2, 395);
  g.drawImage(moonCanvas(0, a.south, [a.angle, b.angle]), 190, 470, 700, 700);
  g.drawImage(moonCanvas(a.angle, a.south), 170, 1240, 270, 270); g.drawImage(moonCanvas(b.angle, a.south), 640, 1240, 270, 270);
  g.font = T(110); g.fillText('+', W / 2, 1410); g.font = X(34); g.fillText(a.date, 305, 1565); g.fillText(b.date, 775, 1565);
  g.font = X(44, 600); wrap(g, `Juntas cubren el ${pct} % de una luna llena.`, W / 2, 1710, 620, 58);
  return c;
}
/** Comparte si el móvil lo permite; si no, descarga. Devuelve lo que ha pasado. */
export async function deliver(canvas, name) {
  const blob = await new Promise(ok => canvas.toBlob(ok, 'image/png')), file = new File([blob], name, { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return 'Listo.'; } catch (e) { if (e.name === 'AbortError') return ''; }
  }
  const url = URL.createObjectURL(blob), a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000); return 'Imagen guardada en tus descargas.';
}
