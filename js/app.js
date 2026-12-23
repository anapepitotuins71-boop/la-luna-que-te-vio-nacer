import { elongation, lit, phaseName, together } from './moon.js?v=2';
import { MONTHS, WEEK, today, noon, weekday, daysBetween, dayOfYear, yearLength, long, check } from './dates.js?v=2';
import { tell, clearStory, ask, dayOf, COUNTRIES, SOUTH } from './story.js?v=2';
import { paint } from './moonart.js?v=2';
import { leafCard, pairCard, deliver } from './card.js?v=2';
// Se carga entero y siempre: así ni siquiera el servidor puede deducir tu fecha por el archivo pedido.
const dataReady = Promise.all(['facts', 'people', 'charts', 'babies'].map(n => import(`./${n}.js?v=2`))).then(([a, b, c, d]) => ({ facts: a.default, people: b.default, charts: c.default, babies: d.default }));

const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)');
const fmt = n => n.toLocaleString('es-ES', { useGrouping: 'always' }), cap = s => s[0].toUpperCase() + s.slice(1);
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
let mine = null, other = null, busy = false, run = 0;

for (const id of ['m', 'm2']) { $(id).append(new Option('Elige', '')); MONTHS.forEach((n, i) => $(id).append(new Option(n, i + 1))); }

for (const [k, n] of Object.entries(COUNTRIES)) $('country').append(new Option(n, k));
$('country').append(new Option('Otro país', ''));
const southern = () => SOUTH.includes($('country').value);

function read(p, south) {
  const angle = elongation(noon(p)), l = lit(angle);
  return { p, south, angle, lit: l, pct: Math.round(l * 100), phase: phaseName(angle), month: MONTHS[p.m - 1], week: WEEK[weekday(p)], date: long(p), lived: fmt(daysBetween(p, today())) };
}
function show(r) {
  document.documentElement.style.setProperty('--lit', r.lit.toFixed(3));
  $('fmonth').textContent = r.month; $('fyear').textContent = r.p.y; $('fnum').textContent = r.p.d; $('fweek').textContent = r.week;
  $('fphase').textContent = `${cap(r.phase)}, ${r.pct} %`;
  $('fcount').textContent = `Día ${dayOfYear(r.p)} de ${yearLength(r.p.y)}`;
  $('front').classList.toggle('sunday', r.week === 'domingo');
  paint($('moon'), r.angle, r.south, null, true); $('moon').setAttribute('aria-label', `Dibujo de la luna del ${r.date}: ${r.phase}, iluminada al ${r.pct} %`);
}

/** Las hojas saltan hacia atrás, de hoy al día elegido. */
async function rewind(r) {
  const id = ++run;
  if (still.matches) return show(r);
  const from = today().y, count = Math.min(16, Math.max(5, from - r.p.y + 3)), sheets = [];
  for (let i = 0; i < count; i++) {
    const t = i / count, y = Math.round(from - (from - r.p.y) * t), s = $('front').cloneNode(false), c = document.createElement('canvas');
    s.removeAttribute('id'); s.classList.add('fly'); c.width = c.height = 300;
    const q = { y, m: 1 + (i * 7) % 12, d: 1 + (i * 11) % 28 }; s.classList.toggle('sunday', weekday(q) === 0);
    paint(c, Math.round(i * 47) % 360, r.south, null, true);
    const mo = make('p', null, 'month'); mo.append(make('span', MONTHS[q.m - 1]), make('span', y));
    s.append(make('div', null, 'bind'), c, mo, make('p', q.d, 'num'), make('p', WEEK[weekday(q)], 'week')); s.style.zIndex = 40 - i; sheets.push(s);
  }
  $('taco').append(...sheets); show(r);
  await Promise.all(sheets.map((s, i) => {
    const side = i % 2 ? 1 : -1;
    return s.animate([{ transform: 'none', offset: 0 }, { transform: `rotateX(38deg) rotateZ(${side * 3}deg)`, offset: .3 }, { transform: `translate(${side * (40 + i * 5 % 30)}%, -135%) rotateX(70deg) rotateZ(${side * 34}deg)`, offset: 1 }],
      { duration: 620, delay: 60 + 1250 * Math.pow(i / count, .8), easing: 'cubic-bezier(.45, 0, .3, 1)', fill: 'both' }).finished.then(() => s.remove());
  }));
  return id === run;
}

$('go').onclick = () => $('story').scrollIntoView();

function dateFrom(suffix) {
  const n = k => Number($(k + suffix).value.trim()) || 0, p = { d: n('d'), m: n('m'), y: n('y') }, bad = check(p);
  $('error' + suffix).textContent = bad || '';
  for (const k of ['d', 'm', 'y']) { const wrong = !!bad && (!p[k] || (k === 'y' && /año|calendario|llegado/.test(bad) && p.d && p.m) || (k === 'd' && /no tuvo/.test(bad))); $(k + suffix).setAttribute('aria-invalid', wrong); }
  if (bad) { ($('form' + suffix).querySelector('[aria-invalid=true]') || $('d' + suffix)).focus(); return null; }
  return p;
}
// Al completar el día se pasa al mes, para no tener que tocar tres veces
for (const s of ['', '2']) {
  $('d' + s).addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, ''); if (e.target.value.length === 2) $('m' + s).focus(); });
  $('y' + s).addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, ''); });
  $('m' + s).addEventListener('change', () => $('y' + s).focus());
}

