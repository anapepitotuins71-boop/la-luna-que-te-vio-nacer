import test from 'node:test';
import assert from 'node:assert/strict';
import { elongation, lit, nextAngle, phaseName, span, together, DAY } from '../js/moon.js';
import { weekday, daysBetween, check, dayOfYear, milestone, noon } from '../js/dates.js';
const off = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
// En un eclipse solar la luna es nueva y en uno lunar es llena: fechas conocidas como referencia.
const solar = ['1919-05-29T13:08Z','1973-06-30T11:38Z','1991-07-11T19:06Z','1999-08-11T11:03Z','2017-08-21T18:25Z','2024-04-08T18:21Z'];
const lunar = ['1982-07-06T07:31Z','2000-01-21T04:43Z','2015-09-28T02:47Z','2018-07-27T20:22Z','2019-01-21T05:12Z','2022-05-16T04:11Z'];
test('eclipses solares = luna nueva', () => solar.forEach(s => assert.ok(off(elongation(Date.parse(s)), 0) < 0.5, s + ' ' + elongation(Date.parse(s)))));
test('eclipses lunares = luna llena', () => lunar.forEach(s => assert.ok(off(elongation(Date.parse(s)), 180) < 0.5, s + ' ' + elongation(Date.parse(s)))));
test('la próxima fase cae en su ángulo', () => { for (let i = 0; i < 400; i++) { const t = Date.UTC(1900, 0, 1) + i * 113 * DAY, a = (i * 37) % 360, n = nextAngle(t, a); assert.ok(off(elongation(n), a) < 0.01); assert.ok(n >= t - DAY && n < t + 31 * DAY); } });
test('nombres y luz', () => { assert.equal(phaseName(1), 'luna nueva'); assert.equal(phaseName(181), 'luna llena'); assert.equal(phaseName(45), 'luna creciente'); assert.equal(phaseName(300), 'luna menguante'); assert.ok(lit(180) === 1 && lit(0) === 0); });
test('la luna llena dura uno o dos días en cada lunación', () => { let full = 0; for (let i = 0; i < 3653; i++) full += phaseName(elongation(Date.UTC(2010, 0, 1, 12) + i * DAY)) === 'luna llena'; assert.ok(full >= 150 && full <= 200, String(full)); });
test('dos lunas juntas', () => { assert.deepEqual(span(180), [-1, 1]); assert.equal(together(180, 0), 1); assert.ok(Math.abs(together(90, 270) - 1) < 1e-9); assert.ok(Math.abs(together(90, 90) - 0.5) < 1e-9); });
test('calendario', () => { assert.equal(weekday({ y: 1969, m: 7, d: 20 }), 0); assert.equal(weekday({ y: 2000, m: 1, d: 1 }), 6); assert.equal(weekday({ y: 1900, m: 1, d: 1 }), 1); assert.equal(daysBetween({ y: 2000, m: 2, d: 28 }, { y: 2000, m: 3, d: 1 }), 2); assert.equal(dayOfYear({ y: 2026, m: 12, d: 23 }), 357); });
test('fechas que no valen', () => { const n = { y: 2026, m: 12, d: 23 }; assert.equal(check({ y: 1996, m: 2, d: 29 }, n), null); assert.match(check({ y: 1995, m: 2, d: 29 }, n), /no tuvo día 29/); assert.match(check({ y: 2027, m: 1, d: 1 }, n), /todavía/); assert.match(check({ y: 95, m: 1, d: 1 }, n), /cuatro cifras/); assert.ok(milestone({ y: 1995, m: 7, d: 14 }, n).n > daysBetween({ y: 1995, m: 7, d: 14 }, n)); });
