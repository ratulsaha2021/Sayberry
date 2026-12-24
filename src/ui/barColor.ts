import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Platform } from 'react-native';

/** On the web, the phone's status bar takes the colour of the screen in front. */
export const useBarColor = (color: string) => useFocusEffect(useCallback(() => {
  if (Platform.OS === 'web') document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
}, [color]));
