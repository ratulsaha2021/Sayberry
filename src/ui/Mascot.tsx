import { useEffect, useId, useMemo, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { EYES, MOUTHS, parts, still, svg } from './cast';
import { moodOf } from './theme';
import { useStill } from './Voiceprint';

const useNativeDriver = Platform.OS !== 'web';
const ease = Easing.inOut(Easing.quad);
const to = (v: Animated.Value, toValue: number, duration: number, easing = ease) => Animated.timing(v, { toValue, duration, easing, useNativeDriver });

/** What the character is doing. */
export type Act = 'idle' | 'hi' | 'talk' | 'listen' | 'think' | 'happy' | 'oops';

/** Where the hands go, in the 200 by 200 drawing: left x, y, right x, y. Then how far the right hand waves, and how it moves up and down. */
const HANDS: Record<Act, [number, number, number, number, number, number]> = {
  idle: [35, 138, 165, 138, 0, 1.5], hi: [35, 138, 178, 74, 9, 2], talk: [32, 124, 168, 116, 3, 6], listen: [35, 138, 164, 90, 0, 1],
  think: [35, 138, 126, 150, 1, 1.5], happy: [26, 66, 174, 66, 3, 8], oops: [48, 128, 152, 128, 0, 1],
};
const LOOK: Record<Act, [number, number]> = { idle: [0, 0], hi: [0, 0], talk: [0, 0], listen: [2, -1], think: [5, -7], happy: [0, 0], oops: [0, 3] };
const MOUTH: Record<Act, keyof typeof MOUTHS> = { idle: 'smile', hi: 'laugh', talk: 'talk', listen: 'small', think: 'hmm', happy: 'laugh', oops: 'oops' };
const BEAT: Record<Act, [ms: number, rise: number, squash: number]> = { idle: [1500, 3, 0.02], hi: [420, 6, 0.03], talk: [330, 3, 0.025], listen: [1100, 2, 0.015], think: [900, 3, 0.02], happy: [250, 17, 0.07], oops: [1700, 1, 0.03] };

/** A living character. `level` is how loud you are, from 0 to 1, while it listens. */
export function Mascot({ who, size, act = 'idle', level = 0 }: { who: string; size: number; act?: Act; level?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const calm = useStill();
  const mood = moodOf(who);
  const k = size / 200;
  const { body, front } = useMemo(() => { const p = parts(who, moodOf(who), id); return { body: svg(p.body, 200, 200), front: svg(p.front, 200, 200) }; }, [who, id]);
  const [v] = useState(() => {
    const [lx, ly, rx, ry] = HANDS.idle;
    return { beat: new Animated.Value(0), blink: new Animated.Value(1), eyeX: new Animated.Value(0), eyeY: new Animated.Value(0), mouth: new Animated.Value(1), wave: new Animated.Value(0), loud: new Animated.Value(0), pop: new Animated.Value(0.6), lx: new Animated.Value(lx), ly: new Animated.Value(ly), rx: new Animated.Value(rx), ry: new Animated.Value(ry) };
  });

  // A small bounce when somebody new comes in.
  useEffect(() => {
    if (calm) { v.pop.setValue(1); return; }
    v.pop.setValue(0.6);
    Animated.spring(v.pop, { toValue: 1, stiffness: 190, damping: 11, mass: 0.8, useNativeDriver }).start();
  }, [calm, v, who]);

  useEffect(() => {
    const [lx, ly, rx, ry] = HANDS[act], [ex, ey] = LOOK[act];
    const spring = (a: Animated.Value, toValue: number) => Animated.spring(a, { toValue, stiffness: 150, damping: 13, mass: 0.7, useNativeDriver });
    const pose = Animated.parallel([spring(v.lx, lx), spring(v.ly, ly), spring(v.rx, rx), spring(v.ry, ry), to(v.eyeX, ex, 180), to(v.eyeY, ey, 180)]);
    pose.start();
    if (calm) return () => pose.stop();
    const ms = BEAT[act][0];
    const beat = Animated.loop(Animated.sequence([to(v.beat, 1, ms, Easing.out(Easing.quad)), to(v.beat, 0, ms, Easing.in(Easing.quad))]));
    const wave = Animated.loop(Animated.sequence([to(v.wave, 1, act === 'hi' ? 170 : ms), to(v.wave, -1, act === 'hi' ? 170 : ms * 1.15)]));
    beat.start(); wave.start();
    return () => { pose.stop(); beat.stop(); wave.stop(); v.beat.setValue(0); v.wave.setValue(0); };
  }, [act, calm, v]);

  // The mouth opens and closes unevenly, the way talking looks.
  useEffect(() => {
    if (act !== 'talk' || calm) { v.mouth.setValue(1); return; }
    const loop = Animated.loop(Animated.sequence([1, 0.35, 0.85, 0.2, 0.7, 1, 0.3, 0.55, 0.15].map((o, i) => to(v.mouth, o, 75 + (i % 3) * 30))));
    loop.start();
    return () => loop.stop();
  }, [act, calm, v]);

  // Blinks, and now and then a look to the side.
  useEffect(() => {
    if (calm) return;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      timer = setTimeout(() => {
        const shut = Animated.sequence([to(v.blink, 0.08, 70), to(v.blink, 1, 110)]);
        shut.start();
        if (act === 'idle' && Math.random() < 0.5) {
          const x = Math.random() < 0.5 ? -5 : 5;
          Animated.sequence([to(v.eyeX, x, 160), Animated.delay(700), to(v.eyeX, 0, 200)]).start();
        }
        next();
      }, 1400 + Math.random() * 2800);
    };
    next();
    return () => { clearTimeout(timer); v.blink.setValue(1); };
  }, [act, calm, v]);

  useEffect(() => { to(v.loud, act === 'listen' ? level : 0, 110).start(); }, [act, level, v]);

  const [, rise, squash] = BEAT[act], waveX = HANDS[act][4], waveY = HANDS[act][5];
  const between = (a: number, b: number) => ({ inputRange: [0, 1], outputRange: [a, b] });
  const side = (n: number) => ({ inputRange: [-1, 1], outputRange: [-n * k, n * k] });
  const eye = svg(act === 'happy' ? EYES.glad : EYES.open, 30, 34);
  const eyes: ViewStyle = { position: 'absolute', width: 30 * k, height: 34 * k, top: 81 * k };
  const look = [{ translateX: Animated.multiply(v.eyeX, k) }, { translateY: Animated.multiply(v.eyeY, k) }, { scaleY: v.blink }, { scale: v.loud.interpolate(between(1, 1.22)) }];
  const hand = { position: 'absolute' as const, left: -12 * k, top: -12 * k, width: 24 * k, height: 24 * k, borderRadius: 12 * k, backgroundColor: mood.a, borderWidth: 3 * k, borderColor: `${mood.b}66` };
  return (
    <Animated.View aria-hidden pointerEvents="none" style={{ width: size, height: size, transform: [{ scale: v.pop }] }}>
      <Animated.View style={{ position: 'absolute', left: 58 * k, top: 138 * k, width: 84 * k, height: 84 * k, borderRadius: 42 * k, backgroundColor: '#00000038', transform: [{ scaleY: 0.14 }, { scaleX: v.beat.interpolate(between(1, 1 - rise / 34)) }] }} />
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY: v.beat.interpolate(between(0, -rise * k)) }] }]}>
        <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: '50% 82%', transform: [{ scaleX: v.beat.interpolate(between(1 + squash, 1 - squash)) }, { scaleY: v.beat.interpolate(between(1 - squash, 1 + squash)) }, { scale: v.loud.interpolate(between(1, 1.07)) }, { rotate: act === 'listen' ? '5deg' : act === 'think' ? '-4deg' : '0deg' }] }]}>
          <SvgXml xml={body} width={size} height={size} />
          <Animated.View style={[eyes, { left: 64 * k, transform: look }]}><SvgXml xml={eye} width="100%" height="100%" /></Animated.View>
          <Animated.View style={[eyes, { left: 106 * k, transform: look }]}><SvgXml xml={eye} width="100%" height="100%" /></Animated.View>
          <Animated.View style={{ position: 'absolute', left: 78 * k, top: 108 * k, width: 44 * k, height: 32 * k, transform: [{ scaleY: v.mouth }] }}><SvgXml xml={svg(MOUTHS[MOUTH[act]], 44, 32)} width="100%" height="100%" /></Animated.View>
          <View style={StyleSheet.absoluteFill}><SvgXml xml={front} width={size} height={size} /></View>
        </Animated.View>
        <Animated.View style={[hand, { transform: [{ translateX: Animated.multiply(v.lx, k) }, { translateY: Animated.multiply(v.ly, k) }, { translateY: v.wave.interpolate(side(waveY)) }] }]} />
        <Animated.View style={[hand, { transform: [{ translateX: Animated.multiply(v.rx, k) }, { translateY: Animated.multiply(v.ry, k) }, { translateX: v.wave.interpolate(side(waveX)) }, { translateY: v.wave.interpolate(side(-waveY)) }] }]} />
      </Animated.View>
    </Animated.View>
  );
}

