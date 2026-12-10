# Executed results: Section 16.2.2

Test date: December 9, 2026, America/Los_Angeles (raw UTC timestamps fall on December 10).

PT-01 completed on Node/macOS with the production Geoapify utility, using the methodology in ../README.md. All 10 requests returned HTTP 200 and one normalized location. No iPhone timing was measured. Network type/provider was not measured. No latency acceptance threshold was supplied, so no latency pass/fail judgement is made.

Mean: 1774.15 ms; minimum: 1253.81 ms; maximum: 2343.31 ms; success rate: 10/10 (100%).

| Run | Completion (ms) | HTTP | Results |
| --- | ---: | --- | ---: |
| 1 | 1775.52 | 200 | 1 |
| 2 | 1818.85 | 200 | 1 |
| 3 | 1253.81 | 200 | 1 |
| 4 | 2343.31 | 200 | 1 |
| 5 | 2150.86 | 200 | 1 |
| 6 | 1881.22 | 200 | 1 |
| 7 | 1796.20 | 200 | 1 |
| 8 | 1498.69 | 200 | 1 |
| 9 | 1500.88 | 200 | 1 |
| 10 | 1722.16 | 200 | 1 |

Primary raw data: [pt01-2026-12-10T04-04-47-091Z.json](pt01-2026-12-10T04-04-47-091Z.json). Raw JSON preserves unrounded timings, headers/body timings, environment, timestamps, and commit.

A restricted-network run failed DNS resolution on all 10 attempts (0% request success). Its failure-detection times are not Geoapify service response times. An earlier adapter-error run is marked invalid_harness_run; it made no network calls and is excluded. Both files are retained for transparency.

| Test | Status | Reportable finding |
| --- | --- | --- |
| PT-01 | Executed | 10 successful real network calls; Node/macOS only |
| PT-02 | Unexecuted | 500 ms configured delay only; observed scheduling/count/stale-response outcomes not measured |
| PT-03 | Unexecuted | Physical visible selection timing required |
| PT-04 | Unexecuted | Physical visible confirmation timing required |
| PT-05 | Unexecuted | Native dispatch and provider launch/render timing require device execution |

TypeScript and script syntax checks passed. Expo offline compatibility check reported dependencies up to date; online verification was unavailable. Lint and Expo Doctor were unavailable without installing additional tooling. No production files changed, no ride was booked, and nothing was committed, merged, or pushed.

Update after PT-02 execution: PT-02 is now executed for all five controlled-network hook cases (50 trials). The earlier unexecuted status above describes the PT-01 report snapshot. See [PT02-RESULTS.md](PT02-RESULTS.md) for actual observations and limitations. PT-03 through PT-05 remain unexecuted.
