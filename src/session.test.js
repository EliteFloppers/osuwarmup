import test from 'node:test';
import assert from 'node:assert/strict';
import {
  start,
  advance,
  starter,
  group,
  actual,
  sum,
  load,
} from './session.js';
test('late update crosses boundaries and caps elapsed', () => {
  const s = start([...starter(), ...starter()], 0);
  const a = advance(s, 2100123);
  assert.equal(a.index, 2);
  assert.equal(a.blocks[2].spent, 123);
  const end = advance(a, 9999999);
  assert.equal(end.early, false);
  assert.equal(sum(end.blocks, actual), 4200000);
  assert.equal(group(end.blocks)[0].spent, 2400000);
});
test('pause, skip and end count only active milliseconds', () => {
  let s = advance(start(starter(), 100), 1521, 'pause');
  s = advance(s, 300000, 'skip');
  assert.equal(s.stamp, null);
  s = advance(s, 400000, 'resume');
  s = advance(s, 403000, 'end');
  assert.deepEqual(s.blocks.map(actual), [1421, 3000]);
  assert.ok(s.early);
});
test('skip at a boundary does not skip the following block', () => {
  const s = advance(start(starter(), 0), 1200000, 'skip');
  assert.equal(s.index, 1);
  assert.equal(advance(s, 1200001, 'skip').early, true);
});
test('reload never adds offline time', () => {
  const active = advance(start(starter(), 0), 1234);
  globalThis.localStorage = {
    getItem: () =>
      JSON.stringify({ lang: 'ru', draft: [], saved: [], history: [], active }),
  };
  assert.equal(advance(load().active, 999999).blocks[0].spent, 1234);
});
