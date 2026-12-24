import { useEffect, useRef } from 'react';
import { Animated, PanResponder, Platform, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { Head } from './Mascot';
import { Icon } from './kit';

export const STEP = 82;

/** The state of the row: `pos` is the place in it, counted in characters. `onStation` is told when another one is nearest the middle. */
export function makeDial(count: number, start: number, onStation: (i: number) => void) {
  const pos = new Animated.Value(start);
  let at = start, near = start, from = start;
  pos.addListener(({ value }) => {
    at = value;
    const now = Math.min(count - 1, Math.max(0, Math.round(value)));
    if (now !== near) { near = now; onStation(now); }
  });
  const go = (i: number) => {
    const toValue = Math.min(count - 1, Math.max(0, i));
    Animated.spring(pos, { toValue, stiffness: 120, damping: 17, mass: 0.8, useNativeDriver: false }).start();
  };
  let swiped = 0;
  const settle = (dx: number, vx: number) => go(Math.round(from - dx / STEP - Math.max(-2, Math.min(2, (vx * 170) / STEP)))); // a flick carries it at most two further
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 5 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderGrant: () => { swiped = Date.now(); pos.stopAnimation(); from = at; },
    onPanResponderMove: (_, g) => pos.setValue(Math.min(count - 0.6, Math.max(-0.4, from - g.dx / STEP))),
    onPanResponderRelease: (_, g) => { swiped = Date.now(); settle(g.dx, g.vx); },
    onPanResponderTerminate: (_, g) => settle(g.dx, 0),
    onPanResponderTerminationRequest: () => false,
  });
  // A swipe over the big character goes one further, whatever its length.
  const swipe = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 14 && Math.abs(g.dx) > 1.5 * Math.abs(g.dy),
    onPanResponderGrant: () => { swiped = Date.now(); },
    onPanResponderRelease: (_, g) => { swiped = Date.now(); if (Math.abs(g.dx) > 30) go(near + (g.dx < 0 ? 1 : -1)); },
  });
  return { pos, go, step: (by: number) => go(near + by), handlers: pan.panHandlers, swipe: swipe.panHandlers, /** Browsers send a click after a swipe. It is not a tap. */ swiping: () => Date.now() - swiped < 400 };
}
export type DialState = ReturnType<typeof makeDial>;

const drag = Platform.select({ web: { cursor: 'grab', userSelect: 'none', touchAction: 'pan-y' } as unknown as ViewStyle, default: {} });

/** The characters in a row. Drag it, tap one, use the arrow keys, or a screen reader's swipe up and down.
 * Where `still` says there is room for all of them, the row stands still and pointing at one is enough. (In a moving row that would run away under the pointer.) */
export function Dial({ dial, cast, index, width, still, star }: { dial: DialState; cast: { id: string; label: string }[]; index: number; width: number; still: boolean; star?: string }) {
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(rest.current), []);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const key = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') dial.step(-1); else if (e.key === 'ArrowRight') dial.step(1); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [dial]);
  const last = cast.length - 1;
  const step = still ? width / cast.length : STEP;
  const translateX = dial.pos.interpolate({ inputRange: [0, last], outputRange: [width / 2, width / 2 - last * STEP], extrapolate: 'extend' });
  return (
    <View {...(still ? {} : dial.handlers)} style={[s.dial, still ? null : drag]} accessible={Platform.OS !== 'web'} accessibilityRole="adjustable" accessibilityLabel="Choose a conversation" accessibilityValue={{ text: cast[index].label }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => dial.step(e.nativeEvent.actionName === 'increment' ? 1 : -1)}>
      <Animated.View style={[s.row, { width: last * step, transform: [{ translateX: still ? step / 2 : translateX }] }]}>
        {cast.map(({ id, label }, i) => {
          const near = { inputRange: [i - 1, i, i + 1], extrapolate: 'clamp' as const };
          return (
            <Pressable key={id} accessibilityRole="button" accessibilityLabel={`Choose ${label}`} accessibilityState={{ selected: i === index }} onPress={() => { if (!dial.swiping()) dial.go(i); }}
              onHoverIn={still ? () => { clearTimeout(rest.current); rest.current = setTimeout(() => dial.go(i), 110); } : undefined} onHoverOut={still ? () => clearTimeout(rest.current) : undefined}
              style={[s.spot, { width: step, left: i * step - step / 2 }]}>
              <Animated.View style={{ opacity: dial.pos.interpolate({ ...near, outputRange: [0.7, 1, 0.7] }), transform: [{ scale: dial.pos.interpolate({ ...near, outputRange: [0.74, 1.08, 0.74] }) }] }}><Head who={id} size={78} glad={i === index} />{id === star ? <View style={s.star}><Icon name="star" color="#ffd75e" size={24} /></View> : null}</Animated.View>
            </Pressable>
          );
        })}
      </Animated.View>
    </View>
  );
}
const s = StyleSheet.create({
  dial: { height: 92, overflow: 'hidden' },
  row: { position: 'absolute', top: 0, height: 92 },
  star: { position: 'absolute', top: 0, right: 0 },
  spot: { position: 'absolute', height: 92, alignItems: 'center', justifyContent: 'center' },
});
