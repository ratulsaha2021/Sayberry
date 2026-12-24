import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AiError, getFeedback, takeTurn, WHY, type Answer } from '@/ai/client';
import { useReady } from '@/ai/useReady';
import { addTalk, type Draft } from '@/practice/record';
import { ANSWERS, findScene, LEVELS, MAX_SECONDS, OWN, type Level, type Scene } from '@/practice/scenes';
import { missionsFor, type Mission } from '@/practice/missions';
import { countWords } from '@/practice/speech';
import { useStore } from '@/practice/store';
import { Body, Button, FinePrint, Icon, IconButton, Line, Screen, TextLink, Title, Tool } from '@/ui/kit';
import { Header, MicButton, Missions } from '@/ui/live';
import { Burst, Mascot, type Act } from '@/ui/Mascot';
import { F, useTheme } from '@/ui/theme';
import { cheer, tick } from '@/ui/touch';
import { Appear } from '@/ui/Voiceprint';
import { NO_SOUND, useMic } from '@/voice/useMic';
import { useSpeaker } from '@/voice/useSpeaker';
import { NAME } from '@/brand';
import { pageMeta } from '@/meta';

const why = (e: unknown) => WHY[e instanceof AiError ? e.problem : 'failed'];

export const generateMetadata = () => pageMeta(`Practise talking | ${NAME}`);
export default function TalkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scene = findScene(id);
  const [draft, setDraft] = useState<Draft | null>(null);
  const { now } = useStore();
  if (!scene) return <Screen mood="own"><View style={{ flex: 1, justifyContent: 'center', gap: 16, padding: 24 }}><Title>Not found</Title><Button label="Home" onPress={() => router.replace('/')} /></View></Screen>;
  const missions = missionsFor(scene.id, now);
  return (
    <Screen mood={scene.id}>
      {draft ? <Live scene={scene} first={draft} missions={missions} /> : <Brief scene={scene} onStart={(level, about) => setDraft({ scene: scene.id, level, about, lines: [{ by: 'them', text: scene.opens }] })} />}
    </Screen>
  );
}