/** A still head, for small places. */
export function Head({ who, size, glad }: { who: string; size: number; glad?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const xml = useMemo(() => still(who, moodOf(who), id, glad ? { eyes: 'glad', mouth: 'laugh' } : {}), [who, id, glad]);
  return <View aria-hidden pointerEvents="none"><SvgXml xml={xml} width={size} height={size} /></View>;
}

/** Confetti from the middle. Give it a new `key` to throw it again. */
export function Burst({ who, spread = 170 }: { who: string; spread?: number }) {
  const calm = useStill();
  const { a, b } = moodOf(who);
  const [at] = useState(() => new Animated.Value(0));
  const [bits] = useState(() => Array.from({ length: 26 }, (_, i) => {
    const turn = (i / 26) * Math.PI * 2 + Math.random() * 0.3, far = 0.55 + Math.random() * 0.55;
    return { x: Math.cos(turn) * far, y: Math.sin(turn) * far - 0.25, spin: `${Math.round(Math.random() * 900 - 450)}deg`, wide: 6 + Math.random() * 6, tall: 6 + Math.random() * 10, color: i % 4 };
  }));
  useEffect(() => { Animated.timing(at, { toValue: 1, duration: 1500, easing: Easing.out(Easing.cubic), useNativeDriver }).start(); }, [at]);
  if (calm) return null;
  return (
    <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      {bits.map((x, i) => (
        <Animated.View key={i} style={{
          position: 'absolute', width: x.wide, height: x.tall, borderRadius: i % 3 ? 2 : 6, backgroundColor: [a, b, '#ffffff', '#ffd45e'][x.color],
          opacity: at.interpolate({ inputRange: [0, 0.65, 1], outputRange: [1, 1, 0] }),
          transform: [{ translateX: at.interpolate({ inputRange: [0, 1], outputRange: [0, x.x * spread] }) }, { translateY: at.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, x.y * spread, x.y * spread + 70] }) }, { rotate: at.interpolate({ inputRange: [0, 1], outputRange: ['0deg', x.spin] }) }],
        }} />
      ))}
    </View>
  );
}

