import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/* Small vibrations on phones. Browsers and phones without them simply do nothing. */
const phone = Platform.OS !== 'web';
export const tick = () => { if (phone) Haptics.selectionAsync().catch(() => {}); };
export const cheer = () => { if (phone) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };
