import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addTalk, bestFor, dayKey, fresh, measure, parseSave, streak, total, type Talk } from '../src/practice/record.ts';
import { findScene, OWN, SCENES, sceneOfDay } from '../src/practice/scenes.ts';
import { countWords, fillers, pace } from '../src/practice/speech.ts';

const report = { scores: { clear: 4, answers: 3, tone: 5, english: 4 }, summary: 's', good: ['g'], fixes: [], next: 'n' };
const talk = (id: string, at: Date, scene = 'job'): Talk => ({ id, at: +at, scene, level: 1, lines: [{ by: 'them', text: 'um um' }, { by: 'you', text: 'Um, I worked, uh, on speech.' }], words: 6, seconds: 5, won: [], report });

test('fillers are counted, real words are not', () => {
  assert.deepEqual(fillers('Um, so I, um, basically built it. Uh, it was kind of hard, you know?'), [
    { word: 'um', times: 2 }, { word: 'uh', times: 1 }, { word: 'you know', times: 1 }, { word: 'basically', times: 1 }, { word: 'sort of', times: 1 }]);
  assert.deepEqual(fillers('Do you know what I like? The number of errors in her umbrella factory. Do you know how it works?'), []);
});
test('words and pace', () => {
  assert.equal(countWords("I don’t know — it's 3.5 metres, okay?"), 8);
  assert.equal(pace(60, 30), 120);
  assert.equal(pace(5, 30), null);
  assert.equal(pace(30, 3), null);
});
test('only the learner’s own words are measured', () => {
  const m = measure(talk('a', new Date()));
  assert.deepEqual([m.fillerCount, m.words, m.wpm], [2, 6, null]);
});
test('total, best score and no double saving', () => {
  assert.equal(total(report), 80);
  const now = new Date(2026, 11, 24, 10);
  let s = addTalk(fresh(), talk('a', now));
  s = addTalk(s, talk('a', now));
  assert.equal(s.talks.length, 1);
  assert.deepEqual([bestFor(s, 'job'), bestFor(s, 'raise')], [80, null]);
  for (let i = 0; i < 60; i++) s = addTalk(s, talk(`x${i}`, now));
  assert.deepEqual([s.talks.length, s.talks[0].id, s.days.length], [40, 'x59', 1]);
});
test('streak survives until the end of the next day', () => {
  let s = fresh();
  for (const d of [20, 22, 23]) s = addTalk(s, talk(`d${d}`, new Date(2026, 11, d, 23, 50)));
  assert.equal(streak(s, new Date(2026, 11, 23, 23, 55)), 2);
  assert.equal(streak(s, new Date(2026, 11, 24, 0, 5)), 2);
  assert.equal(streak(s, new Date(2026, 11, 25, 0, 5)), 0);
  assert.equal(dayKey(new Date(2026, 0, 5)), '2026-01-05');
});
test('a damaged save starts fresh and a good one survives', () => {
  for (const bad of [null, '', '{', '{"v":2}', '[]']) assert.deepEqual(parseSave(bad), fresh());
  const s = addTalk(fresh(), talk('a', new Date(2026, 11, 24)));
  assert.deepEqual(parseSave(JSON.stringify(s)), s);
});
test('scenes are complete and every one comes round as the daily scene', () => {
  assert.equal(new Set([...SCENES, OWN].map((s) => s.id)).size, SCENES.length + 1);
  for (const s of [...SCENES, OWN]) { assert.equal(findScene(s.id), s); for (const v of Object.values(s)) assert.ok(v.length); }
  assert.equal(new Set(SCENES.map((_, i) => sceneOfDay(new Date(2026, 11, 1 + i, 23)).id)).size, SCENES.length);
});
