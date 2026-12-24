import { z } from 'zod';
import { makeLimiter } from './limits.ts';
import { visitor } from './visitor.ts';

const ReportInput = z.object({ scene: z.string().min(1).max(40), text: z.string().min(1).max(600) });
const allow = makeLimiter(10, 200);

/** Someone flagged words the AI wrote. It goes to the server log: Vercel dashboard, sayberry, Logs, search "USER REPORT". The free plan keeps logs for one hour. */
export async function report(req: Request) {
  const input = ReportInput.safeParse(await req.json().catch(() => null));
  if (!input.success) return Response.json({ code: 'bad_request' }, { status: 400 });
  if (!allow(visitor(req))) return Response.json({ code: 'limit' }, { status: 429 });
  console.log('USER REPORT', JSON.stringify(input.data));
  return Response.json({ ok: true });
}
