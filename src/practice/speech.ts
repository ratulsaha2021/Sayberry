/* What can be measured is measured here, not judged by the AI. */

/** Sounds and phrases that are almost always filler. "Like", "so" and "well" are left out because they are often real words. */
const FILLERS: [string, RegExp][] = [
  ['um', /\b(?:u+m+|e+r*m+|h+m+)\b/g],
  ['uh', /\b(?:u+h+|e+r+|a+h+)\b/g],
  ['you know', /\byou know\b(?! (?:what|how|why|who|where|when|if|that|the|about))/g],
  ['I mean', /\bi mean\b/g],
  ['basically', /\bbasically\b/g],
  ['actually', /\bactually\b/g],
  ['sort of', /\b(?:sort of|kind of|kinda|sorta)\b/g],
];
export const plain = (text: string) => text.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim();
export const countWords = (text: string) => plain(text).split(' ').filter(Boolean).length;

export function fillers(text: string): { word: string; times: number }[] {
  const t = plain(text);
  return FILLERS.map(([word, find]) => ({ word, times: t.match(find)?.length ?? 0 })).filter((f) => f.times).sort((a, b) => b.times - a.times);
}

/** Too little speech gives a meaningless number, so it returns null. */
export const pace = (words: number, seconds: number) => (seconds >= 8 && words >= 10 ? Math.round((words * 60) / seconds) : null);
/** 110 to 170 words a minute is a comfortable range for conversation. */
export const paceNote = (wpm: number) => (wpm < 110 ? 'A bit slow' : wpm > 170 ? 'A bit fast' : 'Just right');

/**
 * Silences of a second or more inside an answer, from its loudness readings in dB. Silence before the first word and after the last is not counted.
 * Null when the readings do not separate speech from silence, for example in a noisy room.
 */
export function longPauses(levels: { at: number; db: number }[]): number | null {
  if (levels.length < 20) return null;
  levels = levels.map((l) => ({ at: l.at, db: Math.max(-70, l.db) })); // some browsers cut quiet moments to nothing
  const sorted = levels.map((l) => l.db).sort((a, b) => a - b);
  const quiet = sorted[Math.floor(sorted.length * 0.05)], loud = sorted[Math.floor(sorted.length * 0.9)];
  if (loud - quiet < 15) return null;
  const line = quiet + (loud - quiet) * 0.35;
  let n = 0, last: number | null = null;
  for (const { at, db } of levels) {
    if (db < line) continue;
    if (last !== null && at - last >= 1.15) n++; // readings come ten times a second, so a gap looks up to 0.2 s longer than it was
    last = at;
  }
  return n;
}
