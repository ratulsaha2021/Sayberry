/**
 * Spending guard: so many calls per visitor per hour, and so many in total per day.
 * Counts live in this process's memory, so they reset on restart and are not shared between servers.
 * Before a public launch, move them to a shared store and count per signed-in player.
 */
export function makeLimiter(perHour: number, perDay: number) {
  let day = -1, total = 0;
  const seen = new Map<string, number[]>();
  return (who: string, now = Date.now()): boolean => {
    const today = Math.floor(now / 864e5);
    if (today !== day) { day = today; total = 0; seen.clear(); }
    const recent = (seen.get(who) ?? []).filter((t) => now - t < 36e5);
    if (total >= perDay || recent.length >= perHour) return false;
    recent.push(now);
    seen.set(who, recent);
    total++;
    return true;
  };
}
