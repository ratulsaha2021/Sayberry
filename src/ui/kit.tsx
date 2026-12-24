import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View, type PressableProps, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { AI_SHORT } from '@/ai/provider';
import { useBarColor } from './barColor';
import { F, MoodContext, moodOf, useTheme } from './theme';
import { Glow } from './Voiceprint';

export const MAX_WIDTH = 1040;
export const useWide = () => useWindowDimensions().width >= 820;

/** Gives a screen the colours of one conversation. */
export function Screen({ mood, children }: { mood: string; children: ReactNode }) {
  const m = moodOf(mood);
  useBarColor(m.deep);
  return <MoodContext value={m}><View style={{ flex: 1, backgroundColor: m.deep }}><Glow y="8%" strength={0.42} />{children}</View></MoodContext>;
}

export function Title({ size = 24, style, ...p }: TextProps & { size?: number }) {
  const t = useTheme();
  return <Text accessibilityRole="header" {...p} style={[{ fontFamily: F.title, fontSize: size, lineHeight: Math.round(size * (size > 30 ? 1.1 : 1.22)), letterSpacing: size * -0.022, color: t.ink }, style]} />;
}
export function Body({ bold, small, style, ...p }: TextProps & { bold?: boolean; small?: boolean }) {
  const t = useTheme();
  return <Text {...p} style={[{ fontFamily: bold ? F.bold : F.body, fontSize: small ? 14 : 16, lineHeight: small ? 20 : 24, color: small ? t.mute : t.ink }, style]} />;
}

