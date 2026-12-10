#!/usr/bin/env node
// Run from PocketCommute: node performance/geoapify-benchmark.cjs
// Uses production source unchanged; only the Expo Constants boundary is adapted for Node.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const os = require('node:os');
const { performance } = require('node:perf_hooks');
const { execFileSync } = require('node:child_process');
const ts = require('typescript');
const { getConfig } = require('@expo/config');

async function main() {
  const root = path.resolve(__dirname, '..');
  process.chdir(root);
  const query = '800 N State College Blvd, Fullerton, CA';
  const startedAt = new Date().toISOString();
  let exp;
  try {
    // Do not print configuration: it contains credentials.
    exp = getConfig(root, { skipPlugins: true }).exp;
  } catch {
    throw new Error('Expo configuration could not be resolved; details suppressed to protect credentials.');
  }
  const keyPresent = typeof exp.extra?.geoapifyApiKey === 'string' && !!exp.extra.geoapifyApiKey.trim();
  const source = fs.readFileSync('src/utilities/geoapify.ts', 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exported = {};
  let transport = null;
  const context = vm.createContext({
    exports: exported,
    require(name) {
      if (name === 'expo-constants') return { __esModule: true, default: { expoConfig: exp } };
      throw new Error('Unexpected production import in benchmark adapter.');
    },
    async fetch(url, options = {}) {
      const start = performance.now();
      transport = { headersMs: null, bodyMs: null, httpStatus: null, networkErrorCode: null };
      try {
        const response = await fetch(url, {
          ...options,
          signal: AbortSignal.any([AbortSignal.timeout(15000), ...(options.signal ? [options.signal] : [])]),
        });
        transport.headersMs = performance.now() - start;
        transport.httpStatus = response.status;
        return {
          ok: response.ok, status: response.status,
          async json() {
            try { return await response.json(); }
            finally { transport.bodyMs = performance.now() - start; }
          },
        };
      } catch (error) {
        const code = error?.cause?.code ?? error?.code;
        transport.networkErrorCode = typeof code === 'string' && /^[A-Z0-9_]+$/.test(code) ? code : 'NETWORK_OR_TIMEOUT';
        throw error;
      }
    },
  });
  vm.runInContext(compiled, context, { filename: 'geoapify.ts' });
  const rows = [];
  if (keyPresent) {
    for (let run = 1; run <= 10; run++) {
      transport = null;
      const start = performance.now();
      let success = false, resultCount = null, error = null;
      try {
        const locations = await exported.searchAddresses(query);
        resultCount = locations.length;
        success = true;
      } catch {
        // Never emit original exception messages, response bodies, or URLs.
        error = transport?.httpStatus ? `HTTP_OR_RESPONSE_ERROR_${transport.httpStatus}` : 'REQUEST_FAILED';
      }
      const row = { run, completionMs: performance.now() - start, success, resultCount, error, ...transport };
      rows.push(row);
      console.log(JSON.stringify(row));
      if (run < 10) await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  const stats = values => values.length ? {
    count: values.length, averageMs: values.reduce((a, b) => a + b, 0) / values.length,
    minimumMs: Math.min(...values), maximumMs: Math.max(...values),
  } : null;
  const report = {
    test: 'PT-01', startedAt, completedAt: new Date().toISOString(),
    localTimezone: 'America/Los_Angeles', query, plannedRuns: 10, actualRuns: rows.length,
    environment: { node: process.version, os: os.type(), release: os.release(), architecture: os.arch(),
      expo: require('expo/package.json').version,
      commit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() },
    keyPresent, status: keyPresent ? 'executed' : 'blocked_missing_key',
    methodology: 'Production searchAddresses transpiled in memory; Expo Constants receives resolved app config. Node fetch, monotonic performance.now, sequential calls, 1000 ms between calls, 15000 ms request timeout, no warmup. Completion includes body parsing and normalization. Node network timings are not iPhone timings. No proximity bias; production US/en filters retained.',
    successfulCalls: stats(rows.filter(row => row.success).map(row => row.completionMs)),
    allAttempts: stats(rows.map(row => row.completionMs)),
    successRate: rows.length ? rows.filter(row => row.success).length / rows.length : null,
    rows,
  };
  fs.mkdirSync(path.join(__dirname, 'results'), { recursive: true });
  const destination = path.join(__dirname, 'results', `pt01-${startedAt.replace(/[:.]/g, '-')}.json`);
  fs.writeFileSync(destination, JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ resultFile: path.relative(root, destination), keyPresent, actualRuns: rows.length,
    successfulCalls: report.successfulCalls, allAttempts: report.allAttempts, successRate: report.successRate }));
}
main().catch(() => { console.error('Benchmark failed before results were saved; diagnostic details suppressed to protect credentials.'); process.exitCode = 1; });
