import test from 'node:test';
import assert from 'node:assert/strict';
import facts from '../js/facts.js';
import people from '../js/people.js';
import charts from '../js/charts.js';
import babies, { FROM } from '../js/babies.js';
const real = key => { const [y, m, d] = key.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === d && y >= 1900 && y <= 2026; };
const clean = s => s.length > 0 && s.length < 200 && !/[<>{}[\]|]|undefined/.test(s);
const day = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1900, 0, 1)) / 864e5);
const top = (c, y, m, d) => charts[c].find(([a, b]) => a <= day(y, m, d) && day(y, m, d) <= b)?.[2];
test('los hechos llevan fecha completa y texto limpio', () => {
  assert.ok(Object.keys(facts).length > 11000);
  for (const [k, list] of Object.entries(facts)) { assert.ok(real(k), k); for (const [topic, text] of list) assert.ok('cpsk'.includes(topic) && clean(text), k + text); }
});
test('las personas tienen fecha real y son mayores de edad', () => {
  for (const [k, list] of Object.entries(people)) { assert.ok(real(k) && Number(k.slice(0, 4)) <= 2006, k); for (const [name, what] of list) assert.ok(clean(name) && clean(what), k); }
  assert.equal(people['1987-6-24'][0][0], 'Lionel Messi');
  assert.equal(people['1992-7-22'][0][0], 'Selena Gomez');
});
test('las canciones coinciden con números uno conocidos', () => {
  assert.equal(top('US', 1995, 7, 14), 'Waterfalls');
  assert.equal(top('US', 1964, 2, 3), 'I Want to Hold Your Hand');
  assert.equal(top('MX', 1992, 7, 22), 'No sé tú');
  for (const runs of Object.values(charts)) runs.forEach(([a, b, song, artist], i) => { assert.ok(a <= b && clean(song) && clean(artist), song); if (i) assert.ok(a > runs[i - 1][1], `${song} se solapa`); });
});
test('hay canción número uno para casi cualquier día desde 1960', () => {
  let hit = 0, all = 0; for (let n = day(1960, 1, 1); n < day(2026, 12, 1); n += 5) { all++; if (charts.US.some(([a, b]) => a <= n && n <= b)) hit++; }
  assert.ok(hit / all > .97, String(hit / all));
});
test('bebés por día con orden de magnitud correcto', () => { for (const v of Object.values(babies)) assert.equal(v.length, 65); assert.ok(babies.W[1987 - FROM] > 350000 && babies.W[1987 - FROM] < 420000); assert.ok(babies.ES[1987 - FROM] > 1000 && babies.ES[1987 - FROM] < 1400); });
