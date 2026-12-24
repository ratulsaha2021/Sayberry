import { useCallback, useEffect, useState } from 'react';
import { aiProblem, WHY } from './client';

/** Asks whether the AI can answer before anyone talks to it. `go` runs what a start button does, but only once the AI can. */
export function useReady() {
  const [why, setWhy] = useState('');
  const [checking, setChecking] = useState(false);
  const check = useCallback(async () => { const p = await aiProblem(); setWhy(p ? WHY[p] : ''); return !p; }, []);
  useEffect(() => { void Promise.resolve().then(check); }, [check]);
  const go = useCallback(async (start: () => void) => {
    if (checking) return;
    if (!why) return start();
    setChecking(true);
    const fine = await check();
    setChecking(false);
    if (fine) start();
  }, [check, checking, why]);
  return { why, checking, go };
}
