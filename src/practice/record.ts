import { z } from 'zod';
import { IeltsTest } from './ielts.ts';
import { fillers, pace, countWords } from './speech.ts';
import { sceneOfDay, type Level, type Line } from './scenes.ts';

const score = z.number().int().min(1).max(5);
export const Report = z.object({
  scores: z.object({ clear: score, answers: score, tone: score, english: score }),
  summary: z.string(),
  good: z.array(z.string()),
  fixes: z.array(z.object({ said: z.string(), better: z.string(), why: z.string() })),
  next: z.string(),
});
export type Report = z.infer<typeof Report>;
export const SCORE_NAMES: Record<keyof Report['scores'], string> = { clear: 'Clear', answers: 'On point', tone: 'Tone', english: 'English' };
/** 1 to 5 stars on four things, shown out of 100. */
export const total = (r: Report) => { const v = Object.values(r.scores); return Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 20); };

const Talk = z.object({
  id: z.string(), at: z.number(), scene: z.string(), level: z.number(),
  lines: z.array(z.object({ by: z.enum(['them', 'you']), text: z.string() })),
  /** Words and seconds of spoken answers only. Typed answers have no pace. */
  words: z.number(), seconds: z.number(),
  /** Missions completed. */
  won: z.array(z.string()).default([]),
  report: Report,
});
export type Talk = z.infer<typeof Talk>;
const Save = z.object({ v: z.literal(1), sound: z.boolean(), days: z.array(z.string()), talks: z.array(Talk), tests: z.array(IeltsTest).default([]), points: z.number().optional() });
export type Save = z.infer<typeof Save> & { points: number };
export const fresh = (): Save => ({ v: 1, sound: true, days: [], talks: [], tests: [], points: 0 });
export function parseSave(raw: string | null): Save {
  try {
    const s = Save.safeParse(JSON.parse(raw ?? ''));
    if (!s.success) return fresh();
    const { talks, tests } = s.data; // saves from before points existed get the points they would have earned
    return { ...s.data, points: s.data.points ?? talks.reduce((n, t) => n + worth(t), 0) + tests.reduce((n, t) => n + testWorth(t), 0) };
  } catch { return fresh(); }
}

const worth = (t: Talk) => total(t.report) + 20 * t.won.length;
const testWorth = (t: IeltsTest) => (t.mode === 'full' && t.complete ? 200 : 60);
export const DAILY_POINTS = 30;
/** The first talk in today's scene earns extra. */
export const dailyDone = (s: Save, now: Date) => s.talks.some((t) => t.scene === sceneOfDay(now).id && dayKey(new Date(t.at)) === dayKey(now));
export const earned = (before: Save, t: Talk) => worth(t) + (t.scene === sceneOfDay(new Date(t.at)).id && !dailyDone(before, new Date(t.at)) ? DAILY_POINTS : 0);

const LEVELS: [string, number][] = [['Whisper', 0], ['Murmur', 150], ['Clear Voice', 450], ['Storyteller', 1000], ['Presenter', 2000], ['Orator', 3500], ['Headliner', 6000]];
/** Your rank, and how far you are to the next one. */
export function rank(points: number) {
  const i = LEVELS.findLastIndex(([, from]) => points >= from);
  const [name, from] = LEVELS[i], next = LEVELS[i + 1];
  return { level: i + 1, name, next: next?.[0] ?? null, left: next ? next[1] - points : 0, part: next ? (points - from) / (next[1] - from) : 1 };
}

export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const KEEP = 40;
const practised = (days: string[], at: number) => { const day = dayKey(new Date(at)); return days.includes(day) ? days : [...days, day].slice(-400); };
export function addTalk(s: Save, talk: Talk): Save {
  if (s.talks.some((t) => t.id === talk.id)) return s;
  return { ...s, points: s.points + earned(s, talk), days: practised(s.days, talk.at), talks: [talk, ...s.talks].slice(0, KEEP) };
}
export function addTest(s: Save, test: IeltsTest): Save {
  if (s.tests.some((t) => t.id === test.id)) return s;
  return { ...s, points: s.points + testWorth(test), days: practised(s.days, test.at), tests: [test, ...s.tests].slice(0, KEEP) };
}
/** Topics of the last tests, newest first. */
export const recentTopics = (s: Save) => s.tests.slice(0, 12).flatMap((t) => t.used);
/** Days in a row with a talk or a test. Today still counts as open until midnight. */
export function streak(s: Save, now: Date): number {
  const days = new Set(s.days);
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export const bestFor = (s: Save, scene: string) => s.talks.filter((t) => t.scene === scene).reduce<number | null>((b, t) => Math.max(b ?? 0, total(t.report)), null);

/** Numbers for the result screen. */
export const measure = (t: Pick<Talk, 'lines' | 'words' | 'seconds'>) => count(t.lines.filter((l) => l.by === 'you').map((l) => l.text).join('\n'), t.words, t.seconds);
export const measureTest = (t: Pick<IeltsTest, 'said'>) => {
  const mine = t.said.map((x) => x.text).join('\n');
  const heard = t.said.filter((x) => x.pauses !== null);
  return { ...count(mine, countWords(mine), t.said.reduce((a, x) => a + (x.text ? x.seconds : 0), 0)), pauses: heard.length ? heard.reduce((a, x) => a + x.pauses!, 0) : null };
};
function count(mine: string, words: number, seconds: number) {
  const found = fillers(mine);
  return { wpm: pace(words, seconds), fillers: found, fillerCount: found.reduce((a, f) => a + f.times, 0), words: countWords(mine) };
}
export type Draft = { scene: string; level: Level; about: string; lines: Line[] };
