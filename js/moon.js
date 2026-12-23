// Cálculo de la fase lunar (Meeus, «Astronomical Algorithms», cap. 25 y 47, términos principales).
const R = Math.PI / 180;
const norm = d => ((d % 360) + 360) % 360;
export const DAY = 86400000;
export const SYNODIC = 29.530588853;

/** Ángulo Luna-Sol en grados: 0 nueva, 90 creciente, 180 llena, 270 menguante. */
export function elongation(ms) {
  const T = (ms / DAY + 2440587.5 + 69 / 86400 - 2451545) / 36525;
  const L = 218.3164477 + 481267.88123421 * T;
  const D = (297.8501921 + 445267.1114034 * T) * R;
  const M = (357.5291092 + 35999.0502909 * T) * R;
  const m = (134.9633964 + 477198.8675055 * T) * R;
  const F = (93.272095 + 483202.0175233 * T) * R;
  const s = Math.sin;
  const moon = L + 6.288774 * s(m) + 1.274027 * s(2 * D - m) + 0.658314 * s(2 * D)
    + 0.213618 * s(2 * m) - 0.185116 * s(M) - 0.114332 * s(2 * F)
    + 0.058793 * s(2 * D - 2 * m) + 0.057066 * s(2 * D - M - m) + 0.053322 * s(2 * D + m)
    + 0.045758 * s(2 * D - M) - 0.040923 * s(M - m) - 0.03472 * s(D) - 0.030383 * s(M + m)
    + 0.015327 * s(2 * D - 2 * F) - 0.012528 * s(m + 2 * F) + 0.01098 * s(m - 2 * F)
    + 0.010675 * s(4 * D - m) + 0.010034 * s(3 * m);
  const sun = 280.46646 + 36000.76983 * T + (1.914602 - 0.004817 * T) * s(M)
    + 0.019993 * s(2 * M) + 0.000289 * s(3 * M) - 0.00569;
  return norm(moon - sun);
}

export const lit = angle => (1 - Math.cos(angle * R)) / 2;

/** Momento en que la Luna alcanza un ángulo, a partir de una fecha. */
export function nextAngle(ms, target) {
  let t = ms + norm(target - elongation(ms)) / 360 * SYNODIC * DAY;
  for (let i = 0; i < 6; i++) {
    const diff = ((target - elongation(t) + 540) % 360) - 180;
    t += diff / 360 * SYNODIC * DAY;
  }
  return t;
}

const NAMES = ['luna nueva', 'luna creciente', 'cuarto creciente', 'luna creciente, casi llena',
  'luna llena', 'luna menguante, recién llena', 'cuarto menguante', 'luna menguante'];

/** Nombre de la fase para un día completo: las cuatro principales solo si ocurren cerca de ese día. */
export function phaseName(angle) {
  for (const [k, a] of [[0, 0], [2, 90], [4, 180], [6, 270]]) {
    const d = Math.abs(((angle - a + 540) % 360) - 180);
    if (d <= 9) return NAMES[k];
  }
  return NAMES[angle < 90 ? 1 : angle < 180 ? 3 : angle < 270 ? 5 : 7];
}

/** Tramo iluminado del disco de -1 (izquierda) a 1 (derecha), visto desde el norte. */
export function span(angle) {
  const c = Math.cos(angle * R);
  return angle <= 180 ? [c, 1] : [-1, -c];
}

/** Parte de una luna llena que cubren dos lunas superpuestas (0 a 1). */
export function together(a, b) {
  const [x, y] = [span(a), span(b)].sort((p, q) => p[0] - q[0]);
  const len = y[0] > x[1] ? x[1] - x[0] + y[1] - y[0] : Math.max(x[1], y[1]) - x[0];
  return Math.min(1, len / 2);
}
