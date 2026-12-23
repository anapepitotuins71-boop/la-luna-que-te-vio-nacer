// La historia que se cuenta al bajar. Todo el movimiento depende de cuánto has bajado.
import { nearestEclipse, shower } from './sky.js';
import { MONTHS, noon, parts, daysBetween } from './dates.js';
import { DAY } from './moon.js';
import { moonCanvas } from './moonart.js';
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const svg = (tag, attrs, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.append(...kids); return e; };
const TITLES = { d: 'El día que naciste', n: 'Nacieron contigo', c: 'En el cielo', p: 'En la política', s: 'En la sociedad', k: 'En la cultura' };
const INK = '#141b54', RED = '#dc2219', PAPER = '#fbfcff', MOON = '#ffe89a', BLUE = '#2136b4';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => 1 - Math.pow(1 - clamp(x), 3);

/** Distancia a tu nacimiento, en palabras. gap: días después (+) o antes (-). */
function when(gap) {
  const n = Math.abs(gap), side = gap > 0 ? 'después de nacer tú' : 'antes de nacer tú';
  if (!n) return 'El mismo día que naciste';
  if (n < 45) return `${n} ${n === 1 ? 'día' : 'días'} ${side}`;
  const m = Math.round(n / 30.4);
  return `${m} ${m === 1 ? 'mes' : 'meses'} ${side}`;
}
const key = p => `${p.y}-${p.m}-${p.d}`;
const shift = (p, n) => parts(noon(p) + n * DAY);

function chapters(r, events, people) {
  const born = [], byTopic = { c: [], p: [], s: [], k: [] }, same = [];
  for (let n = 0; n <= 200; n++) for (const gap of n ? [n, -n] : [0]) {
    const p = shift(r.p, gap);
    for (const [k, text] of events[key(p)] || []) (gap ? byTopic[k] : same).push({ p, gap, text });
    if (n <= 7) for (const [name, what] of people[key(p)] || []) born.push({ name, gap, text: what });
  }
  const e = nearestEclipse(noon(r.p)), d = parts(e.ms), gap = daysBetween(r.p, d);
  const eclipse = { p: d, gap, text: `Hubo un eclipse ${e.kind}. Es el más cercano a tu nacimiento.` };
  const rain = shower(r.p), night = { p: r.p, gap: 0, text: `Era ${r.week} y había ${r.phase}${rain ? `. Era época de las ${rain}, una lluvia de estrellas que vuelve cada año` : ''}.` };
  // Sin hechos de ese día exacto, la primera hoja cuenta lo más cercano de esa semana
  const week = same.length ? [] : Object.values(byTopic).flat().filter(f => Math.abs(f.gap) <= 7).sort((a, b) => Math.abs(a.gap) - Math.abs(b.gap)).slice(0, 2);
  for (const k in byTopic) byTopic[k] = byTopic[k].filter(f => !week.includes(f));
  const first = same.length ? [...same.slice(0, 3), night] : [night, ...week], order = list => list.sort((a, b) => a.p.y - b.p.y || a.gap - b.gap);
  const list = [['d', first], ['n', born.slice(0, 3)], ['c', order([eclipse, ...byTopic.c.slice(0, 2)])]];
  for (const k of ['p', 's', 'k']) list.push([k, order(byTopic[k].slice(0, 3))]);
  return { eclipse: e.kind, titles: { ...TITLES, d: week.length ? 'La semana que naciste' : TITLES.d }, list: list.filter(([, l]) => l.length) };
}

