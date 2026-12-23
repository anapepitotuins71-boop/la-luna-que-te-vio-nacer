import { DAY } from './moon.js?v=2';
export const MONTHS = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
export const WEEK = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
export const FIRST_YEAR = 1900;
export const utc = (y, m, d, h = 0) => Date.UTC(y, m - 1, d, h);
export const noon = ({ y, m, d }) => utc(y, m, d, 12);
export const parts = ms => { const t = new Date(ms); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
export const today = () => { const t = new Date(); return { y: t.getFullYear(), m: t.getMonth() + 1, d: t.getDate() }; };
export const weekday = ({ y, m, d }) => new Date(utc(y, m, d)).getUTCDay();
export const daysBetween = (a, b) => Math.round((utc(b.y, b.m, b.d) - utc(a.y, a.m, a.d)) / DAY);
export const dayOfYear = p => daysBetween({ y: p.y, m: 1, d: 1 }, p) + 1;
export const yearLength = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
export const long = p => `${p.d} de ${MONTHS[p.m - 1]} de ${p.y}`;

/** Devuelve el fallo en palabras, o null si la fecha vale. */
export function check(p, now = today()) {
  if (!p.d || !p.m || !p.y) return 'Completa el día, el mes y el año.';
  if (p.y < 100) return 'Escribe el año con cuatro cifras.';
  if (p.y < FIRST_YEAR) return `El calendario empieza en ${FIRST_YEAR}.`;
  const back = parts(utc(p.y, p.m, p.d));
  if (back.d !== p.d || back.m !== p.m) return `${MONTHS[p.m - 1][0].toUpperCase() + MONTHS[p.m - 1].slice(1)} de ${p.y} no tuvo día ${p.d}.`;
  if (daysBetween(p, now) < 0) return 'Esa fecha todavía no ha llegado.';
  return null;
}
/** Próxima cifra redonda de días vividos. */
export function milestone(p, now = today()) {
  const lived = daysBetween(p, now), step = lived < 10000 ? 1000 : 5000;
  const n = (Math.floor(lived / step) + 1) * step;
  return { n, on: parts(utc(p.y, p.m, p.d) + n * DAY) };
}
