import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CARDS, isMode, makePlan, OPENERS, overall, showBand, TOPICS, type BandReport, type Mode } from '../src/practice/ielts.ts';
import { addTalk, addTest, fresh, measureTest, parseSave, recentTopics, streak } from '../src/practice/record.ts';
import { longPauses } from '../src/practice/speech.ts';
import { AnswerInput, makeExaminer, ScoreInput, soundBand } from '../src/server/examiner.ts';

const parts = (m: Mode, recent: string[] = []) => makePlan(m, recent).steps.map((s) => s.part).join('');
const report = (f: number, v: number, g: number, p: number): BandReport => {
  const m = (band: number) => ({ band, why: 'w', up: 'u' });
  return { marks: { fluency: m(f), vocabulary: m(v), grammar: m(g), pronunciation: m(p) }, summary: 's', fixes: [], plan: [] };
};
const said = (text: string, seconds = 20, pauses: number | null = 1) => ({ part: 1 as const, q: 'q?', text, seconds, pauses });
const taken = (id: string, at: Date, used: string[] = []) => ({ id, at: +at, mode: 'full' as const, complete: true, used, said: [said('Um, I study.')], report: report(6, 6, 6, 7) });

test('each mode has the right parts in the right order', () => {
  for (let i = 0; i < 30; i++) {
    assert.deepEqual([parts('full'), parts('1'), parts('2'), parts('3')], ['111111111' + '22' + '333', '111111111', '22', '333']);
    const { steps } = makePlan('full');
    assert.ok(steps[0].say.includes('examiner') && OPENERS.some((o) => o.ask[0] === steps[0].q));
    assert.equal(new Set(steps.map((s) => s.q)).size, steps.length);
    assert.ok(steps[9].card && !steps[10].card && steps.slice(11).every((s) => s.follow));
    const turn = CARDS.find((c) => c.task === steps[9].card!.task)!;
    assert.ok(steps.slice(11).every((s) => turn.discuss.includes(s.q))); // Part 3 belongs to the Part 2 card
  }
  assert.ok(isMode('full') && !isMode('4') && !isMode(undefined));
});
test('questions are complete and fit what the server accepts', () => {
  const all = [...OPENERS, ...TOPICS, ...CARDS];
  assert.equal(new Set(all.map((x) => x.id)).size, all.length);
  for (const t of [...OPENERS, ...TOPICS]) assert.equal(new Set(t.ask).size, 4);
  for (const c of CARDS) { assert.deepEqual([c.points.length, new Set(c.discuss).size], [3, 4]); assert.ok(c.last.startsWith('and explain')); }
  for (let i = 0; i < 200; i++) for (const s of makePlan('full').steps) assert.ok(s.q.length <= 500 && s.q.length > 10);
});
test('recent topics wait until the others have been used', () => {
  let save = fresh();
  const cards: string[] = [];
  for (let i = 0; i < CARDS.length && i < 12; i++) {
    const { used } = makePlan('full', recentTopics(save));
    cards.push(used.at(-1)!);
    save = addTest(save, taken(`t${i}`, new Date(2026, 11, 1 + i), used));
  }
  assert.equal(new Set(cards).size, cards.length);
  const all = CARDS.map((c) => c.id); // everything was used: take the oldest
  assert.equal(makePlan('2', all).used[0], all.at(-1));
});
test('the band is the plain average, rounded down to a half', () => {
  assert.deepEqual([report(6, 6, 6, 6), report(6, 6, 6, 7), report(6, 6, 7, 7), report(6, 7, 7, 7), report(9, 9, 9, 9)].map((r) => showBand(overall(r))), ['6.0', '6.0', '6.5', '6.5', '9.0']);
});
test('tests are saved next to talks, count for the streak, and old saves still open', () => {
  const day = new Date(2026, 11, 24, 10);
  const save = addTest(addTest(fresh(), taken('a', day)), taken('a', day));
  assert.deepEqual([save.tests.length, streak(save, day)], [1, 1]);
  assert.deepEqual(parseSave(JSON.stringify(save)), save);
  const old = addTalk(fresh(), { id: 'x', at: +day, scene: 'job', level: 1, lines: [], words: 0, seconds: 0, won: [], report: { scores: { clear: 3, answers: 3, tone: 3, english: 3 }, summary: '', good: [], fixes: [], next: '' } });
  const { tests: _, points: __, ...before } = old; // saved before IELTS practice and points existed
  assert.deepEqual(parseSave(JSON.stringify(before)), old);
});
test('pace, fillers and pauses over a whole test', () => {
  const words = 'I study at a big school in my town';
  const m = measureTest({ said: [said(`Um, ${words}`, 5, 2), said(words, 4, null), said('', 0, null)] });
  assert.deepEqual([m.words, m.wpm, m.fillerCount, m.pauses], [19, 127, 1, 2]);
  assert.equal(measureTest({ said: [said('Hello', 3, null)] }).pauses, null);
});
test('long pauses are counted only between words', () => {
  const talk = (marks: string) => [...marks].map((c, i) => ({ at: i / 10, db: c === '#' ? -20 : c === '.' ? -58 : -160 }));
  const on = '#'.repeat(20);
  assert.equal(longPauses(talk('.'.repeat(15) + on + '.'.repeat(6) + on + '.'.repeat(14) + on + '.'.repeat(30))), 1);
  assert.equal(longPauses(talk(on + ' '.repeat(12) + on + '.'.repeat(12) + on)), 2);
  assert.equal(longPauses(talk(on + '.'.repeat(9) + on + '.'.repeat(9) + on)), 0); // an ordinary gap between sentences
  assert.equal(longPauses(talk('#'.repeat(80))), null); // no quiet moment to compare with
  assert.equal(longPauses(talk('#.#')), null);
});

