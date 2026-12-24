import { FamiljenGrotesk_600SemiBold } from '@expo-google-fonts/familjen-grotesk/600SemiBold';
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { StoreProvider } from '@/practice/store';
import { F, MOODS } from '@/ui/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({ [F.title]: FamiljenGrotesk_600SemiBold, [F.body]: Figtree_400Regular, [F.bold]: Figtree_700Bold });
  const [saved, setSaved] = useState(false);
  const onReady = useCallback(() => setSaved(true), []);
  const fonts = loaded || !!error; // without the fonts the app still works in the system font
  useEffect(() => { if (fonts && saved) SplashScreen.hideAsync(); }, [fonts, saved]);

  return (
    <StoreProvider onReady={onReady}>
      <StatusBar style="light" />
      {fonts ? <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: MOODS.own.deep } }} /> : null}
    </StoreProvider>
  );
}