export function Button({ label, icon, look = 'main', style, disabled, ...p }: Omit<PressableProps, 'style' | 'children'> & { label: string; icon?: keyof typeof ICONS; look?: 'main' | 'quiet'; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const main = look === 'main';
  return (
    <Pressable accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled: !!disabled }} {...p}
      style={({ pressed }) => [s.button, { backgroundColor: main ? t.a : t.card, borderColor: main ? t.a : t.line, opacity: disabled ? 0.45 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}>
      {icon ? <Icon name={icon} color={main ? t.onA : t.ink} /> : null}
      <Text style={{ fontFamily: F.bold, fontSize: 18, color: main ? t.onA : t.ink, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

/** A surface you can press. */
export function Tile({ style, ...p }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <Pressable accessibilityRole="button" {...p} style={({ pressed }) => [s.tile, { backgroundColor: pressed ? t.tint : t.card, borderColor: t.line }, style]} />;
}

/** The other person's words stand on the page. Yours sit on the right, in the accent colour. */
export function Line({ by, children }: { by: 'them' | 'you'; children: ReactNode }) {
  const t = useTheme();
  return <View style={by === 'you' ? [s.mine, { backgroundColor: t.tint, borderColor: `${t.a}55` }] : s.theirs}>{children}</View>;
}

const ICONS = {
  flame: '<path d="M12.500 2.500c1 4-4.500 6-5.500 10.500C6 17.500 9 21.500 12.500 21.500S19 18.500 18.500 14.500C18.200 12 16.500 11 16 8.500c-1 .6-1.700 1.500-1.900 2.700C12.600 9.500 13.600 6 12.500 2.500z" fill="C"/>',
  star: '<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z" fill="C" stroke="C" stroke-width="1" stroke-linejoin="round"/>',
  keys: '<rect x="2.500" y="6" width="19" height="12.500" rx="3" fill="none" stroke="C" stroke-width="1.800"/><path d="M6.500 10h.01M10.200 10h.01M13.900 10h.01M17.500 10h.01M8 14.800h8" stroke="C" stroke-width="2" stroke-linecap="round"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" fill="none" stroke="C" stroke-width="1.800" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="C"/>',
  hide: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM4 4l16 16" fill="none" stroke="C" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/>',
  close: '<path d="M6 6l12 12M18 6L6 18" stroke="C" stroke-width="2.200" stroke-linecap="round"/>',
  again: '<path d="M19 12a7 7 0 1 1-2.300-5.200M19 3.500V8h-4.500" fill="none" stroke="C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  words: '<path d="M4 6.500h16M4 12h16M4 17.500h9" stroke="C" stroke-width="2" stroke-linecap="round"/>',
  down: '<path d="M5 9l7 7 7-7" fill="none" stroke="C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  mic: '<path d="M12 3.500a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0v-5a3 3 0 0 0-3-3z" fill="C"/><path d="M6 11.500a6 6 0 0 0 12 0M12 17.500V21" fill="none" stroke="C" stroke-width="1.800" stroke-linecap="round"/>',
  get: '<path d="M12 4v11M7 10.500l5 5 5-5M5 20h14" fill="none" stroke="C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  send: '<path d="M12 20V5M5.500 11.500 12 5l6.500 6.500" fill="none" stroke="C" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
  back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  next: '<path d="M9 5l7 7-7 7" fill="none" stroke="C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  done: '<path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="C" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>',
  sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="C"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11" fill="none" stroke="C" stroke-width="1.800" stroke-linecap="round"/>',
  mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="C"/><path d="M16 9.500l5 5M21 9.500l-5 5" fill="none" stroke="C" stroke-width="1.800" stroke-linecap="round"/>',
};
export const Icon = ({ name, color, size = 24 }: { name: keyof typeof ICONS; color: string; size?: number }) => (
  <SvgXml xml={`<svg viewBox="0 0 24 24">${ICONS[name].replaceAll('"C"', `"${color}"`)}</svg>`} width={size} height={size} />
);
export function IconButton({ name, label, color, ...p }: Omit<PressableProps, 'style' | 'children'> & { name: keyof typeof ICONS; label: string; color?: string }) {
  const t = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={4} {...p} style={({ pressed }) => [s.icon, { opacity: pressed ? 0.6 : 1 }]}><Icon name={name} color={color ?? t.ink} /></Pressable>;
}
export function TextLink({ label, onPress }: { label: string; onPress?: () => void }) {
  const t = useTheme();
  return <Pressable accessibilityRole="button" onPress={onPress} style={s.link}><Text style={{ fontFamily: F.bold, fontSize: 15, color: t.a }}>{label}</Text></Pressable>;
}

/** A round button with one word under it. */
export function Tool({ name, label, onPress, hint }: { name: keyof typeof ICONS; label: string; onPress: () => void; hint?: string }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={hint ?? label} onPress={onPress} style={({ pressed }) => ({ width: 72, alignItems: 'center', gap: 4, opacity: pressed ? 0.6 : 1 })}>
      <View style={[s.tool, { backgroundColor: t.card, borderColor: t.line }]}><Icon name={name} color={t.ink} /></View>
      <Body small>{label}</Body>
    </Pressable>
  );
}

/** A number with a small sign in front, such as the streak. */
export function Count({ name, value, label }: { name: keyof typeof ICONS; value: string | number; label: string }) {
  const t = useTheme();
  return <View accessible accessibilityLabel={label} style={s.count}><Icon name={name} color={t.a} size={20} /><Body bold>{value}</Body></View>;
}

/** Longer text waits behind its title. */
export function Fold({ title, side, children }: { title: string; side?: string; children: ReactNode }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={[s.fold, { backgroundColor: t.card, borderColor: t.line }]}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={side ? `${title}, ${side}` : title} onPress={() => setOpen(!open)} style={({ pressed }) => [s.foldTop, { opacity: pressed ? 0.6 : 1 }]}>
        <Body bold style={{ flex: 1, fontSize: 17 }}>{title}</Body>
        {side ? <Title size={22} accessibilityRole="text">{side}</Title> : null}
        <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}><Icon name="down" color={t.a} size={20} /></View>
      </Pressable>
      {open ? <View style={{ gap: 10, paddingBottom: 16 }}>{children}</View> : null}
    </View>
  );
}

/** What people must know before the microphone opens. */
export const FinePrint = ({ first }: { first?: string }) => (
  <Body small style={{ textAlign: 'center' }}>{first ? `${first} ` : ''}{AI_SHORT} <Text accessibilityRole="link" onPress={() => router.push('/privacy')} style={{ textDecorationLine: 'underline' }}>Privacy</Text></Body>
);

/** A thin bar from 0 to 1. */
export function Meter({ part, height = 4 }: { part: number; height?: number }) {
  const t = useTheme();
  return <View style={{ height, borderRadius: height / 2, backgroundColor: t.off }}><View style={{ height, borderRadius: height / 2, width: `${Math.min(1, Math.max(0, part)) * 100}%`, backgroundColor: t.a }} /></View>;
}

const s = StyleSheet.create({
  button: { minHeight: 60, borderRadius: 30, borderWidth: 1, paddingHorizontal: 28, paddingVertical: 12, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  tile: { borderRadius: 18, borderWidth: 1, padding: 16 },
  mine: { alignSelf: 'flex-end', maxWidth: '86%', borderRadius: 18, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 12 },
  theirs: { alignSelf: 'flex-start', maxWidth: '100%' },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  tool: { width: 52, height: 52, borderRadius: 26, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  count: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  fold: { borderRadius: 18, borderWidth: 1, paddingHorizontal: 18 },
  foldTop: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 58 },
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'center', paddingHorizontal: 10 },
});
