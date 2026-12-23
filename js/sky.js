// Eclipses (Meeus, «Astronomical Algorithms», cap. 54) y lluvias de estrellas principales.
import { DAY } from './moon.js?v=2';
const R = Math.PI / 180;

function eclipse(k) {
  const T = k / 1236.85, s = x => Math.sin(x * R), c = x => Math.cos(x * R), lunar = Math.abs(k % 1) > 0.1;
  const F = 160.7108 + 390.67050284 * k - 0.0016118 * T * T;
  if (Math.abs(s(F)) > 0.36) return null;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  const M = 2.5534 + 29.1053567 * k, m = 201.5643 + 385.81693528 * k + 0.0107582 * T * T;
  const O = 124.7746 - 1.56375588 * k, F1 = F - 0.02665 * s(O), A = 299.77 + 0.107408 * k;
  let jd = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T;
  jd += (lunar ? -0.4065 : -0.4075) * s(m) + (lunar ? 0.1727 : 0.1721) * E * s(M) + 0.0161 * s(2 * m) - 0.0097 * s(2 * F1)
    + 0.0073 * E * s(m - M) - 0.005 * E * s(m + M) - 0.0023 * s(m - 2 * F1) + 0.0021 * E * s(2 * M)
    + 0.0012 * s(m + 2 * F1) + 0.0006 * E * s(2 * m + M) - 0.0004 * s(3 * m) - 0.0003 * E * s(M + 2 * F1)
    + 0.0003 * s(A) - 0.0002 * E * s(M - 2 * F1) - 0.0002 * E * s(2 * m - M) - 0.0002 * s(O);
  const P = 0.207 * E * s(M) + 0.0024 * E * s(2 * M) - 0.0392 * s(m) + 0.0116 * s(2 * m) - 0.0073 * E * s(m + M) + 0.0067 * E * s(m - M) + 0.0118 * s(2 * F1);
  const Q = 5.2207 - 0.0048 * E * c(M) + 0.002 * E * c(2 * M) - 0.3299 * c(m) - 0.006 * E * c(m + M) + 0.0041 * E * c(m - M);
  const W = Math.abs(c(F1)), g = Math.abs((P * c(F1) + Q * s(F1)) * (1 - 0.0048 * W));
  const u = 0.0059 + 0.0046 * E * c(M) - 0.0182 * c(m) + 0.0004 * c(2 * m) - 0.0005 * c(M + m);
  const ms = (jd - 2440587.5) * DAY - 60000;
  if (lunar) {
    const mag = (1.0128 - u - g) / 0.545;
    return mag <= 0 ? null : { ms, kind: mag >= 1 ? 'total de luna' : 'parcial de luna' };
  }
  if (g > 1.5433 + u) return null;
  if (g > 0.9972) return { ms, kind: 'parcial de sol' };
  return { ms, kind: u < 0 ? 'total de sol' : u > 0.0047 || u >= 0.00464 * Math.sqrt(1 - g * g) ? 'anular de sol' : 'híbrido de sol' };
}

/** El eclipse (de sol, o de luna con sombra visible) más cercano a una fecha. */
export function nearestEclipse(ms) {
  const k0 = Math.round((ms / DAY + 2440587.5 - 2451550.1) / 29.530588861 * 2) / 2;
  let best = null;
  for (let i = -16; i <= 16; i++) {
    const e = eclipse(k0 + i / 2);
    if (e && (!best || Math.abs(e.ms - ms) < Math.abs(best.ms - ms))) best = e;
  }
  return best;
}

// Noches de máximo habituales; pueden moverse un día según el año.
const SHOWERS = [[1, 3, 'cuadrántidas'], [4, 22, 'líridas'], [5, 6, 'eta acuáridas'], [7, 30, 'delta acuáridas'], [8, 12, 'perseidas'],
  [10, 21, 'oriónidas'], [11, 17, 'leónidas'], [12, 14, 'gemínidas'], [12, 22, 'úrsidas']];
/** Lluvia de estrellas cerca de su máximo esa noche, si la hay. */
export function shower({ m, d }) {
  const n = (a, b) => Date.UTC(2001, a - 1, b) / DAY;
  const hit = SHOWERS.find(([a, b]) => Math.abs(n(a, b) - n(m, d)) <= 1);
  return hit ? hit[2] : null;
}
