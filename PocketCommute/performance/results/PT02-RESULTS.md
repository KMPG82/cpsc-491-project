# PT-02 actual results

UTC start: 2026-12-10T04:12:40.832Z; UTC end: 2026-12-10T04:13:28.121Z.

Actual hook mounted in React test renderer on Node/macOS; real monotonic timers, mocked search responses, no Geoapify requests or device measurements. Configured debounce: 500 ms.

| Case | Runs passed | Total search calls | Mean debounce (ms) | Min | Max | Mean minus 500 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 10/10 | 10 | 500.891 | 500.274 | 501.600 | +0.891 |
| B | 10/10 | 10 | 500.864 | 500.169 | 501.358 | +0.864 |
| C | 10/10 | 20 | N/A | N/A | N/A | N/A |
| D | 10/10 | 10 | N/A | N/A | N/A | N/A |
| E | 10/10 | 0 | N/A | N/A | N/A | N/A |

All five cases had 100% behavioral success; no failures were observed. No latency acceptance threshold was imposed. C/D deliberately use controlled deferred responses, so scenario durations are harness scheduling, not network performance. E observes canceled timers for 650 ms after clearing.

Raw data: [pt02-2026-12-10T04-12-40-832Z.json](pt02-2026-12-10T04-12-40-832Z.json). Every input, call, abort, resolution and captured commit is included.

## A/B raw observed debounce timings (ms)

| Trial | A: single input | B: rapid typing, last edit to search |
| --- | ---: | ---: |
| 1 | 500.274 | 500.586 |
| 2 | 500.648 | 501.209 |
| 3 | 500.824 | 500.840 |
| 4 | 501.600 | 501.161 |
| 5 | 501.338 | 501.244 |
| 6 | 500.851 | 501.358 |
| 7 | 501.056 | 500.676 |
| 8 | 500.635 | 500.169 |
| 9 | 500.664 | 500.545 |
| 10 | 501.018 | 500.850 |

Limitations: desktop Node scheduler; no StrictMode or changing GPS proximity; deprecated test renderer; finite observation windows; mock transport ignores abort, so actual network cancellation is not measured. The combined hook guards are exercised, not independently isolated. No native input, layout, paint, or external app launch is measured.

Validation: independently recomputed raw timing differences, summary mean/min/max, request counts, 50 success outcomes, and C/D stale-result assertions using Python. TypeScript and script syntax passed. Expo offline compatibility check reported dependencies up to date; online compatibility service unavailable. ESLint and Expo Doctor remain absent and were not installed.

PT-03–05 remain unexecuted. See ../README.md for physical-device procedures.
