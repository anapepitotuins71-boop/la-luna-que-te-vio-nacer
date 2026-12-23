import test from 'node:test';
import assert from 'node:assert/strict';
import { nearestEclipse, shower } from '../js/sky.js';
const known = [['1919-05-29T13:09Z','total de sol'],['1973-06-30T11:38Z','total de sol'],['1991-07-11T19:06Z','total de sol'],['1999-08-11T11:03Z','total de sol'],
  ['2005-10-03T10:32Z','anular de sol'],['2012-05-20T23:53Z','anular de sol'],['2013-11-03T12:46Z','híbrido de sol'],['2017-08-21T18:26Z','total de sol'],['2023-10-14T18:00Z','anular de sol'],['2024-04-08T18:17Z','total de sol'],['2022-10-25T11:00Z','parcial de sol'],
  ['1982-07-06T07:31Z','total de luna'],['2000-01-21T04:43Z','total de luna'],['2015-09-28T02:47Z','total de luna'],['2018-07-27T20:22Z','total de luna'],['2019-07-16T21:31Z','parcial de luna'],['2021-11-19T09:03Z','parcial de luna'],['2023-10-28T20:14Z','parcial de luna'],['2025-03-14T06:59Z','total de luna']];
test('eclipses conocidos: fecha y tipo', () => known.forEach(([d, kind]) => { const e = nearestEclipse(Date.parse(d)); assert.equal(e.kind, kind, d); assert.ok(Math.abs(e.ms - Date.parse(d)) < 25 * 60000, d + ' ' + new Date(e.ms).toISOString()); }));
test('siempre hay uno a menos de medio año', () => { for (let y = 1900; y < 2030; y++) for (let m = 0; m < 12; m++) { const t = Date.UTC(y, m, 15), e = nearestEclipse(t); assert.ok(e && Math.abs(e.ms - t) < 190 * 86400000, `${y}-${m}`); } });
test('lluvias de estrellas', () => { assert.equal(shower({ m: 8, d: 12 }), 'perseidas'); assert.equal(shower({ m: 12, d: 13 }), 'gemínidas'); assert.equal(shower({ m: 2, d: 10 }), null); });
