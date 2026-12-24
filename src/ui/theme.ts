import { createContext, use } from 'react';

/** Each conversation has its own colours: a deep background and two lights. Text is always light on the deep colour. */
export interface Mood { deep: string; a: string; b: string }
export const MOODS: Record<string, Mood> = {
  ielts: { deep: '#4f1610', a: '#ffcf9e', b: '#ff6a3a' },
  job: { deep: '#0f363c', a: '#ffd166', b: '#2fb6ad' },
  research: { deep: '#142850', a: '#9adcff', b: '#4f74ff' },
  raise: { deep: '#15392a', a: '#d9f26d', b: '#3dbb83' },
  explain: { deep: '#431a3d', a: '#ffab8a', b: '#e84f93' },
  doctor: { deep: '#0b4147', a: '#93f2d6', b: '#2f9fc4' },
  smalltalk: { deep: '#561c2b', a: '#ffc7a6', b: '#ff6657' },
  refund: { deep: '#28324a', a: '#ffae57', b: '#6f93d6' },
  sayno: { deep: '#4a1019', a: '#ffa3ab', b: '#ef3d50' },
  letdown: { deep: '#30244f', a: '#dcc2ff', b: '#ee7fae' },
  housemate: { deep: '#33330d', a: '#ffe681', b: '#939d2c' },
  own: { deep: '#3d0d38', a: '#ffa3c4', b: '#e62e6b' },
};
export const moodOf = (id: string): Mood => MOODS[id] ?? MOODS.own;
export const MoodContext = createContext<Mood>(MOODS.own);

const theme = ({ deep, a, b }: Mood) => ({
  bg: deep, a, b,
  ink: '#ffffff', mute: '#ffffffd9', line: '#ffffff2e',
  /** A lighter surface on the deep colour, and one tinted with the accent. */
  card: '#ffffff14', tint: `${a}26`,
  /** Opaque, for the area under the microphone. */
  onA: '#14181a', off: '#ffffff33',
});
export type Theme = ReturnType<typeof theme>;
export const useTheme = (): Theme => theme(use(MoodContext));
export const F = { title: 'Familjen', body: 'Figtree', bold: 'FigtreeBold' } as const;
