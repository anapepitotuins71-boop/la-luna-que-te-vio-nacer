import test from 'node:test';
import assert from 'node:assert/strict';
import facts from '../js/facts.js';
import people from '../js/people.js';
const real = key => { const [y, m, d] = key.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === d && y >= 1900 && y <= 2026; };
const clean = s => s.length > 0 && s.length < 200 && !/[<>{}[\]|]|undefined/.test(s);
test('los hechos llevan fecha completa y texto limpio', () => {
  assert.ok(Object.keys(facts).length > 9000);
  for (const [k, list] of Object.entries(facts)) { assert.ok(real(k), k); for (const [topic, text] of list) assert.ok('cpsk'.includes(topic) && clean(text), k + text); }
});
test('las personas tienen fecha real y son mayores de edad', () => {
  assert.ok(Object.keys(people).length > 5000);
  for (const [k, list] of Object.entries(people)) { assert.ok(real(k) && Number(k.slice(0, 4)) <= 2006, k); for (const [name, what] of list) assert.ok(clean(name) && clean(what), k); }
});
test('casi cualquier nacimiento tiene algo a menos de una semana', () => {
  let hit = 0, all = 0;
  for (let t = Date.UTC(1940, 0, 1); t < Date.UTC(2015, 0, 1); t += 86400000 * 3) { all++; for (let i = -7; i <= 7; i++) { const d = new Date(t + i * 86400000); if (facts[`${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`]) { hit++; break; } } }
  assert.ok(hit / all > .9, String(hit / all));
});
