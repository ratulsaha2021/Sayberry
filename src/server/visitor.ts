/** Set by the hosting service. X-Forwarded-For is not used because a visitor can fake it. */
export const visitor = (req: Request) => req.headers.get('x-real-ip')?.trim() || 'local';

/* Google's terms do not allow free Gemini use for people in the EEA, UK or Switzerland.
 * The app tells them the AI is not available there. Clear this list after moving to a paid plan. */
const NO_FREE_GEMINI = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' '));
/** Where the hosting service says the visitor is: Vercel's header, then Expo's. A visitor can send the one the host does not set, so either is enough to say no. */
const COUNTRY = ['x-vercel-ip-country', 'eas-ip-country'];
export const aiAllowedHere = (req: Request, provider: string) => provider !== 'gemini' || !COUNTRY.some((h) => NO_FREE_GEMINI.has((req.headers.get(h) ?? '').toUpperCase()));
