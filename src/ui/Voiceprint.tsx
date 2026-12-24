import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { printPaths } from './print';
import { useTheme } from './theme';

const useNativeDriver = Platform.OS !== 'web';
export function useStill() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((on) => { if (live) setStill(on); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setStill);
    return () => { live = false; sub.remove(); };
  }, []);
  return still;
}

function Lines({ paths, size, id }: { paths: string[]; size: number; id: string }) {
  const t = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <LinearGradient id={id} x1="20" y1="20" x2="180" y2="180" gradientUnits="userSpaceOnUse"><Stop offset="0" stopColor={t.a} /><Stop offset="1" stopColor={t.b} /></LinearGradient>
      </Defs>
      {paths.map((d, i) => <Path key={i} d={d} fill="none" stroke={`url(#${id})`} strokeWidth={size > 120 ? 0.8 : 1.6} strokeOpacity={1 - (i / paths.length) * 0.55} />)}
    </Svg>
  );
}

/** `idle` drifts, `them` breathes while the other person speaks, `you` follows your loudness, `wait` turns quickly. */
export type Energy = 'idle' | 'them' | 'you' | 'wait' | 'still';

export function Voiceprint({ name, size, energy = 'idle', level = 0, layers, children }: { name: string; size: number; energy?: Energy; level?: number; layers?: number; children?: ReactNode }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const reduce = useStill();
  const n = layers ?? (size > 220 ? 18 : size > 120 ? 13 : 6);
  const paths = useMemo(() => printPaths(name, n, size > 120 ? 150 : 90), [name, n, size]);
  const [turn] = useState(() => new Animated.Value(0));
  const [swell] = useState(() => new Animated.Value(1));
  const moves = energy !== 'still' && !reduce;

  useEffect(() => {
    if (!moves) return;
    turn.setValue(0);
    const loop = Animated.loop(Animated.timing(turn, { toValue: 1, duration: energy === 'wait' ? 7000 : 60_000, easing: Easing.linear, useNativeDriver }));
    loop.start();
    return () => loop.stop();
  }, [energy, moves, turn]);
  useEffect(() => {
    if (energy !== 'them' || !moves) { Animated.timing(swell, { toValue: 1, duration: 240, useNativeDriver }).start(); return; }
    const to = (toValue: number, duration: number) => Animated.timing(swell, { toValue, duration, easing: Easing.inOut(Easing.quad), useNativeDriver });
    const loop = Animated.loop(Animated.sequence([to(1.09, 260), to(0.98, 220), to(1.06, 190), to(1, 330)]));
    loop.start();
    return () => loop.stop();
  }, [energy, moves, swell]);
  useEffect(() => {
    if (energy === 'you' && moves) Animated.timing(swell, { toValue: 0.86 + level * 0.36, duration: 110, useNativeDriver }).start();
  }, [energy, level, moves, swell]);

  const spin = (to: string) => ({ transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', to] }) }] });
  const half = Math.ceil(paths.length / 2);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ scale: swell }] }]}>
        {moves || size > 120 ? (
          <>
            {/* Two halves turning against each other make the lines shimmer. */}
            <Animated.View style={[StyleSheet.absoluteFill, spin('360deg')]}><Lines paths={paths.filter((_, i) => i < half)} size={size} id={`${id}x`} /></Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, spin('-360deg')]}><Lines paths={paths.filter((_, i) => i >= half)} size={size} id={`${id}y`} /></Animated.View>
          </>
        ) : <Lines paths={paths} size={size} id={id} />}
      </Animated.View>
      {children}
    </View>
  );
}

/** Light behind the content, in the second colour of the mood. */
export function Glow({ x = '50%', y = '30%', strength = 0.55 }: { x?: string; y?: string; strength?: number }) {
  const t = useTheme();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs><RadialGradient id={id} cx={x} cy={y} rx="75%" ry="55%" fx={x} fy={y}><Stop offset="0" stopColor={t.b} stopOpacity={strength} /><Stop offset="1" stopColor={t.b} stopOpacity={0} /></RadialGradient></Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** Fades in, rising slightly. Give it a new `key` to play again. */
export function Appear({ children, style, delay = 0 }: { children: ReactNode; style?: React.ComponentProps<typeof Animated.View>['style']; delay?: number }) {
  const [at] = useState(() => new Animated.Value(0));
  useEffect(() => { Animated.timing(at, { toValue: 1, duration: 320, delay, easing: Easing.out(Easing.cubic), useNativeDriver }).start(); }, [at, delay]);
  return <Animated.View style={[style, { opacity: at, transform: [{ translateY: at.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }]}>{children}</Animated.View>;
}

/** Counts up to a number, for scores. */
export function useCountUp(to: number, step = 1) {
  const still = useStill();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (still) return;
    const from = Date.now();
    const timer = setInterval(() => {
      const p = Math.min(1, (Date.now() - from) / 900);
      setN(Math.round((to * (1 - (1 - p) ** 3)) / step) * step);
      if (p === 1) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [still, step, to]);
  return still ? to : n;
}
