import { z } from 'zod';

export interface Media { mime: string; data: string }
/** One question to the AI. `audio` is base64. The answer is JSON text, not yet checked. */
export type Ask = (q: { system: string; text: string; audio?: Media; schema: z.ZodType }) => Promise<string>;

/** Why an AI call failed, as the status and code the app is given. */
export class AiProblem extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, detail = code) {
    super(detail);
    this.status = status;
    this.code = code;
  }
}
const noAnswer = (why: string) => new AiProblem(502, 'no_answer', why);
const pause = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

/** Google Gemini over plain HTTP. It has a free tier and understands speech directly. */
export function gemini(): Ask {
  const key = process.env.GEMINI_API_KEY?.trim();
  // The free models are often overloaded for a moment, so tries take turns between two of them.
  const models = [process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite', process.env.GEMINI_BACKUP_MODEL || 'gemini-3.1-flash-lite'];
  const waits = [0, 300, 1500];
  const perTry = Number(process.env.GEMINI_TRY_MS ?? 16_000);
  const base = process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com';
  return async ({ system, text, audio, schema }) => {
    if (!key) throw new AiProblem(503, 'no_ai', 'GEMINI_API_KEY is not set');
    const { $schema: _, ...shape } = z.toJSONSchema(schema);
    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [...(audio ? [{ inlineData: { mimeType: audio.mime, data: audio.data } }] : []), { text }] }],
      generationConfig: {
        maxOutputTokens: 4000,
        thinkingConfig: { thinkingLevel: 'LOW' },
        responseFormat: { text: { mimeType: 'APPLICATION_JSON', schema: shape } },
      },
      store: false,
    });
    const giveUp = Date.now() + 45_000; // for all tries together; the app itself stops waiting after 60 seconds
    const send = (model: string) => fetch(`${base}/v1beta/models/${model}:generateContent`, {
      method: 'POST', body, headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, signal: AbortSignal.timeout(perTry),
    }).then(async (r) => ({ ok: r.ok, status: r.status, data: await r.json().catch((e) => { if (e.name === 'TimeoutError') throw e; return null; }) }));

    let res: Awaited<ReturnType<typeof send>> | undefined;
    let lost = '';
    for (const [i, wait] of waits.entries()) {
      if (i && Date.now() + wait + perTry > giveUp) break;
      await pause(wait);
      try { res = await send(models[i % 2]); } catch (e) { res = undefined; lost = String(e); }
      if (res && res.status < 500 && res.status !== 429) break; // each model has its own free allowance
    }
    if (!res) throw new AiProblem(502, 'unreachable', lost);
    const { data } = res;
    if (!res.ok) {
      const why = `Gemini ${res.status}: ${data?.error?.message ?? 'no details'}`;
      const badKey = res.status === 401 || res.status === 403 || data?.error?.details?.some((d: { reason?: string }) => d.reason === 'API_KEY_INVALID');
      if (badKey) throw new AiProblem(503, 'no_ai', why);
      if (res.status === 429 || res.status === 503) throw new AiProblem(429, 'busy', why);
      throw new AiProblem(502, 'ai_error', why);
    }
    const answer = data?.candidates?.[0];
    if (answer?.finishReason !== 'STOP') throw noAnswer(`stopped: ${answer?.finishReason ?? data?.promptFeedback?.blockReason ?? 'empty'}`);
    return (answer.content?.parts ?? []).filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text ?? '').join('');
  };
}

export const parseAnswer = <T extends z.ZodType>(schema: T, text: string): z.infer<T> => {
  let raw: unknown = null;
  try { raw = JSON.parse(text); } catch { /* reported below */ }
  const answer = schema.safeParse(raw);
  if (!answer.success) throw noAnswer('the reply did not fit the format');
  return answer.data;
};
