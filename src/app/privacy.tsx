import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AI_KEEPS, AI_NAME } from '@/ai/provider';
import { NAME } from '@/brand';
import { useStore } from '@/practice/store';
import { fresh } from '@/practice/record';
import { Body, Button, Screen, Title } from '@/ui/kit';
import { pageMeta } from '@/meta';

const PARTS: [string, string][] = [
  ['Your voice and answers', `The microphone is on only while you record an answer. The recording, or the answer you type, goes through our server to ${AI_NAME} together with the conversation so far and any details you added. Our server passes them on and does not store them. ${AI_KEEPS} Leave out names, health details and anything else private.`],
  ['Your progress', `Your conversations, scores and streak are saved on your device, not on our server. If your phone backs up app data, that backup may include them. ${NAME} has no accounts, ads or tracking.`],
  ['The voice you hear', 'Lines are read aloud by the voice built into your phone or browser. Some browsers create that voice online.'],
  ['Reports', 'If you report feedback, its text is sent to our server log so the developer can review it. It may quote words you said.'],
  ['Internet address', 'Our server uses your internet address for a short time to limit how many requests one person can make, and your country to decide whether the AI can be offered there.'],
  ['Age', `${NAME} is for adults aged 18 and over.`],
];

export const generateMetadata = () => pageMeta(`Privacy | ${NAME}`);
export default function Privacy() {
  const inset = useSafeAreaInsets();
  const { save, update } = useStore();
  return (
    <Screen mood="own"><ScrollView contentContainerStyle={{ width: '100%', maxWidth: 680, alignSelf: 'center', gap: 22, paddingHorizontal: 18, paddingTop: inset.top + 28, paddingBottom: inset.bottom + 28 }}>
      <View><Title size={32}>Privacy</Title><Body small>Last updated 24 December 2026</Body></View>
      {PARTS.map(([title, text]) => <View key={title} style={{ gap: 4 }}><Title size={20}>{title}</Title><Body>{text}</Body></View>)}
      <View style={{ gap: 10 }}>
        <Title size={20}>Delete your data</Title>
        <Body>{save.talks.length || save.days.length ? 'This erases every saved conversation, score and streak on this device. It cannot be undone.' : 'Nothing is saved on this device.'}</Body>
        {save.talks.length || save.days.length ? <Button look="quiet" label="Erase everything" onPress={() => update(() => fresh())} /> : null}
      </View>
      <Button label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
    </ScrollView></Screen>
  );
}