/** Little lights that float up behind everything. */
export function Sparks({ who, height }: { who: string; height: number }) {
  const calm = useStill();
  const { a } = moodOf(who);
  const [bits] = useState(() => Array.from({ length: 9 }, (_, i) => ({ v: new Animated.Value(0), x: 6 + i * 11, size: 3 + (i % 3) * 2, ms: 7000 + ((i * 1700) % 6000), wait: (i * 900) % 5000 })));
  useEffect(() => {
    if (calm) return;
    const all = bits.map((b) => Animated.loop(Animated.sequence([Animated.delay(b.wait), Animated.timing(b.v, { toValue: 1, duration: b.ms, easing: Easing.linear, useNativeDriver })])));
    all.forEach((x) => x.start());
    return () => all.forEach((x) => x.stop());
  }, [bits, calm]);
  if (calm) return null;
  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      {bits.map((b, i) => <Animated.View key={i} style={{ position: 'absolute', left: `${b.x}%`, top: height * 0.8, width: b.size, height: b.size, borderRadius: b.size, backgroundColor: a, opacity: b.v.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 0.75, 0.4, 0] }), transform: [{ translateY: b.v.interpolate({ inputRange: [0, 1], outputRange: [0, -height * 0.7] }) }] }} />)}
    </View>
  );
}