/** Cada dibujo devuelve su imagen y una función que la mueve según el avance (0 a 1). */
const ART = {
  d(kind, r) {
    const c = document.createElement('canvas'); c.width = c.height = 760; c.getContext('2d').drawImage(moonCanvas(r.angle, r.south, null, true), 0, 0);
    return [c, p => { c.style.transform = `translateY(${(1 - ease((p + .25) / .7)) * 75}%) rotate(${(p - .5) * 14}deg)`; }];
  },
  n() {
    const flames = [], g = svg('g', {}, svg('ellipse', { cx: 400, cy: 770, rx: 370, ry: 26, fill: INK, opacity: .18 }));
    const tier = (x, y, w, h, fill) => svg('path', { d: `M${x} ${y + 26}q0-26 26-26h${w - 52}q26 0 26 26v${h - 26}H${x}z`, fill });
    const icing = (x, y, w, fill) => { const n = Math.round(w / 60), s = w / n; let d = `M${x} ${y + 26}q0-26 26-26h${w - 52}q26 0 26 26v22`; for (let i = 0; i < n; i++) d += `q${-s / 2} ${i % 2 ? 62 : 38} ${-s} 0`; return svg('path', { d: d + 'z', fill }); };
    for (let i = 0; i < 5; i++) {
      const x = 240 + i * 80, f = svg('path', { d: `M${x} 118q34 46 0 78q-34-32 0-78z`, fill: '#ffd23f', stroke: RED, 'stroke-width': 7 });
      flames.push([f, x]); g.append(svg('rect', { x: x - 12, y: 205, width: 24, height: 130, fill: i % 2 ? BLUE : PAPER }), f);
    }
    g.append(tier(170, 325, 460, 200, RED), icing(170, 325, 460, PAPER), tier(70, 515, 660, 250, BLUE), icing(70, 515, 660, MOON));
    return [g, p => flames.forEach(([f, x], i) => { const on = ease((p + .12 - i * .13) / .12); f.setAttribute('opacity', on); f.setAttribute('transform', `translate(${x} 196) scale(${.6 + on * .4 + Math.sin(p * 60 + i) * .05 * on}) translate(${-x} -196)`); })];
  },
  c(kind) {
    const moon = /luna/.test(kind), partial = /parcial/.test(kind), g = svg('g', {}), stars = svg('g', { fill: '#fff' });
    for (let i = 0; i < 90; i++) {
      const x = (i * 197) % 1190 - 390, y = (i * 131) % 860 - 30;
      // Sin estrellas detrás del texto ni del eclipse
      if ((x < 90 && y > 230) || Math.hypot(x - 400, y - 400) < 390) continue;
      stars.append(svg('circle', { cx: x, cy: y, r: 1.5 + (i * 7 % 5) * .7 }));
    }
    const glow = svg('g', {}, ...[330, 285, 245].map((q, i) => svg('circle', { cx: 400, cy: 400, r: q, fill: moon ? '#cfdcff' : MOON, opacity: [.07, .1, .16][i] })));
    const clip = svg('clipPath', { id: 'disco' }, svg('circle', { cx: 400, cy: 400, r: 210 }));
    const cover = svg('circle', { cx: 400, cy: partial ? 290 : 400, r: moon ? 330 : /anular/.test(kind) ? 186 : 212, fill: moon ? '#7c2a24' : '#0b1248', opacity: moon ? .86 : 1 });
    g.append(clip, stars, glow, svg('circle', { cx: 400, cy: 400, r: 210, fill: moon ? '#eef1ff' : MOON }), svg('g', { 'clip-path': 'url(#disco)' }, cover));
    return [g, p => { const x = (1 - clamp((p - .02) / .62)) * -560; cover.setAttribute('transform', `translate(${x} ${x * .25})`); stars.setAttribute('transform', `translate(${p * -60} 0)`); glow.setAttribute('transform', `translate(400 400) scale(${.9 + p * .25}) translate(-400 -400)`); }];
  },
  p() {
    const vote = (x, rot) => svg('g', {}, svg('g', { transform: `translate(${x} 0) rotate(${rot})` }, svg('rect', { x: -120, y: -165, width: 240, height: 330, fill: PAPER }), svg('path', { d: 'M-70 -95h140M-70 -55h140M-70 -15h90', stroke: '#b4bcdb', 'stroke-width': 14 }), svg('path', { d: 'M-52 70l38 40 76-92', fill: 'none', stroke: RED, 'stroke-width': 26 })));
    const a = vote(400, -5), b = vote(385, 6), c = vote(412, -2), clip = svg('clipPath', { id: 'ranura' }, svg('rect', { x: -300, y: -900, width: 1500, height: 1375 }));
    const g = svg('g', {}, clip, svg('path', { d: 'M130 455h540l50 60H80z', fill: '#0f1a63' }), svg('rect', { x: 235, y: 474, width: 330, height: 20, fill: '#060b38' }), svg('g', { 'clip-path': 'url(#ranura)' }, a, b, c), svg('path', { d: 'M80 515h640v330H80z', fill: INK }), svg('circle', { cx: 400, cy: 680, r: 78, fill: 'none', stroke: PAPER, 'stroke-width': 16 }), svg('path', { d: 'M362 682l28 30 52-62', fill: 'none', stroke: PAPER, 'stroke-width': 18 }));
    return [g, p => [a, b, c].forEach((v, i) => v.setAttribute('transform', `translate(0 ${-330 + ease((p - i * .3) / .34) * 1010})`))];
  },
  s() {
    const defs = [[-20, 330, 150, BLUE], [120, 520, 130, INK], [240, 390, 165, RED], [395, 640, 140, BLUE], [525, 450, 150, INK], [665, 560, 170, RED]], parts2 = [];
    const g = svg('g', {}, ...defs.map(([x, h, w, fill], i) => {
      const b = svg('g', {}, svg('rect', { x, y: 800 - h, width: w, height: h + 60, fill })), wins = [];
      const cols = Math.floor((w - 24) / 38);
      for (let r = 0; r < Math.floor((h - 50) / 58); r++) for (let c = 0; c < cols; c++) { const q = svg('rect', { x: x + 20 + c * 38, y: 800 - h + 32 + r * 58, width: 20, height: 30, fill: MOON }); wins.push([q, ((i * 5 + r * 7 + c * 3) % 11) / 11]); b.append(q); }
      parts2.push([b, h, i, wins]); return b;
    }));
    return [g, p => parts2.forEach(([b, h, i, wins]) => { b.setAttribute('transform', `translate(0 ${(1 - ease((p + .12 - i * .05) / .3)) * (h + 60)})`); wins.forEach(([q, at]) => q.setAttribute('opacity', p > .22 + at * .55 ? 1 : .16)); })];
  },
  k() {
    const disc = svg('g', {}, svg('circle', { cx: 400, cy: 400, r: 350, fill: INK }), ...[320, 292, 264, 236, 208, 180].map(r => svg('circle', { cx: 400, cy: 400, r, fill: 'none', stroke: '#4a55a8', 'stroke-width': 3 })), svg('path', { d: 'M400 400L250 98A337 337 0 0 1 400 63zM400 400L550 702A337 337 0 0 1 400 737z', fill: '#fff', opacity: .13 }), svg('circle', { cx: 400, cy: 400, r: 125, fill: RED }), svg('path', { d: 'M345 360h110M330 440h140', stroke: PAPER, 'stroke-width': 15 }), svg('circle', { cx: 400, cy: 400, r: 14, fill: MOON }));
    const arm = svg('g', {}, svg('path', { d: 'M735 60V420L610 560', fill: 'none', stroke: BLUE, 'stroke-width': 26, 'stroke-linejoin': 'round' }), svg('rect', { x: 565, y: 535, width: 80, height: 48, rx: 8, fill: BLUE, transform: 'rotate(-48 605 559)' }), svg('circle', { cx: 735, cy: 60, r: 46, fill: BLUE }));
    return [svg('g', {}, disc, arm), p => { disc.setAttribute('transform', `rotate(${p * 540} 400 400)`); arm.setAttribute('transform', `rotate(${-22 + ease(p / .25) * 22 + p * 6} 735 60)`); }];
  },
};

