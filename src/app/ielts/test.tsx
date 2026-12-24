import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AiError, hearAnswer, markTest, WHY, type Sound } from '@/ai/client';
import { isMode, LONGEST, makePlan, MODES, PREP_SECONDS, type Card, type Mode, type Said } from '@/practice/ielts';
import { addTest, recentTopics } from '@/practice/record';
import { useStore } from '@/practice/store';
import { Body, Button, IconButton, Screen, Title, Tool } from '@/ui/kit';
import { clock, Header, leave, MicButton } from '@/ui/live';
import { Mascot, type Act } from '@/ui/Mascot';
import { F, useTheme } from '@/ui/theme';
import { Appear } from '@/ui/Voiceprint';
import { NO_SOUND, useMic } from '@/voice/useMic';
import { useSpeaker } from '@/voice/useSpeaker';

type Entry = Said & { sound: Sound; state: 'sending' | 'done' | 'failed'; follow: boolean; audio?: { mime: string; data: string } };
type Stage = 'ask' | 'prep' | 'wait' | 'over' | 'marking';
const why = (e: unknown) => WHY[e instanceof AiError ? e.problem : 'failed'];
const pause = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

export default function TestScreen() {
  const { mode } = useLocalSearchParams<{ mode: string }>();
  return <Screen mood="ielts"><Test key={mode} mode={isMode(mode) ? mode : 'full'} /></Screen>;
}