$('form').addEventListener('submit', async e => {
  e.preventDefault(); if (busy) return;
  const p = dateFrom(''); if (!p) return;
  busy = true; const go = $('form').querySelector('.main'), label = go.textContent; go.textContent = 'Buscando tu día…'; mine = { ...read(p, southern()), country: $('country').value };
  try { mine.day = dayOf(mine, await dataReady); } catch { $('error').textContent = 'No se pudieron cargar los datos. Recarga la página.'; go.textContent = label; busy = false; return; }
  go.textContent = label; tell($('story'), mine, mine.day);
  $('said').textContent = `Naciste un ${mine.week}`;
  $('phase').textContent = mine.phase === 'luna nueva' ? 'Había luna nueva: esa noche casi no se veía.' : `Había ${mine.phase}, iluminada al\u00a0${mine.pct}\u00a0%.`;
  const { songs, people, events } = mine.day, rows = [];
  if (people[0]) rows.push(['Nació contigo', people[0][0]]);
  if (songs[0]) rows.push([`Nº 1 en ${songs[0].place}`, songs[0].title]);
  const news = events.k[0] || events.s[0] || events.p[0] || events.c[0]; if (news) rows.push(['Ese mismo día', news]);
  $('facts').replaceChildren(...rows.map(([a, b]) => { const d = make('div'); d.append(make('dt', a), make('dd', b)); return d; }));
  $('status').textContent = '';
  document.activeElement?.blur(); if (innerWidth <= 860) $('taco').scrollIntoView({ block: 'center' });
  await rewind(mine);
  $('ask').hidden = true; $('answer').hidden = false; $('story').hidden = false; ask(); openPair(); document.querySelector('.room').classList.add('told');
  $('said').focus({ preventScroll: true }); if (innerWidth <= 860) scrollTo({ top: 0, behavior: 'instant' });
  busy = false;
});
$('again').onclick = () => { clearStory($('story')); $('answer').hidden = true; $('ask').hidden = false; $('pair').hidden = true; resetPair(); document.querySelector('.room').classList.remove('told'); show(read(today(), southern())); scrollTo({ top: 0 }); $('d').focus({ preventScroll: true }); $('d').select(); };
$('country').onchange = () => show(read(today(), southern()));
const saving = (btn, fn) => btn.addEventListener('click', async () => { btn.disabled = true; try { await fn(); } catch { $('status').textContent = 'No se pudo crear la imagen. Haz una captura de pantalla.'; } btn.disabled = false; });
saving($('save'), async () => { $('status').textContent = await deliver(await leafCard(mine), 'la-luna-que-te-vio-nacer.png'); });

function resetPair() {
  other = null; $('moons').classList.remove('joined'); $('pairend').hidden = true; $('form2').reset(); $('error2').textContent = '';
  $('mb').getContext('2d').clearRect(0, 0, 520, 520); $('mb').classList.add('empty'); $('mb').setAttribute('aria-label', 'Aquí irá la otra luna'); $('cb').textContent = 'La otra luna';
}
function openPair() {
  resetPair(); $('pair').hidden = false; paint($('ma'), mine.angle, mine.south); $('ma').setAttribute('aria-label', mine.phase); $('ca').textContent = mine.date;
}
$('add').onclick = () => { $('pair').scrollIntoView(); $('d2').focus({ preventScroll: true }); };
$('form2').addEventListener('submit', e => {
  e.preventDefault(); const p = dateFrom('2'); if (!p) return;
  other = read(p, mine.south); $('moons').classList.remove('joined'); $('mb').classList.remove('empty');
  paint($('mb'), other.angle, mine.south); $('mb').setAttribute('aria-label', other.phase); $('cb').textContent = other.date;
  const pct = other.sum = Math.round(together(mine.angle, other.angle) * 100);
  paint($('mab'), 0, mine.south, [mine.angle, other.angle]); $('mab').setAttribute('aria-label', `Las dos lunas juntas cubren el ${pct} % de una luna llena`);
  if (innerWidth <= 860) $('moons').scrollIntoView({ block: 'center' });
  setTimeout(() => {
    $('moons').classList.add('joined'); $('pairend').hidden = false;
    $('verdict').textContent = pct >= 99 ? 'Juntas hacen una luna llena entera.' : `Juntas cubren el ${pct} % de una luna llena.`;
  }, still.matches ? 0 : 900);
});
saving($('save2'), async () => { await deliver(await pairCard(mine, other, other.sum), 'dos-lunas-en-una.png'); });

resetPair(); show(read(today(), false));