let live = [], raf = 0;
function frame() {
  raf = 0; const H = innerHeight;
  if (live[0] && !live[0].chap.offsetHeight) return;
  for (const c of live) {
    const b = c.chap.getBoundingClientRect(), run = b.height - H, p = clamp(-b.top / run), out = clamp((-b.top - run) / H);
    if (b.bottom < -H || b.top > H * 1.5) continue;
    c.move(p);
    // Al salir, la hoja se arranca: gira un poco mientras sube
    c.scene.style.transform = out > 0 ? `rotate(${(-out * 7).toFixed(2)}deg)` : '';
    const now = Math.min(c.items.length - 1, Math.floor(p * c.items.length * .999));
    if (now !== c.now) { c.now = now; c.items.forEach((li, i) => { li.className = i < now ? 'past' : i > now ? 'next' : ''; }); }
  }
}
export const ask = () => { raf ||= requestAnimationFrame(frame); };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);

export function clearStory(root) { root.replaceChildren(); root.hidden = true; live = []; }
export function tell(root, r, events, people) {
  clearStory(root);
  const { list, eclipse, titles } = chapters(r, events, people);
  live = list.map(([k, facts], i) => {
    const chap = el('section', null, 'chap ' + k), scene = el('div', null, 'scene'), inner = el('div', null, 'in'), ul = el('ol', null, 'told-list'), h = el('h2', titles[k]);
    chap.style.setProperty('--n', facts.length); chap.style.zIndex = 20 - i;
    const items = facts.map(f => {
      const li = el('li'), b = el('b', f.name || f.p.d, f.name ? 'name' : null);
      if (!f.name) { const s = el('span'); s.append(el('i', MONTHS[f.p.m - 1]), el('i', f.p.y)); b.append(' ', s); }
      const rel = !f.name ? when(f.gap) : f.gap ? `Nació ${Math.abs(f.gap)} ${Math.abs(f.gap) === 1 ? 'día' : 'días'} ${f.gap > 0 ? 'después' : 'antes'} que tú` : 'Nació el mismo día que tú';
      li.append(b, el('em', rel), el('p', f.name ? f.text[0].toUpperCase() + f.text.slice(1) + '.' : f.text)); return li;
    });
    const [drawing, move] = ART[k](eclipse, r), art = drawing instanceof HTMLElement ? drawing : svg('svg', { viewBox: '0 0 800 800' }, drawing);
    art.setAttribute('class', 'art'); art.setAttribute('aria-hidden', 'true');
    ul.append(...items); inner.append(h, ul); scene.append(art, inner); chap.append(scene); root.append(chap); move(matchMedia('(prefers-reduced-motion: reduce)').matches ? .8 : 0);
    return { chap, scene, items, move, now: -1 };
  });
  live.forEach(c => c.items.forEach((li, i) => { li.className = i ? 'next' : ''; })); ask();
}
