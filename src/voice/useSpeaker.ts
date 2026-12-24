import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Reads the AI's lines aloud with the voice built into the phone or browser. It costs nothing. */
export function useSpeaker() {
  const [speaking, setSpeaking] = useState(false);
  const turn = useRef(0);
  const hush = useCallback(() => { turn.current++; setSpeaking(false); Speech.stop().catch(() => {}); }, []);
  const say = useCallback((text: string, language = 'en-US') => {
    const mine = ++turn.current;
    // The line being cut off also reports that it ended, which must not count as the end of this one.
    const over = () => { if (turn.current === mine) setSpeaking(false); };
    Speech.stop().catch(() => {});
    setSpeaking(true);
    Speech.speak(text, { language, onDone: over, onStopped: over, onError: over });
  }, []);
  useEffect(() => () => { Speech.stop().catch(() => {}); }, []);
  return { speaking, say, hush };
}
