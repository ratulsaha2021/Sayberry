import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MISSIONS, missionsFor } from '../src/practice/missions.ts';
import { rank } from '../src/practice/record.ts';

const done = (id: string, text: string, seconds = 0) => MISSIONS.find((m) => m.id === id)!.done(text, seconds);

test('missions are three different ones, stable within a day', () => {
  for (let d = 1; d <= 28; d++) for (const scene of ['job', 'doctor', 'own']) {
    const ids = missionsFor(scene, new Date(2026, 1, d, 9)).map((m) => m.id);
    assert.equal(new Set(ids).size, 3);
    assert.deepEqual(ids, missionsFor(scene, new Date(2026, 1, d, 22)).map((m) => m.id));
  }
});
test('missions light up only when they are really done', () => {
  const fifteen = 'I worked with three teams last year and we finished the new system before the deadline';
  assert.ok(done('clean', fifteen, 8));
  assert.ok(!done('clean', fifteen, 0), 'typed answers do not count as speech');
  assert.ok(!done('clean', `um ${fifteen}`, 8));
  assert.ok(done('long', '', 20) && !done('long', '', 19));
  assert.ok(done('ask', 'And you?') && !done('ask', 'And you.'));
  assert.ok(done('why', 'Because it works') && !done('why', 'It works'));
  assert.ok(done('number', 'about twenty people') && !done('number', 'someone attended'));
});
test('ranks rise with points and end at the top', () => {
  assert.deepEqual([rank(0).level, rank(149).level, rank(150).level], [1, 1, 2]);
  assert.equal(rank(75).part, 0.5);
  const top = rank(99999);
  assert.deepEqual([top.next, top.left, top.part], [null, 0, 1]);
});
