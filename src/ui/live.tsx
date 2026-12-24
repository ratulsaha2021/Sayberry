import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Mission } from '@/practice/missions';
import { Body, Icon, IconButton, MAX_WIDTH, Title } from './kit';
import { useTheme } from './theme';
import { Voiceprint } from './Voiceprint';

/* Shared by the role-play and IELTS screens. */
export const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));
export const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

/** `done` of `of` steps are drawn as a row of thin bars under the title. */
export function Header({ title, children, onBack = leave, done, of }: { title: string; children?: ReactNode; onBack?: () => void; done?: number; of?: number }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  return (
    <View style={[s.header, { paddingTop: inset.top }]}>
      <View style={s.bar}>
        <IconButton name="back" label="Back" onPress={onBack} />
        <Title size={20} numberOfLines={1} style={{ flex: 1 }}>{title}</Title>
        {children}
      </View>
      {of ? <View accessible accessibilityLabel={`${done ?? 0} of ${of} answered`} style={s.steps}>{Array.from({ length: of }, (_, i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < (done ?? 0) ? t.a : t.off }} />)}</View> : null}
    </View>
  );
}

/** Tap to speak, tap again to send, with a tool on either side. The ring moves with your voice. */
export function MicButton({ mic, onPress, disabled, note, most, name, left, right }: { mic: { on: boolean; seconds: number; level: number }; onPress: () => void; disabled?: boolean; note?: string; /** Seconds until it stops by itself. */ most?: number; name: string; left?: ReactNode; right?: ReactNode }) {
  const t = useTheme();
  const { on, seconds, level } = mic;
  return (
    <View style={{ alignItems: 'center', gap: 4 }}>
      <Body bold style={{ fontVariant: ['tabular-nums'], minHeight: 24 }}>{on ? `${clock(seconds)}${most ? ` / ${clock(most)}` : ''}` : note ?? ''}</Body>
      <View style={s.dock}>
        <View style={s.side}>{left}</View>
        <Voiceprint name={name} size={146} energy={on ? 'you' : disabled ? 'wait' : 'idle'} level={level}>
          <Pressable accessibilityRole="button" accessibilityLabel={on ? 'Stop and send' : 'Start speaking'} disabled={disabled} onPress={onPress}
            style={({ pressed }) => [s.mic, { backgroundColor: on ? '#ffffff' : t.a, opacity: disabled ? 0.35 : 1, transform: [{ scale: pressed ? 0.92 : 1 }] }]}>
            <Icon name={on ? 'send' : 'mic'} color={t.onA} size={32} />
          </Pressable>
        </Voiceprint>
        <View style={s.side}>{right}</View>
      </View>
    </View>
  );
}

export function Missions({ missions, won }: { missions: Mission[]; won: string[] }) {
  const t = useTheme();
  return (
    <View style={s.missions}>
      {missions.map((m) => {
        const done = won.includes(m.id);
        return (
          <View key={m.id} accessible accessibilityLabel={`Mission: ${m.label}${done ? ', done' : ''}`} style={[s.mission, { borderColor: done ? t.a : t.line, backgroundColor: done ? t.a : t.card }]}>
            <Icon name={done ? 'done' : 'star'} color={done ? t.onA : t.off} size={15} />
            <Body small bold={done} style={{ color: done ? t.onA : t.ink }}>{m.label}</Body>
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  header: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 60, paddingHorizontal: 8 },
  steps: { flexDirection: 'row', gap: 5, paddingHorizontal: 20, paddingBottom: 8 },
  dock: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  side: { width: 72, alignItems: 'center' },
  mic: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  missions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  mission: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: 16, paddingLeft: 8, paddingRight: 11, paddingVertical: 4 },
});