function Brief({ scene, onStart }: { scene: Scene; onStart: (level: Level, about: string) => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const own = scene.id === OWN.id;
  const [level, setLevel] = useState<Level>(1);
  const [about, setAbout] = useState('');
  const [more, setMore] = useState(own);
  const [settled, setSettled] = useState(false);
  const { why: down, checking, go } = useReady();
  useEffect(() => { const timer = setTimeout(() => setSettled(true), 2400); return () => clearTimeout(timer); }, []);
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Header title={own ? 'Berry' : scene.who} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.page, { flexGrow: 1, justifyContent: 'space-evenly', gap: 20, paddingBottom: inset.bottom + 20 }]}>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Mascot who={scene.id} size={Math.max(130, Math.min(260, height - (more ? 540 : 460)))} act={settled ? 'idle' : 'hi'} />
          <Title size={27} style={{ textAlign: 'center' }}>{own ? 'What’s on your mind?' : scene.goal}</Title>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel="How should they treat you?">
          {LEVELS.map((name, i) => (
            <Pressable key={name} accessibilityRole="radio" accessibilityState={{ checked: level === i }} onPress={() => { setLevel(i as Level); tick(); }}
              style={[s.level, { borderColor: level === i ? t.a : t.line, backgroundColor: level === i ? t.a : t.card }]}>
              <Body bold style={{ color: level === i ? t.onA : t.ink }}>{name}</Body>
            </Pressable>
          ))}
        </View>
        {more ? (
          <TextInput value={about} onChangeText={setAbout} multiline maxLength={400} accessibilityLabel={scene.ask} placeholder={scene.ask} placeholderTextColor={t.mute}
            style={[s.input, { backgroundColor: t.card, color: t.ink, borderColor: t.line, minHeight: 84 }]} />
        ) : <TextLink label="Add details" onPress={() => setMore(true)} />}
        <View style={{ gap: 14 }}>
          {down ? <Body bold accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>{down}</Body> : null}
          <Button icon={down ? 'again' : 'mic'} label={down ? 'Try again' : 'Start'} disabled={checking || (own && about.trim().length < 10)} onPress={() => go(() => onStart(level, about.trim()))} />
          <FinePrint />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Live({ scene, first, missions }: { scene: Scene; first: Draft; missions: Mission[] }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { save, update } = useStore();
  const mic = useMic();
  const { speaking, say, hush } = useSpeaker();
  const [draft, setDraft] = useState(first);
  const [spoken, setSpoken] = useState({ words: 0, seconds: 0 });
  const [step, setStep] = useState<'you' | 'thinking' | 'over' | 'scoring'>('you');
  const [won, setWon] = useState<string[]>([]);
  const [problem, setProblem] = useState('');
  const [retry, setRetry] = useState<{ answer: Answer; seconds: number } | null>(null);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState('');
  const [script, setScript] = useState(false);
  const [cheers, setCheers] = useState(0);
  const [glad, setGlad] = useState(false);
  const { height } = useWindowDimensions();
  // The mouth moves for a new line even if the voice is off or the phone has none.
  const [chat, setChat] = useState(true);
  useEffect(() => { const timer = setTimeout(() => setChat(false), Math.min(4500, 600 + draft.lines[draft.lines.length - 1].text.length * 40)); return () => clearTimeout(timer); }, [draft.lines]);
  useEffect(() => { if (!cheers) return; const timer = setTimeout(() => setGlad(false), 1500); return () => clearTimeout(timer); }, [cheers]);
  const here = useRef(true);
  useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);

  const answers = draft.lines.filter((l) => l.by === 'you').length;
  const sound = save.sound;
  const opened = useRef(false);
  useEffect(() => { if (!opened.current) { opened.current = true; if (sound) say(first.lines[0].text); } }, [first, say, sound]);

  const send = useCallback(async (answer: Answer, seconds: number) => {
    setStep('thinking'); setProblem(''); setRetry(null);
    try {
      const r = await takeTurn(draft, answer);
      if (!here.current) return;
      if (!r.heard) { setStep('you'); setProblem("I didn't catch that. Try again?"); return; }
      setDraft((d) => ({ ...d, lines: [...d.lines, { by: 'you', text: r.heard }, { by: 'them', text: r.say }] })); setChat(true);
      if (seconds) setSpoken((x) => ({ words: x.words + countWords(r.heard), seconds: x.seconds + seconds }));
      const fresh = missions.filter((m) => !won.includes(m.id) && m.done(r.heard, seconds)).map((m) => m.id);
      if (fresh.length) { setWon([...won, ...fresh]); setGlad(true); setCheers((n) => n + 1); cheer(); }
      setStep(r.end ? 'over' : 'you');
      if (sound) say(r.say);
    } catch (e) {
      if (!here.current) return;
      setStep('you'); setProblem(why(e)); setRetry({ answer, seconds });
    }
  }, [draft, missions, say, sound, won]);

  const { on, seconds, start, stop } = mic;
  const finish = useCallback(async () => {
    try {
      const clip = await stop();
      if (clip?.silent) setProblem(NO_SOUND);
      else if (clip) await send({ audio: { mime: clip.mime, data: clip.data } }, clip.seconds);
      else setProblem('Too short. Tap, speak, tap again.');
    } catch (e) { console.warn(e); setProblem('That did not record. Try again?'); }
  }, [send, stop]);
  const limit = on && seconds >= MAX_SECONDS;
  useEffect(() => { if (limit) void Promise.resolve().then(finish); }, [limit, finish]);

  const tapMic = async () => {
    if (on) return finish();
    hush(); setProblem(''); setRetry(null);
    const p = await start();
    if (p) setProblem(p === 'denied' ? 'The microphone is blocked. Allow it in your settings, or type.' : 'Another app is using the microphone. Close it, or type.');
  };
  const sendText = () => { const typed = text.trim(); if (!typed) return; hush(); setText(''); void send({ text: typed }, 0); };

  const score = async () => {
    hush(); setStep('scoring'); setProblem(''); setRetry(null);
    try {
      const report = await getFeedback(draft);
      if (!here.current) return;
      const at = Date.now();
      const id = `${at.toString(36)}${draft.scene}`;
      update((x) => addTalk(x, { id, at, scene: draft.scene, level: draft.level, lines: draft.lines, ...spoken, won, report }));
      router.replace({ pathname: '/result/[id]', params: { id } });
    } catch (e) {
      if (!here.current) return;
      setStep('over'); setProblem(why(e));
    }
  };

  const over = step === 'over' || step === 'scoring', busy = step === 'thinking' || step === 'scoring';
  const act: Act = glad ? 'happy' : on ? 'listen' : busy ? 'think' : problem ? 'oops' : speaking || chat ? 'talk' : step === 'over' ? 'hi' : 'idle';
  const line = draft.lines[draft.lines.length - 1].text;
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Header title={scene.id === OWN.id ? 'Berry' : scene.who} done={answers} of={ANSWERS}>
        <IconButton name={script ? 'close' : 'words'} label={script ? 'Hide the conversation' : 'Show the conversation'} onPress={() => setScript(!script)} />
        <IconButton name={sound ? 'sound' : 'mute'} label={sound ? 'Turn the voice off' : 'Turn the voice on'}
          onPress={() => { if (sound) hush(); update((x) => ({ ...x, sound: !x.sound })); }} />
      </Header>
      <View style={[s.page, { paddingTop: 6 }]}><Missions missions={missions} won={won} /></View>
      {script ? (
        <ScrollView contentContainerStyle={[s.page, { gap: 16, paddingVertical: 20 }]}>
          {draft.lines.map((l, i) => <Line key={i} by={l.by}><Body>{l.text}</Body></Line>)}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={[s.page, { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 10 }]}>
          <View>
            <Mascot who={scene.id} size={Math.max(110, Math.min(300, height - (typing ? 470 : 520)))} act={act} level={mic.level} />
            {cheers ? <Burst key={cheers} who={scene.id} /> : null}
          </View>
          <Appear key={draft.lines.length} style={{ alignItems: 'center' }}>
            <Title size={line.length > 90 ? 22 : 26} accessibilityRole="text" accessibilityLiveRegion="polite" style={{ textAlign: 'center', opacity: busy ? 0.5 : 1 }}>{line}</Title>
            <View style={{ height: 44 }}>{on || busy ? null : <IconButton name={speaking ? 'close' : 'again'} label={speaking ? 'Stop the voice' : 'Hear it again'} color={t.a} onPress={() => (speaking ? hush() : say(line))} />}</View>
          </Appear>
        </ScrollView>
      )}

      <View style={[s.page, { paddingBottom: inset.bottom + 14, gap: 10 }]}>
        {problem ? <Body bold accessibilityLiveRegion="assertive" style={{ textAlign: 'center' }}>{problem}</Body> : null}
        {over ? <Button icon="star" label={step === 'scoring' ? 'Scoring…' : problem ? 'Try again' : 'See my score'} disabled={step === 'scoring'} onPress={score} /> : retry ? <Button icon="send" label="Send again" onPress={() => send(retry.answer, retry.seconds)} /> : null}
        {over ? null : typing ? (
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end' }}>
            <IconButton name="mic" label="Speak instead" onPress={() => setTyping(false)} />
            <TextInput value={text} onChangeText={setText} multiline maxLength={1500} autoFocus accessibilityLabel="Your answer" placeholder="Type" placeholderTextColor={t.mute}
              style={[s.input, { flex: 1, color: t.ink, backgroundColor: t.card, borderColor: t.line, minHeight: 52, maxHeight: 130 }]} />
            <Pressable accessibilityRole="button" accessibilityLabel="Send" disabled={!text.trim() || busy} onPress={sendText} style={[s.send, { backgroundColor: t.a, opacity: !text.trim() || busy ? 0.5 : 1 }]}><Icon name="send" color={t.onA} /></Pressable>
          </View>
        ) : (
          <MicButton name={scene.id} mic={mic} onPress={tapMic} disabled={busy} note={!answers && !busy ? 'Tap to talk' : undefined}
            left={on ? <Tool name="close" label="Cancel" onPress={() => { stop(false).catch(() => {}); }} /> : busy ? null : <Tool name="keys" label="Type" hint="Type instead" onPress={() => setTyping(true)} />}
            right={!on && answers > 0 && !busy ? <Tool name="done" label="Finish" hint="Finish and see my score" onPress={score} /> : null} />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
const s = StyleSheet.create({
  page: { width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 18 },
  input: { borderWidth: 1, borderRadius: 18, padding: 14, fontFamily: F.body, fontSize: 16, lineHeight: 22, textAlignVertical: 'top' },
  level: { flex: 1, minHeight: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  send: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});
