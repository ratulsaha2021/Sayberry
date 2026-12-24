import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReady } from '@/ai/useReady';
import { CRITERIA, CRITERION_IDS, MODES } from '@/practice/ielts';
import { Body, Button, FinePrint, Fold, Screen, Tile, Title } from '@/ui/kit';
import { Header } from '@/ui/live';
import { Mascot } from '@/ui/Mascot';
import { NAME } from '@/brand';
import { pageMeta } from '@/meta';


export const generateMetadata = () => pageMeta(`IELTS speaking practice | ${NAME}`, 'A mock speaking test scored by AI. Practice only, not linked to or approved by IELTS.');
export default function Ielts() {
  const inset = useSafeAreaInsets();
  const { why, checking, go } = useReady();
  const start = (mode: string) => go(() => router.push({ pathname: '/ielts/test', params: { mode } }));
  const { height } = useWindowDimensions();
  const [settled, setSettled] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setSettled(true), 2400); return () => clearTimeout(timer); }, []);
  const [full, ...single] = MODES;
  return (
    <Screen mood="ielts">
      <Header title="IELTS Speaking" />
      <ScrollView contentContainerStyle={[s.page, { paddingBottom: inset.bottom + 24 }]}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Mascot who="ielts" size={Math.max(130, Math.min(250, height - 580))} act={settled ? 'idle' : 'hi'} />
          <Title size={32} style={{ textAlign: 'center' }}>What&apos;s your band?</Title>
          <Body style={{ textAlign: 'center' }}>Three parts, just like test day.</Body>
        </View>
        {why ? <Body bold accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>{why}</Body> : null}
        <Button icon={why ? 'again' : 'mic'} disabled={checking} label={why ? 'Try again' : `${full.title}, ${full.time}`} onPress={() => start(full.id)} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {single.map((m) => (
            <Tile key={m.id} accessibilityLabel={`Part ${m.id}: ${m.title}, ${m.time}. ${m.what}`} onPress={() => start(m.id)} style={s.part}>
              <Title size={34} accessibilityRole="text">{m.id}</Title><Body bold small style={{ color: '#ffffff' }}>{m.title}</Body><Body small>{m.brief}</Body><Body small>{m.time}</Body>
            </Tile>
          ))}
        </View>
        <Fold title="How it works">
          {single.map((m) => <Body key={m.id}><Body bold>Part {m.id}. </Body>{m.what}</Body>)}
          <Body>Marked on {CRITERION_IDS.map((c) => CRITERIA[c].toLowerCase()).join(', ')}, a quarter each, using the public IELTS band descriptions.</Body>
          <Body>The questions are our own, on themes test takers often report. The test is the same for Academic and General Training.</Body>
        </Fold>
        <FinePrint first="Practice only, not linked to or approved by IELTS." />
      </ScrollView>
    </Screen>
  );
}
const s = StyleSheet.create({
  page: { width: '100%', maxWidth: 600, alignSelf: 'center', paddingHorizontal: 20, gap: 18, flexGrow: 1, justifyContent: 'space-evenly' },
  part: { flex: 1, alignItems: 'center', paddingHorizontal: 4, paddingVertical: 14 },
});
