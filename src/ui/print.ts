/* A voiceprint: closed curves around a circle, bent by a few waves. The same name always gives the same figure. */

/** A small repeatable random source. */
export function seeded(name: string) {
  let h = 2166136261;
  for (const c of name) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** SVG paths inside a 200 by 200 box, from the outermost curve to the innermost. */
export function printPaths(name: string, layers: number, points = 150): string[] {
  const r = seeded(name);
  const waves = [
    { k: 3 + Math.floor(r() * 3), size: 0.07 + r() * 0.05, at: r() * 6.28, turn: 0.1 + r() * 0.12 },
    { k: 6 + Math.floor(r() * 4), size: 0.03 + r() * 0.035, at: r() * 6.28, turn: -0.16 - r() * 0.12 },
    { k: 11 + Math.floor(r() * 7), size: 0.008 + r() * 0.012, at: r() * 6.28, turn: 0.3 },
  ];
  return Array.from({ length: layers }, (_, n) => {
    const base = 84 - (n / Math.max(1, layers - 1)) * 36;
    let d = '';
    for (let i = 0; i < points; i++) {
      const t = (i / points) * Math.PI * 2;
      const out = base * waves.reduce((sum, w) => sum + w.size * Math.cos(w.k * t + w.at + n * w.turn), 1);
      d += `${i ? 'L' : 'M'}${(100 + out * Math.cos(t)).toFixed(1)} ${(100 + out * Math.sin(t)).toFixed(1)}`;
    }
    return `${d}Z`;
  });
}

/** A soft round body with a radius of about 58 in the same 200 by 200 box, centred on 100, 104. */
export function bodyPath(name: string, wide = 1, tall = 1): string {
  const r = seeded(`${name}-body`);
  const waves = [{ k: 2, size: 0.02 + r() * 0.02, at: r() * 6.28 }, { k: 3, size: 0.018 + r() * 0.022, at: r() * 6.28 }, { k: 5, size: 0.006 + r() * 0.008, at: r() * 6.28 }];
  let d = '';
  for (let i = 0; i < 80; i++) {
    const t = (i / 80) * Math.PI * 2;
    const out = 58 * waves.reduce((sum, w) => sum + w.size * Math.cos(w.k * t + w.at), 1);
    // A little squarer than a circle, and heavier at the bottom, so it sits.
    const c = Math.cos(t), s = Math.sin(t), soft = 1 / (Math.abs(c) ** 2.35 + Math.abs(s) ** 2.35) ** (1 / 2.35);
    d += `${i ? 'L' : 'M'}${(100 + out * soft * c * wide * (1 + 0.05 * s)).toFixed(1)} ${(104 + out * soft * s * tall).toFixed(1)}`;
  }
  return `${d}Z`;
}
