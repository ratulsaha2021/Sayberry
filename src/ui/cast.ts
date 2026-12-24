import { bodyPath } from './print.ts';

/* The characters. All of them share one body, face and pair of hands. What they wear makes them who they are. */
interface Look {
  wide?: number; tall?: number;
  /** Behind the body, clipped to the body, and in front of the face. A, B and D are the lights and the deep colour of the mood. */
  back?: string; on?: string; front?: string;
}
const glasses = (rim: string, r = 15) => `<g fill="#ffffff" fill-opacity=".16" stroke="${rim}" stroke-width="3.500"><circle cx="79" cy="98" r="${r}"/><circle cx="121" cy="98" r="${r}"/></g><path d="M${79 + r} 96Q100 91 ${121 - r} 96" fill="none" stroke="${rim}" stroke-width="3.500"/>`;

const LOOKS: Record<string, Look> = {
  // Berry, the one the app is named after: leaves on top and seeds.
  own: {
    on: '<g fill="#ffe7ad" fill-opacity=".8"><ellipse cx="58" cy="80" rx="2.600" ry="4"/><ellipse cx="142" cy="80" rx="2.600" ry="4"/><ellipse cx="46" cy="102" rx="2.600" ry="4"/><ellipse cx="154" cy="102" rx="2.600" ry="4"/><ellipse cx="56" cy="138" rx="2.600" ry="4"/><ellipse cx="144" cy="138" rx="2.600" ry="4"/><ellipse cx="76" cy="150" rx="2.600" ry="4"/><ellipse cx="124" cy="150" rx="2.600" ry="4"/><ellipse cx="100" cy="157" rx="2.600" ry="4"/></g>',
    front: '<path d="M100 50Q97 33 108 23" fill="none" stroke="#2f9a58" stroke-width="7" stroke-linecap="round"/><g stroke-width="4" stroke-linejoin="round"><path d="M100 48Q74 28 50 50Q70 68 100 48ZM100 48Q126 28 150 50Q130 68 100 48Z" fill="#37a862" stroke="#37a862"/><path d="M100 46Q74 52 74 72Q94 70 100 46ZM100 46Q126 52 126 72Q106 70 100 46Z" fill="#63d183" stroke="#63d183"/></g>',
  },
  ielts: {
    tall: 1.04,
    on: '<path d="M30 40H170V74Q134 60 100 62T30 82Z" fill="#2a0a06"/>',
    front: '<circle cx="121" cy="98" r="15" fill="#ffffff" fill-opacity=".18" stroke="#ffe9b8" stroke-width="3.500"/><path d="M135 104Q142 126 134 146" fill="none" stroke="#ffe9b8" stroke-width="1.800"/><path d="M100 155L80 145V166ZM100 155L120 145V166Z" fill="#ffe9b8" stroke="#ffe9b8" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="155" r="5" fill="#2a0a06"/>',
  },
  job: {
    back: '<circle cx="100" cy="38" r="17" fill="#0a2529"/><path d="M86 47Q100 53 114 47" fill="none" stroke="A" stroke-width="4" stroke-linecap="round"/>',
    on: '<path d="M30 40H170V92Q150 66 112 64Q74 66 60 92L30 104Z" fill="#0a2529"/>',
    front: '<circle cx="46" cy="124" r="5" fill="A"/><circle cx="154" cy="124" r="5" fill="A"/>',
  },
  research: {
    back: '<g fill="#eef6ff"><circle cx="44" cy="78" r="15"/><circle cx="38" cy="94" r="12"/><circle cx="156" cy="78" r="15"/><circle cx="162" cy="94" r="12"/></g>',
    front: `${glasses('#0c1a3a')}<path d="M100 113Q88 107 78 116Q90 122 100 117Q110 122 122 116Q112 107 100 113Z" fill="#eef6ff"/><path d="M100 28L150 45L100 62L50 45Z" fill="#0c1a3a" stroke="#0c1a3a" stroke-width="4" stroke-linejoin="round"/><path d="M144 46V68" stroke="A" stroke-width="3" stroke-linecap="round"/><circle cx="144" cy="71" r="5" fill="A"/>`,
  },
  raise: {
    tall: 1.05,
    on: '<path d="M30 40H170V84Q152 74 146 62Q110 74 76 62Q58 66 50 86L30 90Z" fill="#0b2419"/>',
    front: '<path d="M70 82L88 80M112 80L130 82" stroke="#0b2419" stroke-width="4" stroke-linecap="round"/><path d="M93 143H107L104 152L111 174L100 184L89 174L96 152Z" fill="A" stroke="A" stroke-width="3" stroke-linejoin="round"/><path d="M95 160L108 166" stroke="#0b2419" stroke-width="3"/>',
  },
  explain: {
    back: '<path d="M100 38C52 36 34 78 38 122Q38 158 62 160H138Q162 158 162 122C166 78 148 36 100 38Z" fill="#26091f"/>',
    on: '<path d="M30 40H170V86Q128 88 100 58Q72 88 30 90Z" fill="#26091f"/>',
    front: '<path d="M45 124L49 133L45 142L41 133ZM155 124L159 133L155 142L151 133Z" fill="#ffe9a8"/>',
  },
  doctor: {
    on: '<path d="M30 58Q100 48 170 58V72Q100 62 30 72Z" fill="#ffffff"/>',
    front: '<circle cx="100" cy="58" r="14" fill="#dff7f4" stroke="#ffffff" stroke-width="4"/><circle cx="100" cy="58" r="4" fill="#2f9fc4"/><path d="M66 146Q72 174 98 172Q120 170 126 150" fill="none" stroke="#06282c" stroke-width="5" stroke-linecap="round"/><circle cx="127" cy="147" r="8" fill="#eafffb" stroke="#06282c" stroke-width="3.500"/>',
  },
  smalltalk: {
    wide: 1.05, tall: 0.97,
    front: '<path d="M78 53Q104 40 126 58L116 16Z" fill="#ffe08a" stroke="#ffe08a" stroke-width="5" stroke-linejoin="round"/><path d="M89 41L120 34M84 49L123 45" stroke="#ff5d73" stroke-width="5" stroke-linecap="round"/><circle cx="116" cy="13" r="8" fill="#ffffff"/>',
  },
  refund: {
    back: '<path d="M44 100C40 28 160 28 156 100" fill="none" stroke="#121a2b" stroke-width="9"/>',
    on: '<path d="M30 40H170V74Q140 58 92 66Q60 70 54 92L30 96Z" fill="#121a2b"/>',
    front: '<rect x="32" y="86" width="19" height="34" rx="9" fill="#121a2b"/><rect x="149" y="86" width="19" height="34" rx="9" fill="#121a2b"/><path d="M42 118Q46 142 76 137" fill="none" stroke="#121a2b" stroke-width="4.500" stroke-linecap="round"/><circle cx="78" cy="136" r="5.500" fill="A"/>',
  },
  sayno: {
    back: '<path d="M100 34C54 32 32 66 36 104L30 134L58 128H142L170 134L164 104C168 66 146 32 100 34Z" fill="#23060b" stroke="#23060b" stroke-width="4" stroke-linejoin="round"/>',
    on: '<path d="M30 40H170V80L152 74L140 82L124 68L108 80L92 66L74 80L62 72L48 86L30 84Z" fill="#23060b"/>',
    front: '<g fill="#ffffff" fill-opacity=".16" stroke="#fff0f1" stroke-width="3.500" stroke-linejoin="round"><path d="M58 84L94 91Q97 113 79 113Q62 111 58 84Z"/><path d="M142 84L106 91Q103 113 121 113Q138 111 142 84Z"/></g>',
  },
  letdown: {
    back: '<g fill="#1b1330"><circle cx="58" cy="62" r="18"/><circle cx="78" cy="46" r="19"/><circle cx="102" cy="40" r="20"/><circle cx="126" cy="47" r="19"/><circle cx="144" cy="64" r="17"/><circle cx="46" cy="82" r="13"/><circle cx="155" cy="84" r="13"/></g>',
    on: '<g fill="#1b1330"><circle cx="62" cy="60" r="16"/><circle cx="86" cy="54" r="17"/><circle cx="112" cy="54" r="16"/><circle cx="138" cy="62" r="15"/></g>',
    front: '<path d="M134 148c-5-7-14-1-9 6l9 8l9-8c5-7-4-13-9-6z" fill="#ff8fb4"/>',
  },
  housemate: {
    wide: 1.04,
    on: '<path d="M30 40H170V70Q100 58 30 70Z" fill="#ffffff"/><path d="M30 63Q100 51 170 63V73Q100 61 30 73Z" fill="#26270a"/>',
    front: '<path d="M150 62Q180 58 184 74Q166 78 146 72Z" fill="#26270a"/><circle cx="101" cy="45" r="4" fill="#26270a"/>',
  },
};
export const CAST = Object.keys(LOOKS);

