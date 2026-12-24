import { useState, useSyncExternalStore } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { installWay, STEPS, type Way } from '@/web/install';
import { Body, Button, Icon, Title } from './kit';
import { Head } from './Mascot';
import { useTheme } from './theme';

type Offer = Event & { prompt: () => Promise<unknown> };
const page = () => window as unknown as { installOffer?: Offer | null; installed?: boolean };
const onChange = (tell: () => void) => {
  if (Platform.OS !== 'web') return () => {};
  window.addEventListener('installoffer', tell);
  return () => window.removeEventListener('installoffer', tell);
};
const way = (): Way => {
  if (Platform.OS !== 'web') return 'none';
  const opened = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
  return installWay({ ua: navigator.userAgent, touch: navigator.maxTouchPoints > 1, installed: opened || !!page().installed, offer: !!page().installOffer });
};

/** Puts Sayberry on the home screen. Shows nothing where that is impossible or already done. */
export function GetApp() {
  const t = useTheme();
  const how = useSyncExternalStore(onChange, way, () => 'none' as Way);
  const [open, setOpen] = useState(false);
  if (how === 'none') return null;
  const press = async () => {
    const offer = page().installOffer;
    if (how !== 'ask' || !offer) return setOpen(true);
    // One offer works once. Chrome sends a new one if the person says no.
    page().installOffer = null;
    await offer.prompt().catch(() => {});
    window.dispatchEvent(new Event('installoffer'));
  };
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel="Get the app" hitSlop={6} onPress={press} style={({ pressed }) => [s.pill, { backgroundColor: t.card, borderColor: t.line, opacity: pressed ? 0.6 : 1 }]}>
        <Icon name="get" color={t.a} size={16} /><Body small bold style={{ color: t.ink }}>Get app</Body>
      </Pressable>
      {open && how !== 'ask' ? (
        <Modal transparent animationType="fade" onRequestClose={() => setOpen(false)}>
          <View style={s.shade}>
            <View style={[s.card, { backgroundColor: t.bg, borderColor: t.line }]}>
              <Head who="own" size={96} glad />
              <Title style={{ textAlign: 'center' }}>Keep Sayberry on your phone</Title>
              <Body style={{ textAlign: 'center' }}>{STEPS[how]}</Body>
              <Button label="Got it" onPress={() => setOpen(false)} style={{ alignSelf: 'stretch', marginTop: 8 }} />
            </View>
          </View>
        </Modal>
      ) : null}
    </>
  );
}

const s = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 34, borderRadius: 17, borderWidth: 1, paddingHorizontal: 11 },
  shade: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#000000b0' },
  card: { width: '100%', maxWidth: 380, alignItems: 'center', gap: 10, padding: 24, borderRadius: 28, borderWidth: 1 },
});
