import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { missionLabel } from '@/practice/missions';
import { measure, SCORE_NAMES, total, type Report, type Talk } from '@/practice/record';
import { paceNote } from '@/practice/speech';
import { useStore } from '@/practice/store';
import { Body, Button, Fold, Icon, IconButton, Meter, Screen, Title } from '@/ui/kit';
import { Burst, Mascot } from '@/ui/Mascot';
import { ReportLink } from '@/ui/Report';
import { useTheme } from '@/ui/theme';
import { cheer } from '@/ui/touch';
import { Appear, useCountUp } from '@/ui/Voiceprint';
import { useSpeaker } from '@/voice/useSpeaker';

const home = () => (router.canGoBack() ? router.dismissAll() : router.replace('/'));

export default function Result() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const talk = useStore().save.talks.find((x) => x.id === id);
  return (
    <Screen mood={talk?.scene ?? 'own'}>
      {talk ? <Scored talk={talk} /> : <View style={{ flex: 1, justifyContent: 'center', gap: 16, padding: 24 }}><Title>Not found</Title><Button label="Home" onPress={() => router.replace('/')} /></View>}
    </Screen>
  );
}

function Scored({ talk }: { talk: Talk }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { say } = useSpeaker();
  const shown = useCountUp(total(talk.report));
  const { report } = talk;
  const m = measure(talk);
  const parts = Object.keys(SCORE_NAMES) as (keyof Report['scores'])[];
  const well = total(report) >= 60;
  const [settled, setSettled] = useState(false);
  useEffect(() => { if (well) cheer(); const timer = setTimeout(() => setSettled(true), 4200); return () => clearTimeout(timer); }, [well]);
  return (
    <ScrollView contentContainerStyle={{ paddingTop: inset.top + 16, paddingBottom: inset.bottom + 28 }}>
      <View style={[s.page, { gap: 26 }]}>
        <View style={{ alignItems: 'center' }}>
          <View><Mascot who={talk.scene} size={210} act={settled ? 'idle' : well ? 'happy' : 'hi'} />{well ? <Burst who={talk.scene} spread={210} /> : null}</View>
          <Title size={104} accessibilityLabel={`${total(report)} out of 100`} style={{ lineHeight: 104 }}>{shown}</Title>
          <Appear delay={500} style={{ marginTop: 12 }}><Title size={22} accessibilityRole="text" style={{ textAlign: 'center', maxWidth: 480 }}>{report.summary}</Title></Appear>
        </View>
        <View style={s.grid}>
          {parts.map((p) => (
            <View key={p} style={{ width: '46%', flexGrow: 1, gap: 6 }} accessible accessibilityLabel={`${SCORE_NAMES[p]}: ${report.scores[p]} out of 5`}>
              <Body bold>{SCORE_NAMES[p]}</Body><Meter part={report.scores[p] / 5} height={10} />
            </View>
          ))}
        </View>
        {talk.won.length ? <View style={s.chips}>{talk.won.map((x) => <View key={x} style={[s.chip, { backgroundColor: t.a }]}><Icon name="done" color={t.onA} size={16} /><Body bold small style={{ color: t.onA }}>{missionLabel(x)}</Body></View>)}</View> : null}
        {report.fixes.map((f) => (
          <View key={f.said} style={[s.fix, { backgroundColor: t.card, borderColor: t.line }]}>
            <View style={{ flex: 1, gap: 6 }}>
              <Body small style={{ textDecorationLine: 'line-through' }}>{f.said}</Body>
              <Body bold style={{ fontSize: 19, lineHeight: 26, color: t.a }}>{f.better}</Body>
              <Body small>{f.why}</Body>
            </View>
            <IconButton name="sound" label="Hear it" onPress={() => say(f.better.replace(/[[\]]/g, ''))} />
          </View>
        ))}
        <Fold title="More tips">
          {report.good.map((g) => <Body key={g}>{g}</Body>)}
          <Body>{report.next}</Body>
          {talk.seconds ? <Body>{m.wpm === null ? '' : `${m.wpm} words a minute: ${paceNote(m.wpm).toLowerCase()}. `}{m.fillerCount ? `Fillers: ${m.fillers.slice(0, 3).map((f) => `“${f.word}” ${f.times}×`).join(', ')}.` : 'No filler words.'}</Body> : null}
        </Fold>
        <View style={{ gap: 10 }}>
          <Button icon="again" label="Again" onPress={() => router.replace({ pathname: '/talk/[id]', params: { id: talk.scene } })} />
          <Button look="quiet" label="Home" onPress={home} />
          <Body small style={{ textAlign: 'center' }}>Scored by AI. It can be wrong.</Body>
          <ReportLink scene={talk.scene} text={JSON.stringify([report.summary, report.fixes, report.next])} />
        </View>
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page: { width: '100%', maxWidth: 600, alignSelf: 'center', paddingHorizontal: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 20, rowGap: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 5 },
  fix: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 18, borderWidth: 1, paddingLeft: 18, paddingRight: 6, paddingVertical: 14 },
});
