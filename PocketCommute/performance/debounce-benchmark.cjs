#!/usr/bin/env node
// No API calls. Matching React + renderer must be installed outside the project.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const { performance } = require('node:perf_hooks');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const os = require('node:os');
const ts = require('typescript');
const rendererRequire = createRequire(path.join(process.env.PT02_RENDERER_DIR || '/private/tmp/pocketcommute-pt02-renderer', 'package.json'));
const React = rendererRequire('react');
const { create, act } = rendererRequire('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'src/hooks/useAddressAutocomplete.ts'), 'utf8');
const configuredDelay = Number(source.match(/},\s*(\d+)\);/)?.[1]);
if (configuredDelay !== 500) throw new Error('Expected configured debounce of 500 ms; review harness.');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const location = name => ({ formattedAddress: name, latitude: 33.88, longitude: -117.88 });
const stats = values => values.length ? { count: values.length, averageMs: values.reduce((a,b)=>a+b,0)/values.length, minimumMs: Math.min(...values), maximumMs: Math.max(...values) } : null;
async function trial(kind, run) {
  const start = performance.now();
  const now = () => performance.now() - start;
  const inputs = [], calls = [], commits = [], selections = [];
  let state, mounted;
  const exports = {};
  const mockSearch = (query, { signal }) => new Promise(resolve => {
    const call = { query, startMs: now(), abortedMs: null, resolvedMs: null };
    calls.push(call);
    signal.addEventListener('abort', () => { call.abortedMs = now(); }, { once: true });
    call.resolve = name => { call.resolvedMs = now(); resolve([location(name)]); };
    // Deliberately do not reject on abort, forcing late results through the hook's guards.
    if (kind === 'A' || kind === 'B' || kind === 'E') call.resolve(query);
  });
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(code, { exports, require(name) {
    if (name === 'react') return React;
    if (name === '@/utilities/geoapify') return { searchAddresses: mockSearch };
    throw new Error('Unexpected import: ' + name);
  }, setTimeout, clearTimeout, AbortController }, { filename: 'useAddressAutocomplete.ts' });
  function Probe() {
    state = exports.useAddressAutocomplete();
    React.useLayoutEffect(() => { commits.push({ timeMs: now(), suggestions: state.suggestions.map(x=>x.formattedAddress), selected: state.selectedLocation?.formattedAddress ?? null, loading: state.loading, error: state.error }); });
    return null;
  }
  const edit = async (query, targetOffsetMs) => {
    await act(async () => { inputs.push({ query, timeMs: now(), targetOffsetMs }); state.onChangeText(query); });
  };
  const wait = async ms => { await act(async () => { await sleep(ms); }); };
  const untilCalls = async count => {
    const deadline = performance.now() + 3000;
    while (calls.length < count && performance.now() < deadline) await wait(10);
    if (calls.length < count) throw new Error('Search initiation timeout');
  };
  let success = false, failure = null, selectedMs = null, newerResolvedMs = null;
  try {
    await act(async () => { mounted = create(React.createElement(Probe)); });
    if (kind === 'A') {
      await edit('800 N', 0); await untilCalls(1); await wait(100);
      success = calls.length === 1 && calls[0].query === '800 N' && state.suggestions[0]?.formattedAddress === '800 N';
    } else if (kind === 'B') {
      const typingStart = performance.now();
      for (const [i, query] of ['8','80','800','800 N'].entries()) {
        await sleep(Math.max(0, typingStart + i*100 - performance.now()));
        await edit(query, i*100);
      }
      await untilCalls(1); await wait(100);
      success = calls.length === 1 && calls[0].query === '800 N' && inputs.slice(1).every((x,i)=>x.timeMs-inputs[i].timeMs<500);
    } else if (kind === 'C') {
      await edit('OLD', 0); await untilCalls(1);
      await edit('NEW', null); await untilCalls(2);
      await act(async () => { calls[1].resolve('NEW'); }); newerResolvedMs = calls[1].resolvedMs;
      await wait(100); await act(async () => { calls[0].resolve('OLD'); }); await wait(100);
      success = calls.length === 2 && calls[0].abortedMs !== null && state.suggestions[0]?.formattedAddress === 'NEW' && !commits.some(x=>x.timeMs>=inputs[1].timeMs && x.suggestions.includes('OLD'));
    } else if (kind === 'D') {
      await edit('OLD', 0); await untilCalls(1);
      await act(async () => { selectedMs = now(); selections.push({ timeMs: selectedMs, address: 'SELECTED' }); state.selectSuggestion(location('SELECTED')); });
      await wait(100); await act(async () => { calls[0].resolve('OLD'); }); await wait(600);
      success = calls.length === 1 && calls[0].abortedMs !== null && state.selectedLocation?.formattedAddress === 'SELECTED' && state.suggestions.length === 0 && !commits.some(x=>x.timeMs>=selectedMs && x.suggestions.length>0);
    } else {
      await edit('800', 0); await wait(100); await edit('', 100); await wait(650);
      success = calls.length === 0 && state.suggestions.length === 0 && !state.loading;
    }
  } catch (error) { failure = error.message; }
  finally { if (mounted) await act(async () => mounted.unmount()); }
  return { case: kind, run, success, failure, durationMs: now(),
    observedDebounceMs: (kind === 'A' || kind === 'B') && calls[0] ? calls[0].startMs-inputs.at(-1).timeMs : null,
    requestCount: calls.length, selectedMs, newerResolvedMs, inputs, selections,
    calls: calls.map(({resolve,...rest})=>rest), commits };
}
async function main() {
  if (require(path.join(root,'node_modules/react/package.json')).version !== rendererRequire('react/package.json').version) throw new Error('React version mismatch');
  const startedAt = new Date().toISOString(), rows=[];
  for (const kind of ['A','B','C','D','E']) for(let run=1;run<=10;run++) {
    const row = await trial(kind, run); rows.push(row);
    console.log(JSON.stringify({ case:kind, run, success:row.success, requestCount:row.requestCount, observedDebounceMs:row.observedDebounceMs }));
  }
  const summaries = Object.fromEntries(['A','B','C','D','E'].map(kind=>{
    const r=rows.filter(x=>x.case===kind);
    return [kind,{ runs:r.length, successes:r.filter(x=>x.success).length, successRate:r.filter(x=>x.success).length/r.length,
      totalRequests:r.reduce((a,b)=>a+b.requestCount,0), observedDebounce:stats(r.map(x=>x.observedDebounceMs).filter(x=>x!==null)), scenarioDuration:stats(r.map(x=>x.durationMs)) }];
  }));
  const report={ test:'PT-02', startedAt, completedAt:new Date().toISOString(), configuredDelayMs:configuredDelay,
    environment:{node:process.version,os:os.type(),release:os.release(),architecture:os.arch(),react:rendererRequire('react/package.json').version,renderer:rendererRequire('react-test-renderer/package.json').version,commit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),sourceSha256:createHash('sha256').update(source).digest('hex')},
    methodology:'Actual hook, real React renderer, real setTimeout and performance.now, fixed undefined proximity, fresh mount per trial, no StrictMode. Controlled search mock with no Geoapify traffic. Late mock responses ignore abort; the hook receives real AbortSignal and retains both guards. Test-renderer commit snapshots are not native UI rendering. Polling at 10 ms observes calls but timestamps are captured inside the mock search entry.', summaries, rows };
  const file=path.join(__dirname,'results',`pt02-${startedAt.replace(/[:.]/g,'-')}.json`);
  fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n'); console.log(JSON.stringify({file,summaries}));
  if(rows.some(x=>!x.success)) process.exitCode=1;
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
