import type { BandReport, Part, Said } from '@/practice/ielts';
import type { Draft, Report } from '@/practice/record';

/** Why an AI call did not work: no connection, no AI set up on the server, not allowed in this country, too many calls, or something else. */
export type Problem = 'offline' | 'off' | 'region' | 'busy' | 'failed';
export class AiError extends Error {
  constructor(public problem: Problem) { super(problem); }
}
export const WHY: Record<Problem, string> = {
  offline: 'No connection. Check your internet and try again.',
  off: 'The AI is taking a break. Please try again later.',
  region: "The AI isn't available in your country yet.",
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
    const code = ((await res.json().catch(() => null)) as { code?: string } | null)?.code;
    throw new AiError(res.status === 429 ? 'busy' : code === 'region' ? 'region' : res.status === 503 || res.status === 404 ? 'off' : 'failed');
  } catch (e) {
    if (e instanceof AiError) throw e;
    throw new AiError(stop.signal.aborted ? 'failed' : 'offline');
  } finally {
    clearTimeout(timer);
  }
}

/** What would stop the AI from answering, asked before a talk or a test. A slow or odd reply is no reason to hold anyone up. */
export async function aiProblem(): Promise<Problem | null> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 8000);
  try {
    const res = await fetch('/api/ready', { signal: stop.signal });
    if (res.status !== 503) return null;
    return ((await res.json()) as { code?: string }).code === 'region' ? 'region' : 'off';
  } catch { return stop.signal.aborted ? null : 'offline'; } finally { clearTimeout(timer); }
}

export type Answer = { audio: { mime: string; data: string } } | { text: string };
export const takeTurn = (d: Draft, answer: Answer) => post<{ heard: string; say: string; end: boolean }>('/api/turn', { ...d, ...answer });
export const getFeedback = (d: Draft) => post<Report>('/api/feedback', d);
export type Sound = { band: number; note: string } | null;
export const hearAnswer = (a: { part: Part; q: string; follow: boolean; audio: { mime: string; data: string } }) => post<{ heard: string; sound: Sound; follow: string }>('/api/ielts-answer', a);
export const markTest = (said: (Said & { sound: Sound })[]) => post<BandReport>('/api/ielts-score', { said });
export const sendReport = (scene: string, text: string) => post<{ ok: true }>('/api/report', { scene, text: text.slice(0, 600) });
