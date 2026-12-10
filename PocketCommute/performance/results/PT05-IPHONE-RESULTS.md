# PT-05 iPhone handoff results

Source: tester-supplied physical-iPhone export. Collection was not independently observed in this workspace. Session: `handoff-1796879923065`.

## Validation and sample count

The export is valid JSON after removing its enclosing single quotes. All records, order, fields and decimal tokens are preserved in the raw file. The dataset contains **16 attempts, not 20**: eight Uber and eight Lyft, with unique consecutive IDs PT05-1 through PT05-16. All trials are native-resolved; no rejected, fallback, guarded, pending or internal-failure records are present. No records were added or discarded. The planned ten-per-provider target is short by two per provider; this is not evidence that the missing attempts failed.

| Provider | Attempts | Mean native ms | Minimum ms | Maximum ms | Native resolution rate | Fallback attempts |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Uber | 8 | 61.325 | 48.665 | 115.762 | 100% (8/8) | 0 |
| Lyft | 8 | 44.396 | 18.251 | 103.244 | 100% (8/8) | 0 |

Native resolution rate = resolved native attempts / all settled native attempts. Fallback success rate and timing statistics are N/A because fallback was not attempted, rather than 0% or zero milliseconds. No failure records are included in this supplied dataset; this cannot independently prove that no attempts were omitted before export. Table values are rounded for presentation; raw values retain original precision. Python Decimal calculations independently confirm the existing Node summary output.

## Method and limitations

These are handler-to-link-settlement measurements: performance.now() at the provider handler beginning through the native Linking.openURL await resolution/rejection callback. They include handler preparation, URL building and JS scheduling. Here all native attempts resolved, so totalDurationMs equals nativeDurationMs. A native resolution means OS link acknowledgement, not that the provider populated the intended trip or displayed a usable ride-selection screen. **External app readiness remains unmeasured**, exactly as declared in the export.

iOS background suspension may delay JS callbacks until returning to Expo Go/PocketCommute; such intervals can include return delay. Expo Go/development tooling, OS consent prompts, app warm/cold state and instrumentation overhead affect comparability to release behavior. Overhead is not calibrated/subtracted. No performance acceptance threshold was supplied. Eight trials per provider are descriptive and do not establish tail latency or broader reliability. The export has no warm/cold, prompt, app-switching or return-delay annotations; these conditions cannot be inferred from durations.

Device model, iOS/provider/Expo Go versions, collection date/time, network, power/thermal state, and exact instrumented collection revision are not in the export and remain unverified. The current workspace branch is test/rideshare-ui-instrumentation, based on 42d88b6 with uncommitted PT-05 instrumentation; this does not independently identify the code loaded during collection. Supply separate nonpersonal session notes if available. See [PT-05 methodology](../device/PT05-HANDOFF.md).

Reproduce validation/summary from PocketCommute:

```sh
node performance/summarize-handoff.cjs performance/results/pt05-iphone.json
```

Raw evidence: [pt05-iphone.json](pt05-iphone.json). SHA-256: `dcb6287ab4d68de66131ba66800bd85314567fb36a8e1f72703403379b94402e`.

Only the new raw export and this results summary were added during this import. No production behavior, earlier PT-01–PT-04 evidence or dependencies changed. No launches/benchmarks were rerun. Nothing was committed or pushed.
