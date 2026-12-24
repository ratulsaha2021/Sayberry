import type { BandReport, Part, Said } from '@/practice/ielts';
import type { Draft, Report } from '@/practice/record';

/** Why an AI call did not work: `off` means there is no AI to reach, `busy` means try again later. */
export type Problem = 'off' | 'busy' | 'failed';
export class AiError extends Error {
  constructor(public problem: Problem) { super(problem); }
}
export const WHY: Record<Problem, string> = {
  off: "Can't reach the AI. Check your internet. It may also be off in your country.",
  busy: 'Too busy right now. Try again in a minute.',
  failed: "That didn't go through. Try again.",
};

async function post<T>(path: string, body: unknown): Promise<T> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 60_000);
  try {
    // Relative addresses go to the dev server, or to the `origin` set for expo-router in app.json.
    const res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: stop.signal });
    if (res.ok) return (await res.json()) as T;
    throw new AiError(res.status === 429 ? 'busy' : res.status === 503 || res.status === 404 ? 'off' : 'failed');
  } catch (e) {
    if (e instanceof AiError) throw e;
    throw new AiError(stop.signal.aborted ? 'failed' : 'off');
  } finally {
    clearTimeout(timer);
  }
}

export type Answer = { audio: { mime: string; data: string } } | { text: string };
export const takeTurn = (d: Draft, answer: Answer) => post<{ heard: string; say: string; end: boolean }>('/api/turn', { ...d, ...answer });
export const getFeedback = (d: Draft) => post<Report>('/api/feedback', d);
export type Sound = { band: number; note: string } | null;
export const hearAnswer = (a: { part: Part; q: string; follow: boolean; audio: { mime: string; data: string } }) => post<{ heard: string; sound: Sound; follow: string }>('/api/ielts-answer', a);
export const markTest = (said: (Said & { sound: Sound })[]) => post<BandReport>('/api/ielts-score', { said });
export const sendReport = (scene: string, text: string) => post<{ ok: true }>('/api/report', { scene, text: text.slice(0, 600) });
