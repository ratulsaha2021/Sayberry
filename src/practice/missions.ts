import { countWords, fillers, pace } from './speech.ts';

/* Small goals during a talk. They are checked in code, so they light up the moment you complete them. */
export interface Mission { id: string; label: string; voice?: boolean; done: (text: string, seconds: number) => boolean }

const NUMBER = /\d|\b(?:two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|fifty|hundred|thousand|million|percent|half|twice)\b/i;
export const MISSIONS: Mission[] = [
  { id: 'long', label: '20 seconds', voice: true, done: (_, sec) => sec >= 20 },
  { id: 'clean', label: 'No \u201cum\u201d', voice: true, done: (t, sec) => sec > 0 && countWords(t) >= 15 && !fillers(t).length },
  { id: 'steady', label: 'Steady pace', voice: true, done: (t, sec) => { const p = pace(countWords(t), sec); return p !== null && p >= 110 && p <= 170; } },
  { id: 'ask', label: 'Ask back', done: (t) => t.includes('?') },
  { id: 'why', label: '\u201cBecause\u201d', done: (t) => /\bbecause\b/i.test(t) },
  { id: 'example', label: '\u201cFor example\u201d', done: (t) => /\bfor (?:example|instance)\b/i.test(t) },
  { id: 'number', label: 'A number', done: (t) => NUMBER.test(t) },
];
export const missionLabel = (id: string) => MISSIONS.find((m) => m.id === id)?.label;

/** One for the voice and two for the words. They change every day. */
export function missionsFor(scene: string, now: Date): Mission[] {
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
  const at = day + [...scene].reduce((n, c) => n + c.charCodeAt(0), 0);
  const voice = MISSIONS.filter((m) => m.voice), words = MISSIONS.filter((m) => !m.voice);
  return [voice[at % voice.length], words[at % words.length], words[(at + 1) % words.length]];
}