const audio = { mime: 'audio/webm' as const, data: 'QUJD'.repeat(50) };
const mark = (band: number) => ({ why: 'Because **this**.', band, up: 'Do that.' });
const marked = { fluency: mark(6), vocabulary: mark(5), grammar: mark(5), pronunciation: { why: 'Clear.', up: 'Stress.' }, summary: 'Good.', fixes: [{ said: 'He teach me', better: 'He taught me', why: 'Past.' }, { said: 'never said this', better: 'x', why: 'y' }], plan: ['a', 'b', 'c', 'd'] };
const ask = (reply: unknown) => { const seen: { system: string; text: string }[] = []; return { seen, ai: makeExaminer(async (q) => { seen.push(q); return JSON.stringify(reply); }) }; };
const row = (text: string, seconds: number, band: number | null) => ({ part: 2 as const, q: 'Describe it.', text, seconds, pauses: 2, sound: band === null ? null : { band, note: 'Clear.' } });

test('an answer is written down and heard, and only the discussion gets a follow-up', async () => {
  const heard = { speech: 'clear', heard: 'Yes,  um, I do', note: 'Clear.', band: 6, follow: 'Why is that?' };
  const a = ask(heard);
  assert.deepEqual(await a.ai.listen({ part: 3, q: 'Are gifts useful?', follow: true, audio }), { heard: 'Yes, um, I do', sound: { band: 6, note: 'Clear.' }, follow: 'Why is that?' });
  assert.equal((await a.ai.listen({ part: 1, q: 'Q?', follow: false, audio })).follow, '');
  assert.equal(a.seen.length, 3); // two for the discussion, one for Part 1
  assert.ok(!JSON.stringify(a.seen[0]).includes('gifts')); // seeing the question makes the AI invent answers for silence
  assert.ok(a.seen[1].text.includes('gifts') && a.seen[1].text.includes('Yes, um, I do'));
});
test('an answer is kept when only the follow-up fails', async () => {
  let n = 0;
  const ai = makeExaminer(async () => { if (n++) throw new Error('busy'); return JSON.stringify({ speech: 'clear', heard: 'Yes', note: 'Clear.', band: 6 }); });
  assert.deepEqual(await ai.listen({ part: 3, q: 'Q?', follow: true, audio }), { heard: 'Yes', sound: { band: 6, note: 'Clear.' }, follow: '' });
});
test('silence never becomes an answer, even if the AI invents one', async () => {
  const { ai } = ask({ speech: 'none', heard: 'Yes I like music very much', note: 'Clear.', band: 7, follow: 'Why?' });
  assert.deepEqual(await ai.listen({ part: 3, q: 'Q?', follow: true, audio }), { heard: '', sound: null, follow: '' });
});
test('pronunciation comes from the recordings, and long answers count for more', async () => {
  const rows = [row('He teach me.', 60, 7), row('Yes.', 5, 3), row('', 0, null)];
  assert.equal(soundBand(rows), 7);
  const { ai, seen } = ask(marked);
  const r = await ai.mark({ said: rows });
  assert.deepEqual(Object.values(r.marks).map((m) => m.band), [6, 5, 5, 7]);
  assert.deepEqual([r.fixes.map((f) => f.said), r.plan.length, r.marks.fluency.why], [['He teach me'], 3, 'Because this.']);
  assert.ok(seen[0].text.includes('(no answer)') && seen[0].text.includes('2 pauses') && seen[0].text.includes('band 7'));
});
test('bad IELTS input is refused', () => {
  const good = { said: [row('Hello there.', 5, 6)] };
  assert.ok(ScoreInput.safeParse(good).success);
  for (const bad of [{ said: [] }, { said: [row('', 0, null)] }, { said: [row('Hello', 5, 10)] }, { said: Array(18).fill(good.said[0]) }, { said: [row('x'.repeat(4001), 5, 6)] }]) assert.ok(!ScoreInput.safeParse(bad).success);
  assert.ok(!AnswerInput.safeParse({ part: 4, q: 'x', follow: false, audio }).success);
  assert.ok(!AnswerInput.safeParse({ part: 1, q: 'x', follow: false }).success);
});