function Test({ mode }: { mode: Mode }) {
  // Keeps the screen on while you prepare and talk. Some browsers refuse, and then letting go fails too: neither may stop the test.
  useEffect(() => {
    const awake = activateKeepAwakeAsync('ielts').then(() => true, () => false);
    return () => { void awake.then((yes) => (yes ? deactivateKeepAwake('ielts') : undefined)).catch(() => {}); };
  }, []);
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { save, update } = useStore();
  const mic = useMic();
  const { speaking, say: speak, hush } = useSpeaker();
  const sound = save.sound;
  const say = useCallback((text: string) => { if (sound) speak(text, 'en-GB'); }, [sound, speak]);

  const [plan] = useState(() => makePlan(mode, recentTopics(save)));
  const [steps, setSteps] = useState(plan.steps);
  const [at, setAt] = useState(0);
  const [stage, setStage] = useState<Stage>(plan.steps[0].card ? 'prep' : 'ask');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [problem, setProblem] = useState('');
  const [leaving, setLeaving] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [notes, setNotes] = useState('');
  const here = useRef(true);
  useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);
  const step = steps[at];
  const finished = stage === 'over' || stage === 'marking';

  const opened = useRef(false);
  useEffect(() => { if (!opened.current) { opened.current = true; say(plan.steps[0].say); } }, [plan, say]);

  // A test takes a quarter of an hour, so one wrong tap must not throw it away.
  const started = entries.length > 0;
  const back = useCallback(() => { if (started) setLeaving(true); else leave(); }, [started]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { back(); return true; });
    return () => sub.remove();
  }, [back]);

  /** Sends one recording. The next question does not wait for it, so this must never lose an answer. */
  const deliver = useCallback(async (i: number, e: Entry) => {
    const set = (x: Partial<Entry>) => { if (here.current) setEntries((all) => all.map((old, k) => (k === i ? { ...old, ...x } : old))); };
    set({ state: 'sending' });
    for (let go = 0; ; go++) {
      try {
        const r = await hearAnswer({ part: e.part, q: e.q, follow: e.follow, audio: e.audio! });
        set({ state: 'done', text: r.heard, sound: r.sound, audio: undefined });
        if (!r.heard && here.current) setProblem("I didn't catch your last answer. Move closer.");
        return r;
      } catch (err) {
        if (go < 1 && err instanceof AiError && (err.problem === 'busy' || err.problem === 'failed') && here.current) { await pause(8000); continue; }
        set({ state: 'failed' });
        if (here.current) setProblem(`${why(err)} Your answers are kept.`); // say so now, not after fourteen questions
        return null;
      }
    }
  }, []);

  const goTo = useCallback((next: number, list: typeof steps) => {
    setAt(next);
    if (next >= list.length) { setStage('over'); say('Thank you. That is the end of the speaking test.'); return; }
    setStage(list[next].card ? 'prep' : 'ask');
    say(list[next].say);
  }, [say]);

  const record = useCallback(async (e: Entry) => {
    const i = entries.length;
    setEntries((all) => [...all, e]);
    if (!e.audio) return goTo(at + 1, steps);
    const sent = deliver(i, e);
    if (!e.follow) return goTo(at + 1, steps);
    // In the discussion the examiner reacts to what you said. If that takes too long, the next planned question is asked.
    setStage('wait');
    const r = await Promise.race([sent, pause(15_000).then(() => null)]);
    if (!here.current) return;
    const list = r?.follow ? [...steps.slice(0, at + 1), { part: 3 as const, q: r.follow, say: r.follow }, ...steps.slice(at + 1)] : steps;
    setSteps(list);
    goTo(at + 1, list);
  }, [at, deliver, entries.length, goTo, steps]);

  const { on, seconds, start, stop } = mic;
  const finish = useCallback(async () => {
    try {
      const clip = await stop();
      if (!clip) return setProblem('Too short. Tap, speak, tap again.');
      if (clip.silent) return setProblem(NO_SOUND);
      setProblem('');
      await record({ part: step.part, q: step.q, text: '', seconds: Math.min(clip.seconds, 200), pauses: clip.pauses, sound: null, state: 'sending', follow: !!step.follow, audio: { mime: clip.mime, data: clip.data } });
    } catch (e) { console.warn(e); setProblem('That did not record. Try again?'); }
  }, [record, step, stop]);
  const most = step ? LONGEST[step.part] : 0;
  const limit = on && seconds >= most;
  useEffect(() => { if (limit) void Promise.resolve().then(finish); }, [limit, finish]);

  const tapMic = async () => {
    if (on) return finish();
    hush(); setProblem('');
    const p = await start();
    if (p) setProblem(p === 'denied' ? 'The microphone is blocked. Allow it in your settings.' : 'Another app is using the microphone. Close it.');
  };
  const skip = () => { hush(); setProblem(''); void record({ part: step.part, q: step.q, text: '', seconds: 0, pauses: null, sound: null, state: 'done', follow: false }); };
  const ready = useCallback(() => { setStage('ask'); say('Please start speaking now.'); }, [say]);

  const sending = entries.some((e) => e.state === 'sending');
  const failed = entries.filter((e) => e.state === 'failed').length;
  const heard = entries.some((e) => e.state === 'done' && e.text && e.sound);
  // One after another: all at once would run into the free limit.
  const resend = async () => { setProblem(''); for (const [i, e] of entries.entries()) if (e.state === 'failed' && !(await deliver(i, e))) return; };
  const mark = async () => {
    hush(); setStage('marking'); setProblem('');
    try {
      const said = entries.filter((e) => e.state === 'done').map(({ part, q, text, seconds: sec, pauses, sound: heardAs }) => ({ part, q, text, seconds: sec, pauses, sound: heardAs }));
      const report = await markTest(said);
      if (!here.current) return;
      const now = Date.now();
      const id = `${now.toString(36)}ielts`;
      update((x) => addTest(x, { id, at: now, mode, complete: at >= steps.length && !failed, used: plan.used, said: said.map(({ sound: _, ...rest }) => rest), report }));
      router.replace({ pathname: '/ielts/[id]', params: { id } });
    } catch (e) {
      if (!here.current) return;
      setStage('over'); setProblem(why(e));
    }
  };

  const title = finished ? 'Done' : mode === 'full' ? `Part ${step.part}` : MODES.find((m) => m.id === mode)!.title;
  const { height } = useWindowDimensions();
  const waiting = stage === 'wait' || stage === 'marking' || (finished && sending);
  const act: Act = on ? 'listen' : waiting ? 'think' : problem ? 'oops' : speaking ? 'talk' : finished ? (failed ? 'oops' : 'happy') : 'idle';
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Header title={title} onBack={back} done={at} of={steps.length}>
        {finished || step.card || !sound ? null : <IconButton name={hidden ? 'hide' : 'eye'} label={hidden ? 'Show the question' : 'Hide the question'} onPress={() => setHidden(!hidden)} />}
        <IconButton name={sound ? 'sound' : 'mute'} label={sound ? 'Turn the voice off' : 'Turn the voice on'}
          onPress={() => { if (sound) hush(); update((x) => ({ ...x, sound: !x.sound })); }} />
      </Header>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.page, { gap: 14, paddingVertical: 10, flexGrow: 1, justifyContent: 'center' }]}>
        <View style={{ alignItems: 'center' }}><Mascot who="ielts" size={!finished && step.card ? Math.max(90, Math.min(170, height - 640)) : Math.max(120, Math.min(300, height - 470))} act={act} level={mic.level} /></View>
        {finished ? (
          <View style={{ gap: 6 }}>
            <Title size={32} style={{ textAlign: 'center' }}>{stage === 'marking' ? 'Marking…' : sending ? 'Sending…' : failed ? 'Not sent yet' : heard ? 'Well done!' : 'Nothing heard'}</Title>
            {failed && !sending ? <Body style={{ textAlign: 'center' }}>{failed} {failed === 1 ? 'answer is' : 'answers are'} waiting. Keep this page open.</Body> : null}
          </View>
        ) : step.card ? (
          <>
            <TaskCard card={step.card} />
            <TextInput value={notes} onChangeText={setNotes} multiline maxLength={600} accessibilityLabel="Your notes" placeholder="Notes" placeholderTextColor={t.mute}
              style={[s.notes, { backgroundColor: t.card, color: t.ink, borderColor: t.line }]} />
          </>
        ) : (
          <Appear key={at} style={{ alignItems: 'center' }}>
            {hidden && sound ? null : <Title size={step.q.length > 90 ? 23 : 28} accessibilityRole="text" accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>{step.q}</Title>}
            <View style={{ height: 44 }}>{!on && sound && stage === 'ask' ? <IconButton name={speaking ? 'close' : 'again'} label={speaking ? 'Stop the voice' : 'Hear it again'} color={t.a} onPress={() => (speaking ? hush() : say(step.q))} /> : null}</View>
          </Appear>
        )}
      </ScrollView>

      <View style={[s.page, { paddingBottom: inset.bottom + 14, gap: 10 }]}>
        {leaving ? (
          <>
            <Body bold style={{ textAlign: 'center' }}>Leave? Your answers will be lost.</Body>
            <Button label="Keep going" onPress={() => setLeaving(false)} />
            <Button look="quiet" label="Leave" onPress={leave} />
          </>
        ) : (
          <>
            {problem ? <Body bold accessibilityLiveRegion="assertive" style={{ textAlign: 'center' }}>{problem}</Body> : null}
            {finished ? (waiting ? null : (
              <>
                {failed ? <Button icon="send" label="Send again" onPress={resend} /> : null}
                {heard ? <Button icon="star" look={failed ? 'quiet' : 'main'} label={failed ? 'Mark without them' : problem ? 'Try again' : 'See my band'} onPress={mark} /> : null}
                {!heard && !failed ? <Button label="Back" onPress={leave} /> : null}
              </>
            )) : stage === 'prep' ? <Prep onReady={ready} /> : (
              <MicButton name="ielts" mic={mic} onPress={tapMic} disabled={stage === 'wait'} most={most} note={stage === 'wait' ? undefined : step.card ? 'Talk for 1 to 2 minutes' : started ? undefined : 'Tap to talk'}
                left={on ? <Tool name="again" label="Redo" hint="Start this answer again" onPress={() => { stop(false).catch(() => {}); }} /> : stage === 'ask' ? <Tool name="next" label="Skip" hint="Skip this question" onPress={skip} /> : null}
                right={!on && stage === 'ask' && started ? <Tool name="done" label="End" hint="End the test" onPress={() => { hush(); setStage('over'); }} /> : null} />
            )}
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

function TaskCard({ card }: { card: Card }) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: 18, padding: 18, gap: 5 }}>
      <Title size={23} accessibilityRole="text">{card.task}</Title>
      {card.points.map((p) => <View key={p} style={{ flexDirection: 'row', gap: 10, paddingLeft: 6 }}><Body>•</Body><Body style={{ flex: 1 }}>{p}</Body></View>)}
      <Body>{card.last}</Body>
    </View>
  );
}

/** One minute to prepare. It follows the clock, so it stays right if the app is in the background for a moment. */
function Prep({ onReady }: { onReady: () => void }) {
  const [left, setLeft] = useState(PREP_SECONDS);
  useEffect(() => {
    const end = Date.now() + PREP_SECONDS * 1000;
    const timer = setInterval(() => {
      const rest = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(rest);
      if (!rest) { clearInterval(timer); onReady(); }
    }, 250);
    return () => clearInterval(timer);
  }, [onReady]);
  return (
    <View style={{ gap: 12 }}>
      <View style={{ alignItems: 'center' }} accessible accessibilityLabel={`${left} seconds to prepare`}>
        <Title size={56} style={{ fontVariant: ['tabular-nums'] }}>{clock(left)}</Title>
      </View>
      <Button look="quiet" icon="mic" label="I'm ready" onPress={onReady} />
    </View>
  );
}

const s = StyleSheet.create({
  page: { width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 18 },
  notes: { borderWidth: 1, borderRadius: 18, padding: 14, minHeight: 64, fontFamily: F.body, fontSize: 16, lineHeight: 22, textAlignVertical: 'top' },
});
