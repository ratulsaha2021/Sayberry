import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { parseSave, type Save } from './record';

const KEY = 'talkready.save.v1'; // changing this would lose saved progress
interface Store { save: Save; now: Date; update: (rule: (s: Save) => Save) => void }
const Context = createContext<Store | null>(null);

export function StoreProvider({ children, onReady }: { children: ReactNode; onReady: () => void }) {
  const [save, setSave] = useState<Save | null>(null);
  const [now, setNow] = useState(() => new Date());
  const latest = useRef<Save | null>(null);
  const writing = useRef(Promise.resolve());

  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(KEY).catch(() => null).then((raw) => {
      if (!live) return;
      latest.current = parseSave(raw);
      setSave(latest.current);
      onReady();
    });
    const sub = AppState.addEventListener('change', (to) => { if (to === 'active') setNow(new Date()); });
    return () => { live = false; sub.remove(); };
  }, [onReady]);

  const update = useCallback((rule: (s: Save) => Save) => {
    const next = rule(latest.current!);
    if (next === latest.current) return;
    latest.current = next;
    setSave(next);
    setNow(new Date());
    const raw = JSON.stringify(next);
    // One write at a time, so an older save can never land on top of a newer one.
    writing.current = writing.current.then(() => AsyncStorage.setItem(KEY, raw)).catch((e) => console.warn('Could not save', e));
  }, []);

  const store = useMemo(() => (save ? { save, now, update } : null), [save, now, update]);
  // `update` reads the ref, but only when someone acts, never while rendering.
  // eslint-disable-next-line react-hooks/refs
  return store ? <Context value={store}>{children}</Context> : null;
}
export function useStore() {
  const store = use(Context);
  if (!store) throw new Error('useStore needs a StoreProvider');
  return store;
}
