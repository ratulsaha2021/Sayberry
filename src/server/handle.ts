import type { z } from 'zod';
import { AiProblem, gemini, type Ask } from './ai.ts';
import { makeCoach } from './coach.ts';
import { makeExaminer } from './examiner.ts';
import { makeLimiter } from './limits.ts';
import { aiAllowedHere, visitor } from './visitor.ts';

const makeAll = (ask: Ask) => ({ ...makeCoach(ask), ...makeExaminer(ask) });
type Coach = ReturnType<typeof makeAll>;
/* One talk is up to 7 requests: 6 answers and the feedback. A full IELTS test is up to 18: 17 answers and the marking. Three of those ask the AI twice. */
const allow = makeLimiter(Number(process.env.AI_CALLS_PER_HOUR ?? 60), Number(process.env.AI_CALLS_PER_DAY ?? 450));
let coach: Coach | undefined;
const fail = (status: number, code: string) => Response.json({ code }, { status });

/** Whether the AI could answer this visitor. Costs no AI call. */
export const ready = (req: Request) => (!aiAllowedHere(req, 'gemini') ? fail(503, 'region') : process.env.GEMINI_API_KEY?.trim() ? Response.json({ ok: true }, { headers: { 'cache-control': 'no-store' } }) : fail(503, 'no_ai'));

/** One AI route: check the input, check the limits, ask, and turn every failure into a plain code. */
export async function handle<S extends z.ZodType>(req: Request, schema: S, run: (c: Coach, input: z.infer<S>) => Promise<unknown>) {
  const input = schema.safeParse(await req.json().catch(() => null));
  if (!input.success) return fail(400, 'bad_request');
  if (!aiAllowedHere(req, 'gemini')) return fail(503, 'region');
  if (!allow(visitor(req))) return fail(429, 'limit');
  try {
    coach ??= makeAll(gemini());
    return Response.json(await run(coach, input.data));
  } catch (e) {
    if (e instanceof AiProblem) { console.warn('AI:', e.message); return fail(e.status, e.code); }
    console.error(e);
    return fail(500, 'error');
  }
}
