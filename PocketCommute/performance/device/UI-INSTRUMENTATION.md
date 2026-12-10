# PT-03/PT-04: development-only JS handler to React commit

Status: implementation prepared; physical iPhone trials NOT EXECUTED. This is an alternative methodology, not an execution of the external-camera protocol. Do not populate the camera observations with these measurements. Existing PT-01/PT-02 and camera files remain unchanged.

## Isolation and boundaries

Branch: test/rideshare-ui-instrumentation, based on performance commit 99ee1b6. Production baseline remains ffc6baf. Record this branch's actual HEAD and uncommitted diff with the collected results: the instrumented source is currently uncommitted. No provider, Geoapify, hook business logic, navigation or unit-test changes.

Both `__DEV__` and `EXPO_PUBLIC_RIDESHARE_UI_TIMING=1` are required. Release builds do not create measurement timers, log/retain rows or expose the export API. No API key or private environment value is required by instrumentation; EXPO_PUBLIC values are public. Existing location/search configuration is used normally. Turning the flag off requires restarting Metro and fully reloading; do not rely on Fast Refresh for changing sessions/flags.

PT-03 starts with the timing call at the beginning of the suggestion onPress callback, before setEditing/selectSuggestion. A useLayoutEffect in the actual AddressAutocomplete component records the end after a commit whose selectedLocation is the exact tapped object, selected display exists, editing is false, and suggestions are empty. Pickup and destination have separate test types. This includes scheduling/rendering until that layout-effect callback, not every effect in the whole app.

PT-04 starts at the beginning of handleConfirm, after constructing its opaque measurement token and before business guards/state work. Its screen useLayoutEffect stops only when confirmed is truthy and the token matches the attempt. The existing conditional confirmation subtree is part of that committed screen render. It is NOT a native layout, compositor, screen visibility, keyboard completion, finger contact or external-app measurement. Timestamp calls themselves have finite overhead. React documents layout effects as commit-phase callbacks: https://react.dev/reference/react/useLayoutEffect .

No artificial state update is used to force a commit. A failed business guard records failure. Edits invalidate pending timing. Overlaps invalidate BOTH the old and new attempts; production callbacks still proceed normally. Unmount and a five-second watchdog record failure. This is an administrative watchdog, NOT a latency threshold. JS blockage can delay the watchdog. Successful commit samples mean matched React state, not independently proven functional/visual correctness. Visually inspect the intended state as a separate sanity check; record any mismatch in session notes.

The recorder captures the end timestamp before JSON serialization/console logging. Start-side ref/timer work, layout-effect checks, retained records, dev validation and DevTools still add overhead; other field effects and logging may influence neighboring measurements. Overhead is not calibrated or subtracted. Development results must not be represented as release-build performance.

## Launch and environment

From the repository root:

```sh
cd PocketCommute
EXPO_PUBLIC_RIDESHARE_UI_TIMING=1 npx expo start --go --clear
```

Open the QR URL in a compatible Expo Go on the physical iPhone (same reachable network). This app is SDK 58: if the installed Expo Go cannot run that SDK, use a compatible development build instead and label the environment; do not upgrade dependencies simply for measurement. Do not run --no-dev. No benchmark commands need to be rerun.

Record session date/time/timezone, physical iPhone model, iOS, Expo Go/dev-client version, React Native/Expo/Hermes versions, current source commit and diff, build mode, battery/power/thermal state, network type, permission state, and keyboard condition. Use one device, one build and stable settings. Never paste .env, full Expo config, addresses, coordinates or network URLs into results.

Open Rideshare. Let location permission and GPS settle; do unscored practice first. Fully reload after practice for a clean recorder session, then let setup settle again. Avoid Fast Refresh, edits to source, backgrounding, profiling recordings and breakpoints during collection. Reconnect/reload is a NEW session: export existing rows before doing so.

## 30 valid trials

