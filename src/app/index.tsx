import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NAME } from '@/brand';
import { overall, showBand } from '@/practice/ielts';
import { DAILY_POINTS, dailyDone, rank, streak, total } from '@/practice/record';
import { OWN, SCENES, sceneOfDay } from '@/practice/scenes';
import { useStore } from '@/practice/store';
import { useBarColor } from '@/ui/barColor';
import { Dial, makeDial, STEP } from '@/ui/Dial';
import { GetApp } from '@/ui/GetApp';
import { Body, Button, Count, MAX_WIDTH, Meter, Title, useWide } from '@/ui/kit';
import { Head, Mascot, Sparks } from '@/ui/Mascot';
import { MoodContext, moodOf } from '@/ui/theme';
import { tick } from '@/ui/touch';
import { Appear, Glow, Voiceprint } from '@/ui/Voiceprint';
import { pageMeta } from '@/meta';

const LABELS: Record<string, string> = { job: 'Job interview', research: 'PhD interview', raise: 'Ask for a raise', explain: 'Pitch it', doctor: 'At the doctor', smalltalk: 'Small talk', refund: 'Get a refund', sayno: 'Say no', letdown: 'Hurt feelings', housemate: 'Money owed' };
/** One line on what each of them is for. */
const BRIEFS: Record<string, string> = {
  ielts: 'A mock speaking test, scored by AI.',
  job: 'Answer real questions and sound confident.',
  research: 'Explain your idea to a future supervisor.',
  raise: 'Ask your manager for better pay.',
  explain: 'Make your project clear to anyone.',
  doctor: 'Say what’s wrong and understand the answer.',
  smalltalk: 'Break the ice and keep the chat going.',
  refund: 'Call customer service and get a firm answer.',
  sayno: 'Turn down extra work without guilt.',
  letdown: 'Tell a friend they hurt you, kindly.',
  housemate: 'Get your housemate to pay you back.',
  own: 'Practise any conversation on your mind.',
};
const CAST: { id: string; label: string; start: string }[] = [
  { id: 'ielts', label: 'IELTS test', start: 'Start' },
  ...SCENES.map((x) => ({ id: x.id, label: LABELS[x.id] ?? x.title, start: `Talk to ${x.who}` })),
  { id: OWN.id, label: 'Anything', start: 'Talk to Berry' },
];
const open = (id: string) => (id === 'ielts' ? router.push('/ielts') : router.push({ pathname: '/talk/[id]', params: { id } }));

