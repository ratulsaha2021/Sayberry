import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CRITERION_IDS, ENOUGH_WORDS, overall, SHORT, showBand, type IeltsTest } from '@/practice/ielts';
import { measureTest } from '@/practice/record';
import { useStore } from '@/practice/store';
import { Body, Button, Fold, IconButton, Meter, Screen, Title } from '@/ui/kit';
import { clock } from '@/ui/live';
import { Burst, Mascot } from '@/ui/Mascot';
import { ReportLink } from '@/ui/Report';
import { useTheme } from '@/ui/theme';
import { cheer } from '@/ui/touch';
import { Appear, useCountUp } from '@/ui/Voiceprint';
import { useSpeaker } from '@/voice/useSpeaker';

export default function BandResult() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const test = useStore().save.tests.find((x) => x.id === id);
  return (
    <Screen mood="ielts">
      {test ? <Marked test={test} /> : <View style={{ flex: 1, justifyContent: 'center', gap: 16, padding: 24 }}><Title>Not found</Title><Button label="IELTS" onPress={() => router.replace('/ielts')} /></View>}
    </Screen>
  );
}

function Marked({ test }: { test: IeltsTest }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { say } = useSpeaker();
  const { report, said } = test;
  const m = measureTest(test);
  const total = overall(report);
  const shown = useCountUp(total, 0.5);
  const turn = said.find((x) => x.part === 2 && x.seconds);
  const well = total >= 5.5;
  const [settled, setSettled] = useState(false);
  useEffect(() => { if (well) cheer(); const timer = setTimeout(() => setSettled(true), 4200); return () => clearTimeout(timer); }, [well]);
  const facts: [string, string][] = [
    ...(m.wpm === null ? [] : [[`${m.wpm}`, 'words/min'] as [string, string]]),
    [`${m.fillerCount}`, 'fillers'],
    ...(m.pauses === null ? [] : [[`${m.pauses}`, 'long pauses'] as [string, string]]),
    ...(turn ? [[clock(turn.seconds), 'long talk'] as [string, string]] : []),
  ];
  return (
    <ScrollView contentContainerStyle={{ paddingTop: inset.top + 16, paddingBottom: inset.bottom + 28 }}>
      <View style={[s.page, { gap: 24 }]}>
        <View style={{ alignItems: 'center' }}>
          <View><Mascot who="ielts" size={210} act={settled ? 'idle' : well ? 'happy' : 'hi'} />{well ? <Burst who="ielts" spread={210} /> : null}</View>
          <Title size={104} accessibilityLabel={`Estimated band ${showBand(total)} out of 9`} style={{ lineHeight: 104 }}>{showBand(shown)}</Title>
          <Body style={{ color: t.a }}>estimated band{test.complete ? '' : ', ended early'}</Body>
          <Appear delay={500} style={{ marginTop: 12 }}><Title size={22} accessibilityRole="text" style={{ textAlign: 'center', maxWidth: 480 }}>{report.summary}</Title></Appear>
          {m.words < ENOUGH_WORDS ? <Body bold style={{ color: t.a, textAlign: 'center', marginTop: 8 }}>Only {m.words} words, so this is a rough guess.</Body> : null}
        </View>
        <View style={s.facts}>{facts.map(([n, what]) => <View key={what} style={{ flex: 1, alignItems: 'center' }}><Title size={28} accessibilityRole="text">{n}</Title><Body small>{what}</Body></View>)}</View>
        <View style={{ gap: 8 }}>
          {CRITERION_IDS.map((c) => {
            const { band, why, up } = report.marks[c];
            return <Fold key={c} title={SHORT[c]} side={`${band}`}><Meter part={band / 9} height={8} /><Body>{why}</Body><Body bold style={{ color: t.a }}>{band < 9 ? `For ${band + 1}: ` : ''}{up}</Body></Fold>;
          })}
        </View>
        {report.fixes.map((f) => (
          <View key={f.said} style={[s.fix, { backgroundColor: t.card, borderColor: t.line }]}>
            <View style={{ flex: 1, gap: 6 }}>
              <Body small style={{ textDecorationLine: 'line-through' }}>{f.said}</Body>
              <Body bold style={{ fontSize: 19, lineHeight: 26, color: t.a }}>{f.better}</Body>
              <Body small>{f.why}</Body>
            </View>
            <IconButton name="sound" label="Hear it" onPress={() => say(f.better, 'en-GB')} />
          </View>
        ))}
        <View style={{ gap: 8 }}>
          {report.plan.length ? <Fold title="This week">{report.plan.map((p, i) => <View key={p} style={{ flexDirection: 'row', gap: 12 }}><Body bold>{i + 1}</Body><Body style={{ flex: 1 }}>{p}</Body></View>)}</Fold> : null}
          <Fold title="Your answers">{said.map((x, i) => <View key={i} style={{ gap: 2 }}><Body bold>{x.q}</Body><Body>{x.text || 'No answer.'}</Body></View>)}</Fold>
        </View>
        <View style={{ gap: 10 }}>
          <Button icon="again" label="Again" onPress={() => router.replace({ pathname: '/ielts/test', params: { mode: test.mode } })} />
          <Button look="quiet" label="Home" onPress={() => router.dismissTo('/')} />
          <Body small style={{ textAlign: 'center' }}>An AI estimate, not an official IELTS result. It can be wrong, above all on pronunciation.</Body>
          <ReportLink scene="ielts" text={JSON.stringify([report.summary, report.marks, report.fixes])} />
        </View>
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page: { width: '100%', maxWidth: 600, alignSelf: 'center', paddingHorizontal: 20 },
  facts: { flexDirection: 'row' },
  fix: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 18, borderWidth: 1, paddingLeft: 18, paddingRight: 6, paddingVertical: 14 },
});
