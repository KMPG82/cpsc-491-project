# PT-03/PT-04 iPhone instrumentation results

Source: complete JSON export supplied by the tester, who reports collection on a physical iPhone. Session: `ui-1796878294516`. Device collection was not independently observed in this workspace.

## Validation

The supplied text was a JSON object followed by one extraneous single quote, not a matching pair of outer quotes. That trailing quote was excluded. All 49 records, their order, identifiers, categories and original decimal duration tokens were preserved. No measurements were discarded, relabeled, rounded in raw data or invented. IDs are unique, have consecutive suffixes 1–49, and all records match the session. All durations are finite/nonnegative; all outcomes are success/committed.

Count discrepancy: the prior stated expectation was 20 pickup / 19 destination; the actual export is **19 pickup / 20 destination / 10 confirmation**. Results below follow the actual export.

| Category | Records | Mean ms | Minimum ms | Maximum ms | Recorded success rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| PT03-pickup | 19 | 14.343 | 9.430 | 20.464 | 100% (19/19) |
| PT03-destination | 20 | 15.586 | 8.892 | 20.585 | 100% (20/20) |
| PT04-confirmation | 10 | 18.663 | 16.123 | 22.034 | 100% (10/10) |

Summary command (from PocketCommute):

```sh
node performance/summarize-ui-timing.cjs performance/results/pt03-pt04-iphone.json
```

Mean/min/max were independently checked with Python Decimal using the original numeric tokens. The table rounds for readability; the raw JSON retains full supplied precision. Success rate means committed records / all exported attempts in that category. No failure records are present; this does not independently establish whether any attempts were omitted before export. All categories meet the planned minimum of ten samples, and all samples are included.

## Measurement method and limitations

These are JavaScript handler-entry-to-layout-effect measurements from development-only instrumentation using performance.now(). PT-03 ends when the exact selected-location object is committed in the selected-card state, editing is false and suggestions are closed. PT-04 ends when the matching confirmed state commits. The measurement ends at the relevant layout-effect callback; it does not time every effect across the app. See [instrumentation procedure](../device/UI-INSTRUMENTATION.md).

These are NOT finger-contact-to-visible-frame, native layout, compositor/pixel-presentation, Geoapify request, keyboard-animation-completion or external provider launch timings. A recorded success indicates the matching commit state, not independent visual verification. Development-mode checks, timer/ref bookkeeping, DevTools and layout-effect execution add uncalibrated overhead. Logging occurs after the stop timestamp but can affect later trials. No overhead correction or latency acceptance threshold was applied.

All 49 samples belong to one exported session. Additional selection trials may arise from confirmation resets; the export alone does not identify the reason for each selection. Trial order, map/GPS work, device load, and repeated use may affect timing; samples are not proven independent. Report these as descriptive results for this session, without generalizing to release builds or other devices. Retained numerical precision is not evidence of equivalent timer accuracy.

The export does not include iPhone model, iOS/Expo Go version, power/thermal/network state, actual instrumented source revision/diff, or verified collection date/time. These remain unverified and should be supplied in separate session notes before final report submission. Do not infer them from the session ID. Raw data are [pt03-pt04-iphone.json](pt03-pt04-iphone.json).

Raw-file SHA-256: `6d93a27512f460f2364dde73907ead4f6e897d739c5eaf3a711dd264e2921d9a`.

No production code, previous performance results or dependencies were changed during this import. No commit or push was performed. PT-05 remains pending.

## Environment and preservation validation

| Environment field | Evidence |
| --- | --- |
| Collection device | Physical iPhone, as reported by tester; model and iOS version not supplied |
| Measurement runtime | Development-only React Native JS handler-to-layout-effect instrumentation; exact on-device runtime versions not exported |
| Source lineage | Instrumentation branch based on performance commit 99ee1b6; actual collection revision/diff not encoded in export |
| Workspace validation | Node 26.11.1, Expo 58.1.0, React Native 0.88.1, React 19.3.0 on Darwin arm64; these are workspace versions, not verified device metadata |
| Missing collection metadata | Date/time, iOS/Expo Go version, device model, network, power and thermal state remain unknown |

Pre-publication checks: TypeScript, recorder lifecycle checks and script syntax passed. Expo's offline SDK dependency check reported dependencies up to date; online compatibility validation was unavailable. ESLint and Expo Doctor are not installed and were not auto-installed. The isolated renderer emits its documented deprecation warning. No latency benchmarks were rerun. Raw JSON SHA-256 remains as stated above.

Temporary measurement code consists of useUiCommitTiming.ts and its call sites in AddressAutocomplete.tsx and rideshare_input.tsx, plus the recorder validation harness. It remains opt-in and development-only, and must not be merged into production branches as part of results publication. Reusable evidence consists of this report, the untouched raw export, the summarizer and the documented methodology. Existing PT-01/PT-02 data and external-camera protocols are preserved.
