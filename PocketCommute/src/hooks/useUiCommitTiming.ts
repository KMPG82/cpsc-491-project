import { useEffect, useLayoutEffect, useRef } from 'react';

export type UiTest = 'PT03-pickup' | 'PT03-destination' | 'PT04-confirmation';
type Reason = 'committed' | 'overlap' | 'edited' | 'guarded' | 'invalid-selection' | 'timeout' | 'unmounted';
type Row = { session: string; trialId: string; test: UiTest; elapsedMs: number; status: 'success' | 'failure'; reason: Reason };
const enabled = __DEV__ && process.env.EXPO_PUBLIC_RIDESHARE_UI_TIMING === '1';
const rows: Row[] = [];
let sequence = 0;
const session = enabled ? `ui-${Date.now()}` : '';

// Only sanitized rows are retained/exported. Expected state objects never leave a ref.
if (enabled) {
  Object.assign(globalThis, {
    pocketCommuteUiTiming: {
      dump: () => JSON.stringify({ measurement: 'JS-handler-to-layout-effect', session, rows }),
    },
  });
}

export function useUiCommitTiming(test: UiTest | undefined, committedValue: unknown, ready: boolean) {
  const pending = useRef<{ id: string; start: number; expected: unknown; timer: ReturnType<typeof setTimeout> } | null>(null);
  const finish = (reason: Reason) => {
    if (!enabled || !test || !pending.current) return;
    const end = performance.now();
    const trial = pending.current;
    pending.current = null;
    clearTimeout(trial.timer);
    const row: Row = { session, trialId: trial.id, test, elapsedMs: end - trial.start,
      status: reason === 'committed' ? 'success' : 'failure', reason };
    rows.push(row);
    // Logging occurs after the end timestamp. No input text, objects, or coordinates.
    console.info(`POCKETCOMMUTE_UI ${JSON.stringify(row)}`);
  };
  const begin = (expected: unknown) => {
    if (!enabled || !test) return;
    const start = performance.now();
    const overlap = pending.current !== null;
    if (overlap) finish('overlap');
    pending.current = { id: `${test}-${++sequence}`, start, expected,
      timer: setTimeout(() => finish('timeout'), 5000) };
    if (overlap) finish('overlap'); // Both attempts are invalid, neither silently succeeds.
  };
  useLayoutEffect(() => {
    if (enabled && pending.current && ready && Object.is(pending.current.expected, committedValue)) {
      finish('committed');
    }
  });
  useEffect(() => () => finish('unmounted'), []);
  return { begin, fail: finish };
}