export const generateMetadata = () => pageMeta(`${NAME}: speak with confidence`);
export default function Home() {
  const wide = useWide();
  const { width, height } = useWindowDimensions();
  const inset = useSafeAreaInsets();
  const { save, now } = useStore();
  const today = sceneOfDay(now).id;
  const [index, setIndex] = useState(0);
  const [dial] = useState(() => makeDial(CAST.length, index, (i) => { setIndex(i); tick(); }));
  const at = CAST[index];
  const mood = moodOf(at.id);
  useBarColor(mood.deep);
  const start = () => { if (!dial.swiping()) open(at.id); };
  const days = streak(save, now);
  const r = rank(save.points);
  const daily = at.id === today && !dailyDone(save, now);
  // They wave when they come in, then settle down.
  const [greeted, setGreeted] = useState('');
  useEffect(() => { const timer = setTimeout(() => setGreeted(at.id), 2400); return () => clearTimeout(timer); }, [at.id]);
  const row = wide ? Math.min(width - 40, CAST.length * STEP) : width;
  const size = Math.max(150, Math.min(wide ? 380 : 320, width * 0.8, height - 420));

  const past = [
    ...save.talks.map((x) => ({ id: x.id, at: x.at, who: x.scene, title: LABELS[x.scene] ?? 'Your own', score: `${total(x.report)}`, glad: total(x.report) >= 70, open: () => router.push({ pathname: '/result/[id]', params: { id: x.id } }) })),
    ...save.tests.map((x) => ({ id: x.id, at: x.at, who: 'ielts', title: 'IELTS', score: showBand(overall(x.report)), glad: overall(x.report) >= 6, open: () => router.push({ pathname: '/ielts/[id]', params: { id: x.id } }) })),
  ].sort((a, b) => b.at - a.at).slice(0, 12);

  return (
    <MoodContext value={mood}>
      <Animated.View style={{ flex: 1, backgroundColor: dial.pos.interpolate({ inputRange: CAST.map((_, i) => i), outputRange: CAST.map((x) => moodOf(x.id).deep), extrapolate: 'clamp' }) }}>
        <ScrollView contentContainerStyle={{ paddingBottom: inset.bottom + 24 }}>
          <View style={{ minHeight: height - (save.points ? 44 : 0), paddingTop: inset.top }}>
            <Appear key={at.id} style={StyleSheet.absoluteFill}><Glow y="36%" strength={0.6} /></Appear>
            <Sparks who={at.id} height={height} />
            <View style={[s.page, s.top]}>
              <Title size={26} style={{ flex: 1 }}>{NAME}</Title>
              <GetApp />
              <Count name="flame" value={days} label={`${days}-day streak`} />
              <Count name="star" value={save.points} label={`${save.points} points`} />
            </View>
            <View style={s.stage} {...dial.swipe}>
              <Pressable accessibilityRole="button" accessibilityLabel={at.start} onPress={start} style={({ pressed }) => ({ width: size, height: size, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.95 : 1 }] })}>
                <View style={{ position: 'absolute', opacity: 0.55 }}><Voiceprint name={at.id} size={size * 1.22} layers={12} /></View>
                <Mascot who={at.id} size={size} act={greeted === at.id ? 'idle' : 'hi'} />
              </Pressable>
              <Appear key={at.id} style={{ alignItems: 'center', gap: 2 }}>
                <Title size={wide ? 52 : 40} style={{ textAlign: 'center' }}>{at.label}</Title>
                <Body style={{ textAlign: 'center' }}>{BRIEFS[at.id]}</Body>
                <Body bold style={{ color: mood.a }}>{daily ? `Today: +${DAILY_POINTS} points` : ' '}</Body>
              </Appear>
              <Button icon="mic" label={at.start} onPress={start} style={{ minWidth: 260 }} />
            </View>
            <View style={{ marginBottom: 18 }}>
              <View style={{ width: row, alignSelf: 'center' }}><Dial dial={dial} cast={CAST} index={index} width={row} still={wide} star={dailyDone(save, now) ? undefined : today} /></View>
            </View>
          </View>

          <View style={[s.page, { gap: 28, paddingTop: 12 }]}>
            {save.points ? (
              <View style={{ gap: 10 }} accessible accessibilityLabel={`Rank ${r.name}. ${r.next ? `${r.left} points to ${r.next}` : 'The highest rank'}`}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline' }}><Title style={{ flex: 1 }}>{r.name}</Title><Body small>{r.next ? `${r.left} to ${r.next}` : 'Top rank'}</Body></View>
                <Meter part={r.part} height={10} />
              </View>
            ) : null}
            {past.length ? (
              <View style={s.past}>
                {past.map((x) => (
                  <Pressable key={x.id} accessibilityRole="button" accessibilityLabel={`${x.title}, ${x.score}`} onPress={x.open} style={({ pressed }) => [s.one, { opacity: pressed ? 0.7 : 1 }]}>
                    <View style={[s.disc, { backgroundColor: moodOf(x.who).deep }]}><Head who={x.who} size={74} glad={x.glad} /></View>
                    <Title size={22} accessibilityRole="text">{x.score}</Title>
                  </Pressable>
                ))}
              </View>
            ) : null}
            <Link href="/privacy" style={{ alignSelf: 'center', padding: 12 }}><Body small style={{ textDecorationLine: 'underline' }}>Privacy</Body></Link>
          </View>
        </ScrollView>
      </Animated.View>
    </MoodContext>
  );
}

const s = StyleSheet.create({
  page: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: 20 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 16, height: 60 },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'space-evenly', gap: 10, paddingHorizontal: 20, paddingBottom: 14 },
  past: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  one: { alignItems: 'center', gap: 4, width: 86 },
  disc: { width: 86, height: 86, borderRadius: 43, borderWidth: 1, borderColor: '#ffffff2e', alignItems: 'center', justifyContent: 'center' },
});