1. Pickup: use a fixed public query (e.g. 800 N State College Blvd, Fullerton, CA), wait for suggestions to finish, then tap the same identifiable result. Verify selected card/badge, and a success row with test PT03-pickup. Tap the card to edit, change input and search again, then select again. Do 10 successful trials one at a time. Reset edits/searches are normal user activity; instrumentation never calls Geoapify. Do not drag markers. Keep destination state consistent in this block.
2. Destination: follow the same process for PT03-destination, with a fixed public destination query. Do 10 successful trials, keeping pickup state consistent. No need to log actual query/addresses. Note live-data changes or setup failures separately.
3. Confirmation: with both addresses selected, dismiss keyboard and press Confirm locations once. Check confirmed labels and PT04-confirmation success output. Edit/reselect one location to invalidate confirmation, then confirm again. Do 10 successful confirmations. Each reset selection also generates an extra PT-03 row: KEEP these records. Analyze all recorded successful PT-03 samples and report n (which may exceed ten), or collect separate fresh sessions per group. Never silently cherry-pick the fastest ten. Do not tap Open Uber/Lyft.
4. Preserve all failed attempts while collecting additional valid trials until each target reaches 10. No automatic ten-trial cutoff exists. Trial IDs are attempt IDs, not success counters. If a five-second timeout or overlap appears, wait, inspect state, and retry as a new attempt; do not delete failure rows. Wait for pending attempts before exporting. Export before reload/unmount to avoid losing the session; unmount failures are included if export occurs afterward without reload.

For exactly ten selection samples per block, use a separate fully reloaded session for each group; confirmation setup still generates extra selection rows. Keep all three raw files and summarize each separately. Do not mix session IDs or average already-computed averages.

## Capturing and saving raw observations

Structured lines use prefix `POCKETCOMMUTE_UI` and include only session, trialId, test, elapsedMs, status and reason. Modern React Native may not forward console logs to the Metro terminal. Reliable supported output is React Native DevTools Console: after the phone is connected press `j` in the Expo terminal, or use the device developer menu's Open DevTools. See https://docs.expo.dev/debugging/tools/ . Keep this tool connection consistent and avoid breakpoints.

After trials, run in the DevTools Console:

```js
globalThis.pocketCommuteUiTiming.dump()
```

Copy the returned JSON string CONTENT (not surrounding JS quote marks or escaped display representation) using the console's string-copy facility. Alternatively use console.log(globalThis.pocketCommuteUiTiming.dump()) and copy the raw object text. Validate that it starts with `{` and ends with `}`. Save using an editor as a NEW file such as `PocketCommute/performance/results/ui-iphone-YYYY-MM-DD-session01.json`. Do not overwrite older raw files. This API exports all session rows even if console lines were missed; no addresses or expected-state objects are serialized. If the API is undefined, verify flag/development mode and reload before collecting; it should be undefined in a release build.

Add a separate session-notes text/Markdown file with nonpersonal environment metadata and the visually checked outcomes, distinguishing collection issues from app failures. Do not claim the desktop controlled checks are iPhone measurements. No raw device file has been created yet.

From PocketCommute validate/summarize the saved JSON:

```sh
node performance/summarize-ui-timing.cjs performance/results/ui-iphone-YYYY-MM-DD-session01.json
```

This rejects duplicate IDs, inconsistent sessions, invalid durations and status/reason mismatches. It prints per-group attempted/valid/failure counts and success rate, plus mean/min/max of successful committed samples. A group with no samples returns null (report N/A, not zero). Success rate = committed / all attempts; durations for failures are elapsed-to-invalidation, NOT commit latency and are excluded from latency aggregates. Keep failures in raw evidence and describe their reasons. The tool does not independently verify a physical device or visual correctness: session notes establish provenance. Exported rows are in memory only; reload/process loss before export loses evidence. Do not pool camera results or PT-01/PT-02 desktop measurements with this method.

## Validation completed in development workspace

TypeScript and offline Expo dependency check passed; online Expo compatibility validation unavailable. No dependencies installed for this change. ESLint/Expo Doctor are absent; no auto-install/configuration was performed. Recorder checks use the existing temporary renderer installed for PT-02 and a controlled clock: exact expected state, unrelated commits, overlaps, edit invalidation, timeout, unmount, export and production-disabled behavior passed. These are software checks, not latency observations. Reproduce with `node performance/validate-ui-timing.cjs` (same external renderer setup as PT-02). Device wiring, Expo Go compatibility and actual iPhone timing remain to be verified on the phone. PT-05 remains pending.
