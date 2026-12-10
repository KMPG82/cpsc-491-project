# PT-05 Uber/Lyft handoff — iPhone collection protocol

Status: collection completed with 16 tester-supplied iPhone attempts (8 Uber, 8 Lyft), short of the planned 20. See [actual results](../results/PT05-IPHONE-RESULTS.md). External app readiness is unmeasured. Branch test/rideshare-ui-instrumentation, baseline 42d88b6. Preserve the actual source revision/diff used for device testing with session notes. PT-01–PT-04 results and their protocols are unchanged.

## Timing boundaries and outcomes

Development flag: EXPO_PUBLIC_RIDESHARE_HANDOFF_TIMING=1, additionally gated by __DEV__. Start is performance.now() inside beginHandoff, the initial call in handleOpenRide, before guards, URL building or linking. The measured interval includes handler preparation and JS scheduling. It is not the isolated native bridge call duration. The end is performance.now() immediately after the native Linking.openURL await resolves or enters its rejection catch. Thus nativeDurationMs always ends at native link settlement, even when fallback subsequently occurs.

If native rejects, its nativeStatus is rejected. A separate timer starts immediately before the existing web openURL and ends when that promise resolves/rejects. fallbackDurationMs measures only this web attempt. totalDurationMs spans handler start to final settlement and is retained in raw data but MUST NOT be pooled with native-only duration. No provider URL or parameter has changed. The same native-first, web-on-any-native-error behavior, propagated fallback errors, screen guards and alerts remain. Rejection may mean cancellation of an OS prompt, not necessarily a missing app. Promise resolution means OS acknowledgement/opening, not price availability, address acceptance or booking.

Rows contain only session, trialId, provider, status, nativeStatus, nativeDurationMs, fallbackStatus, fallbackDurationMs, totalDurationMs. Outcomes: native-resolved, web-resolved, web-rejected, guarded, internal-failure, pending. Failed attempts are retained. A guarded attempt has no native dispatch duration. A builder/pre-dispatch failure is internal-failure, not a native-link rejection. An unsettled promise stays pending with unavailable durations null; there is no extra timeout, automatic retry, network request or external launch. Do not convert pending to success or zero milliseconds. If the JS runtime is destroyed before export, in-memory evidence is lost; preserve any console records separately and document loss.

The module exports `pocketCommuteHandoffTiming.dump()` only when enabled in development. No address, coordinate, URL, error text, API key or device identifier is recorded. Logging occurs after the end timestamp and is not emitted between native rejection and fallback dispatch. Ref/object/clock work and development tooling still add overhead. The existing PT-03/PT-04 recorder should remain off during this series.

## Launch and metadata

From repository root:

```sh
cd PocketCommute
EXPO_PUBLIC_RIDESHARE_HANDOFF_TIMING=1 npx expo start --go --clear
```

Use compatible SDK-58 Expo Go or an existing compatible development build. Record which one; do not mix conditions. Fully reload after enabling the flag. Do not enable EXPO_PUBLIC_RIDESHARE_UI_TIMING; remove it from the launch environment if previously exported. No new dependency or native configuration is required. Use public test locations through the existing UI; confirm the pair once. Instrumentation does not perform location searches.

Record these session notes BEFORE collection (leave unknown values explicitly unknown):

| Field | Observation |
| --- | --- |
| Session ID, collection date/time/timezone | |
| Source commit plus instrumentation diff/build ID | |
| iPhone model, iOS version | |
| Expo Go or development build and version; Hermes/RN/Expo versions | |
| Uber/Lyft app versions, installed/not installed, logged-in condition | |
| Provider start state (warm/background or force-closed/cold) | |
| Network, power mode, battery/charging, thermal state | |
| DevTools connection state; OS prompt behavior | |
| Reset procedure and deviations/interruption notes | |

Expo Go is the caller, so results reflect its development runtime, OS consent behavior and scheduling rather than a standalone release PocketCommute binary. iOS can background/suspend JavaScript during app switching. The promise callback may run only when PocketCommute/Expo Go is active again. In that case the measured interval includes suspension and the tester's return delay; it is NOT reliable native OS dispatch-only latency. Record this condition and keep it separate; do not subtract an estimated delay. Watch whether the structured record appears before returning, but don't interpret a delayed DevTools display alone as proof of callback timing. When suspension cannot be ruled out, label measurements handler-to-observed-JS-settlement under app switching. No current instrumentation can measure provider readiness directly.

## Ten Uber + ten Lyft attempts, manually paced

