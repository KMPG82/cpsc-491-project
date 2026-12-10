// PT-05: no URLs, locations, exceptions, or device identifiers enter this recorder.
export type Provider = 'Uber' | 'Lyft';
type Outcome = 'pending' | 'resolved' | 'rejected' | 'not-attempted';
type Status = 'pending' | 'native-resolved' | 'web-resolved' | 'web-rejected' | 'guarded' | 'internal-failure';
type Row = { session: string; trialId: string; provider: Provider; status: Status;
  nativeStatus: Outcome; nativeDurationMs: number | null; fallbackStatus: Outcome;
  fallbackDurationMs: number | null; totalDurationMs: number | null };
export type HandoffTiming = {
  nativeSettled: (outcome: 'resolved' | 'rejected') => void;
  fallbackStarted: () => void;
  fallbackSettled: (outcome: 'resolved' | 'rejected') => void;
  guarded: () => void;
  internalFailure: () => void;
};
const enabled = __DEV__ && process.env.EXPO_PUBLIC_RIDESHARE_HANDOFF_TIMING === '1';
const session = enabled ? `handoff-${Date.now()}` : '';
const rows: Row[] = [];
let sequence = 0;
if (enabled) Object.assign(globalThis, { pocketCommuteHandoffTiming: {
  dump: () => JSON.stringify({ measurement: 'handler-to-link-settlement', schemaVersion: 1,
    session, externalReadiness: 'unmeasured', rows }),
} });

export function beginHandoff(provider: Provider): HandoffTiming | undefined {
  if (!enabled) return;
  const start = performance.now();
  const row: Row = { session, trialId: `PT05-${++sequence}`, provider, status: 'pending',
    nativeStatus: 'pending', nativeDurationMs: null, fallbackStatus: 'not-attempted',
    fallbackDurationMs: null, totalDurationMs: null };
  rows.push(row);
  let fallbackStart: number | null = null;
  const finish = (status: Status, end: number) => {
    if (row.status !== 'pending') return;
    row.status = status;
    row.totalDurationMs = end - start;
    // End timestamp precedes logging; logging must not alter handoff error handling.
    try { console.info(`POCKETCOMMUTE_HANDOFF ${JSON.stringify(row)}`); } catch { /* diagnostic only */ }
  };
  return {
    nativeSettled(outcome) {
      if (row.status !== 'pending' || row.nativeStatus !== 'pending') return;
      const end = performance.now();
      row.nativeStatus = outcome;
      row.nativeDurationMs = end - start;
      if (outcome === 'resolved') finish('native-resolved', end);
    },
    fallbackStarted() {
      if (row.status !== 'pending' || row.nativeStatus !== 'rejected' || fallbackStart !== null) return;
      fallbackStart = performance.now(); row.fallbackStatus = 'pending';
    },
    fallbackSettled(outcome) {
      if (row.status !== 'pending' || fallbackStart === null || row.fallbackStatus !== 'pending') return;
      const end = performance.now(); row.fallbackStatus = outcome;
      row.fallbackDurationMs = end - fallbackStart;
      finish(outcome === 'resolved' ? 'web-resolved' : 'web-rejected', end);
    },
    guarded() { row.nativeStatus = 'not-attempted'; finish('guarded', performance.now()); },
    internalFailure() { finish('internal-failure', performance.now()); },
  };
}
