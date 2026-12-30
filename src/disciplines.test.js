import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog, byId, findKind, suggestions } from './disciplines.js';
import { labels } from './labels.js';
import { group, load } from './session.js';
test('all preset IDs and English names are unique and stable across locales', () => {
  const en = labels('en'),
    ru = labels('ru');
  assert.equal(Object.keys(byId).length, catalog.length);
  for (const { id, name } of catalog) {
    assert.equal(findKind(name.toLowerCase()), id);
    assert.equal(en.label({ kind: id }), name);
    assert.equal(ru.label({ kind: id }), name);
  }
  assert.equal(ru.label({ name: 'Моя разминка' }), 'Моя разминка');
});
test('search across categories and aliases', () => {
  assert.ok(
    suggestions('popular', 'стримы').some((x) => x.name === 'Spaced Streams'),
  );
  assert.ok(
    suggestions('', 'cross screen').some(
      (x) => x.name === 'Cross-Screen Jumps',
    ),
  );
  assert.ok(suggestions('osu!mania', '').some((x) => x.name === 'Chordjack'));
  assert.equal(suggestions('', '').length, catalog.length);
});
test('saved catalog blocks survive reload and old custom entries share totals', () => {
  const draft = catalog.map((item) => ({ kind: item.id, minutes: 1 }));
  globalThis.localStorage = {
    getItem: () =>
      JSON.stringify({
        draft,
        saved: [{ name: 'test', blocks: draft }],
        history: [],
        lang: 'ru',
      }),
  };
  assert.deepEqual(load().saved[0].blocks, draft);
  const merged = group([
    { name: 'flow aim', spent: 5000, minutes: 1 },
    { kind: 'flow', spent: 1000, minutes: 2 },
  ]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].spent, 6000);
});
