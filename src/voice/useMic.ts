import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState, type RecordingOptions } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { longPauses } from '@/practice/speech';
import { readClip } from './read';

/* One channel at a modest bit rate: plenty for speech, and a full minute stays well under a megabyte. */
const OPTIONS: RecordingOptions = {
  ...RecordingPresets.HIGH_QUALITY,
  numberOfChannels: 1, bitRate: 64_000, isMeteringEnabled: true,
  // No bitsPerSecond here: browsers share it out between audio and video. Without it they use bitRate for the voice.
  web: { mimeType: 'audio/webm' },
};
export interface Clip {
  mime: string; data: string; seconds: number;
  /** Nothing but silence, as from a muted microphone. It must not be sent: the AI may invent words for it. */
  silent: boolean;
  /** Silences of a second or more between words, or null if that could not be measured. */
  pauses: number | null;
}
/** Even quiet speech peaks well above this many dB. */
const SILENCE = -55;
export const NO_SOUND = 'No sound. Is your microphone muted?';
export type MicProblem = 'denied' | 'failed';

export function useMic() {
  const recorder = useAudioRecorder(OPTIONS);
  const status = useAudioRecorderState(recorder, 100);
  const [on, setOn] = useState(false);
  const busy = useRef(false);
  const levels = useRef<{ at: number; db: number }[]>([]);
  useEffect(() => {
    if (on && status.isRecording && status.metering !== undefined) levels.current.push({ at: status.durationMillis / 1000, db: status.metering });
  }, [on, status]);

  const start = useCallback(async (): Promise<MicProblem | null> => {
    if (busy.current) return null;
    busy.current = true;
    try {
      if (!(await requestRecordingPermissionsAsync()).granted) return 'denied';
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      levels.current = [];
      recorder.record();
      setOn(true);
      return null;
    } catch (e) {
      console.warn('Could not record', e);
      return 'failed';
    } finally { busy.current = false; }
  }, [recorder]);

  /** Stops, and gives back the recording unless it is thrown away or too short to hold a word. */
  const stop = useCallback(async (keep = true): Promise<Clip | null> => {
    if (busy.current) return null;
    busy.current = true;
    try {
      const seconds = recorder.getStatus().durationMillis / 1000;
      await recorder.stop();
      setOn(false);
      // Without this, iPhones play the AI's voice quietly through the earpiece.
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      const uri = recorder.uri;
      if (!uri) return null;
      const heard = levels.current;
      const clip = await readClip(uri, heard.length > 3 && heard.every((l) => l.db < SILENCE));
      return keep && seconds >= 0.6 ? { ...clip, seconds, pauses: longPauses(heard) } : null;
    } finally { setOn(false); busy.current = false; }
  }, [recorder]);

  // Leaving the screen must always switch the microphone off.
  useEffect(() => () => { try { if (recorder.isRecording) recorder.stop().catch(() => {}); } catch { /* already released */ } }, [recorder]);

  // -50 dB is a quiet room and -10 dB is a loud voice.
  const level = on ? Math.min(1, Math.max(0, ((status.metering ?? -30) + 50) / 40)) : 0;
  return { on, seconds: on ? status.durationMillis / 1000 : 0, level, start, stop };
}