1. Perform at most one practice launch per provider, then export/label practice separately and fully reload for a clean scored session. Let Rideshare permissions/proximity and confirmed locations settle again. Keep the same nonpersonal test trip and keyboard condition. Do not share screenshots containing addresses.
2. Start with both providers installed and already signed in if available. Choose one consistent warm or cold condition. For warm runs, open the provider beforehand without booking, then return. For cold runs, close only that provider before each trial. Do not terminate Expo Go. Record actual reset state, not assumed process state. Treat warm/cold as separate datasets; if collecting both, plan ten per provider PER condition.
3. Tap Open Uber once. Wait for app/website navigation to settle. Observe usable ride-selection state if possible, but NEVER press Request, Reserve, Confirm ride, payment or booking controls. Return via app switcher to the existing PocketCommute session. Do not reload it.
4. Wait until the app is interactive, the provider button is enabled, and no link is pending. Then allow at least five seconds of idle foreground time before the next trial. This is a reset interval, not an acceptance threshold. Do not queue launches or automate repeated taps.
5. Record trial ID, intended condition, actual landing type, OS prompt, login/onboarding, callback/return ambiguity, and any error. Obtain ten Uber attempts and ten Lyft attempts if feasible; keep failures in the denominator and raw data. Stop if prompting or unexpected behavior makes safe observation impractical. Never force success by altering URLs. Explain unexecuted trials.
6. For a separate missing-app fallback condition, use a device where the app is already absent if available. Do not uninstall/reinstall user apps merely for this protocol. Keep these records/session notes separate from installed-app trials. Fallback may land in a browser/sign-in flow; it does not guarantee trip preservation. Native rejection followed by web success is still a native failure with successful fallback, not native success.
7. Do not mix any practice, cold/warm, missing-app, or suspension-affected groups without explicit reporting. The raw schema intentionally has no inferred condition; collect separate sessions/files or map trial IDs to condition in the notes. No automatic ten-trial cutoff or retry exists.

Optional ledger (repeat until U01–U10 and L01–L10 are documented):

| Planned trial | Exported trialId | Provider/reset condition | Actual landing type | Callback/return ambiguity | Nonpersonal notes |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## Export and summarize

With the physical app connected, press j in the Expo terminal to open React Native DevTools. Keep breakpoints/profiler off. Console lines start with POCKETCOMMUTE_HANDOFF. Metro may not forward these logs; DevTools Console is the supported fallback.

Run after pending attempts settle and before reload:

```js
globalThis.pocketCommuteHandoffTiming.dump()
```

Copy the JSON string content (not JS quote wrappers) to a NEW `PocketCommute/performance/results/pt05-iphone-SESSION.json`. Do not overwrite existing results. If trials remain pending, export them as pending and explain; do not wait indefinitely or relaunch repeatedly. The dump returns all current rows, including failed attempts. Take a final export after settlement in a separately named file if necessary and avoid double-counting the same IDs across snapshots.

From PocketCommute:

```sh
node performance/summarize-handoff.cjs performance/results/pt05-iphone-SESSION.json
```

The script validates envelope/rows, session/ID uniqueness, outcomes and nonnegative finite durations. Per provider it prints separate n/mean/min/max for native resolved, native rejected, fallback resolved and fallback rejected. Native resolution rate = resolved native attempts / all settled native attempts. Fallback resolution rate = resolved web attempts / all settled fallback attempts. Guarded, internal failures and pending counts remain explicit and are not silently counted as success or zero. Rates are fractions (multiply by 100 for percentages). A missing subgroup returns null (report N/A). Pending trials can already have a native rejection recorded; native statistics still include that settled rejection. No external-readiness statistics are produced. Add condition-specific analysis before using mixed-condition exports in the report.

## External readiness metric B

For this in-app session label readiness **unmeasured**. A background AppState event, openURL resolution, or absence of an error is not a usable provider screen. Manual observation can document whether the correct ride-selection screen appears, without assigning milliseconds. Login, onboarding, prompts or unsupported location population are separate observed outcomes.

If later reliable timing is needed, use a separately declared external high-frame-rate camera capturing the physical tap and provider display. Define start as contact (or release consistently), stop as first frame with the correct usable ride-selection screen and location fields, retain frame indices/capture-rate metadata, and validate state persistence. That is touch-to-readiness, NOT JS-handler-to-readiness. iOS screen recording alone does not establish handler/contact onset; synchronizing separate JS and video clocks requires verified alignment. Until such evidence exists, no readiness duration may be claimed. Never book a ride to establish readiness.

## Validation and limitations

`node performance/validate-handoff.cjs` uses controlled clock values and a mock expo-linking boundary; it executes the real handoff utility with no external launches. It checks native success, rejection/fallback success, both links failing with unchanged rejection propagation, guarded/pending states, duplicate IDs, and production/flag-off disabling. These are lifecycle/schema checks, NOT device latency results. TypeScript passes. Expo offline compatibility check reports dependencies up to date; online verification unavailable. ESLint/Expo Doctor are not installed and were not auto-installed. No benchmarks were rerun. The collected raw export is preserved in results/pt05-iphone.json; it contains exactly 16 native-resolved attempts and no fallback attempts.

Review uncommitted PT-05 diff before any later commit. Existing URL builders, autocomplete/Geoapify, Navigation, and all prior performance evidence must remain unchanged. Debug/Expo Go overhead, native consent prompts, provider launch state and iOS suspension limit generalization; no latency threshold or guaranteed ten successful launches is assumed.