const ink = (s: string, c: { deep: string; a: string; b: string }) => s.replaceAll('"A"', `"${c.a}"`).replaceAll('"B"', `"${c.b}"`).replaceAll('"D"', `"${c.deep}"`);
const wrap = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${inner}</svg>`;

/** The parts that never change shape, in the order they are stacked. The face goes between `body` and `front`. `id` must differ for each figure on a page. */
export function parts(who: string, c: { deep: string; a: string; b: string }, id: string) {
  const look = LOOKS[who] ?? LOOKS.own;
  const d = bodyPath(who, look.wide, look.tall);
  return {
    body: `<defs><radialGradient id="${id}g" cx="72" cy="66" r="120" fx="72" fy="66" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c.a}"/><stop offset=".55" stop-color="${c.b}"/><stop offset="1" stop-color="${c.b}"/></radialGradient><radialGradient id="${id}s" cx="92" cy="84" r="86" gradientUnits="userSpaceOnUse"><stop offset=".55" stop-color="${c.deep}" stop-opacity="0"/><stop offset="1" stop-color="${c.deep}" stop-opacity=".6"/></radialGradient><clipPath id="${id}c"><path d="${d}"/></clipPath></defs>${ink(look.back ?? '', c)}<path d="${d}" fill="url(#${id}g)"/><path d="${d}" fill="url(#${id}s)"/><g clip-path="url(#${id}c)">${ink(look.on ?? '', c)}</g><ellipse cx="62" cy="116" rx="9" ry="5.500" fill="#ffffff" fill-opacity=".22"/><ellipse cx="138" cy="116" rx="9" ry="5.500" fill="#ffffff" fill-opacity=".22"/>`,
    front: ink(look.front ?? '', c),
  };
}
const EYE = '#17101a';
/** One eye in its own box of 30 by 34. */
export const EYES = {
  open: `<ellipse cx="15" cy="17" rx="8.500" ry="11" fill="${EYE}"/><circle cx="18" cy="12.500" r="3.600" fill="#ffffff"/><circle cx="12.500" cy="21.500" r="1.700" fill="#ffffff" fill-opacity=".8"/>`,
  glad: `<path d="M5.500 21Q15 7 24.500 21" fill="none" stroke="${EYE}" stroke-width="5" stroke-linecap="round"/>`,
};
/** Mouths in a box of 44 by 32. */
export const MOUTHS = {
  smile: `<path d="M12 11Q22 22 32 11" fill="none" stroke="${EYE}" stroke-width="4" stroke-linecap="round"/>`,
  small: `<ellipse cx="22" cy="15" rx="4.500" ry="5" fill="${EYE}"/>`,
  hmm: `<path d="M15 16Q22 12 30 15" fill="none" stroke="${EYE}" stroke-width="4" stroke-linecap="round"/>`,
  talk: `<ellipse cx="22" cy="16" rx="10" ry="11" fill="${EYE}"/><ellipse cx="22" cy="22" rx="6.500" ry="4.500" fill="#ff7d8c"/>`,
  laugh: `<path d="M7 7H37Q36 28 22 28T7 7Z" fill="${EYE}" stroke="${EYE}" stroke-width="3" stroke-linejoin="round"/><path d="M13 23Q22 16 31 23Q27 28 22 28T13 23Z" fill="#ff7d8c"/>`,
  oops: `<path d="M13 19Q17 12 22 17T31 14" fill="none" stroke="${EYE}" stroke-width="4" stroke-linecap="round"/>`,
};
export const svg = (inner: string, w: number, h: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${inner}</svg>`;

/** The whole figure as one still picture, for small sizes and the app icon. */
export function still(who: string, c: { deep: string; a: string; b: string }, id: string, face: { eyes?: keyof typeof EYES; mouth?: keyof typeof MOUTHS } = {}) {
  const p = parts(who, c, id), eye = EYES[face.eyes ?? 'open'];
  return wrap(`${p.body}<g transform="translate(64 81)">${eye}</g><g transform="translate(106 81)">${eye}</g><g transform="translate(78 108)">${MOUTHS[face.mouth ?? 'smile']}</g>${p.front}`);
}
