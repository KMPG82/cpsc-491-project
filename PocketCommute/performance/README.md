# Rideshare Facilitation Performance Testing — Section 16.2.2

## Scope and repository inspection

Inspection date: December 9, 2026 (America/Los_Angeles).
Branch: `chore/expo-sdk-58`; commit: `ffc6baf7c91d38eb88fc515f1499284ef4bc464e`.
Initial working tree: only untracked root `.DS_Store`.

Relevant production files:
- `src/app/(tabs)/rideshare_input.tsx`: address selection, map, confirmation, provider buttons.
- `src/components/AddressAutocomplete.tsx`: suggestion Pressable and selected-location display.
- `src/hooks/useAddressAutocomplete.ts`: 500 ms timer, AbortController, request-version guard.
- `src/utilities/geoapify.ts`: production HTTP request and location normalization.
- `src/utilities/rideshare.ts`: URL construction and native-link/web fallback dispatch.

No test scripts, test framework, benchmark scripts, or performance tests were found in the tracked checkout. React test renderer, React Native Testing Library, ESLint and expo-doctor are not installed. Existing React and TypeScript are reused. No unit tests or Navigation files are changed.

`app.config.js` obtains `GEOAPIFY_API_KEY` from the environment through dotenv and exposes it as `expo.extra.geoapifyApiKey`. The benchmark resolves that configuration using the installed `@expo/config`; it records only whether a nonblank key exists. Never print full Expo configuration, fetch URLs, exceptions, response bodies, or environment variables.

## PT-01: actual autocomplete completion

From PocketCommute:

```sh
node performance/geoapify-benchmark.cjs
```

The script transpiles the actual production utility in memory using the installed TypeScript compiler. An adapter supplies Expo Constants with the resolved app configuration. It does not reproduce or alter the utility's business logic. Node fetch performs real requests. There are exactly 10 sequential calls with query `800 N State College Blvd, Fullerton, CA`, no warmup, a 1-second gap after each completed attempt, and a 15-second timeout per request. The production limit of 5, English language, and US filter remain active; proximity is omitted deliberately to keep the request reproducible. Never run parallel benchmark instances.

`performance.now()` measures utility entry to resolution/rejection, including body download, JSON parsing, and normalization. Separate header and full-body times are recorded. The timeout bounds the harness only; it is not a production timeout. Connection/DNS caches are not cleared. The first run is included and may contain connection setup overhead. A successful call means the HTTP response and normalization succeeded; resultCount separately records empty results.

Timestamped raw JSON includes environment, commit, every duration, response status, success rate, and successful-only/all-attempt aggregates. Failed attempts must never be presented as service response times. The initial `invalid_harness_run` file reflects a corrected Constants import adapter error, made no network calls, and must be excluded. The DNS-failed run is retained as environmental failure evidence. No threshold is specified: these are descriptive measurements, not a pass/fail latency claim. Node/macOS measurements are not representative of iPhone network timings.

## PT-02: debounce and stale responses — unexecuted

Configured delay is 500 ms, established by inspection, not an observed measurement. No hook renderer exists here; a hand-written simulation of React would not verify the production lifecycle. Use a separate local measurement build and the actual hook, with an installed compatible React renderer or on the device. Do not change the 500 ms production delay or request guards.

Exact controlled scenarios (10 trials each, serial, reset between trials):
1. Invoke the actual `onChangeText` with `8`, `80`, `800`, `800 N` at target offsets 0, 100, 200, 300 ms. Record actual callback timestamps with performance.now(). Keep proximity stable. Wrap the imported search boundary to record its entry timestamp and query. Wait at least 800 ms after the last edit. Expected request count is one; record observed count, last-edit-to-search duration, and deviation from 500 ms. Report target and actual input offsets separately.
2. Type `800`, let its request start, then type `800 N`. Make the first search return a distinctive OLD suggestion after the second returns NEW. Use a test-only deferred search adapter that deliberately ignores AbortSignal, exercising the real hook's version guard. Resolve NEW at 50 ms after its start and OLD 200 ms later. Capture actual start/resolve timestamps, abort state, and every committed suggestion array. OLD must never appear after supersession. Repeat with an abort-respecting adapter. These adapters verify lifecycle behavior; their timing is not Geoapify response performance.
3. Separately run a live-network case to observe abort behavior, without claiming the race ordering is deterministic. Record proximity changes because receiving GPS coordinates retriggers the hook effect and can add a request.

Save trial, target input offset, actual input offset, search-start offset, observed debounce, search count, abort event, and stale-visible flag. Fake timer results verify configured scheduling only; publish real monotonic-timer results separately. No stale-response or request-count success is claimed until executed.

## PT-03/PT-04: exact physical iPhone procedure — unexecuted

Use the existing app unchanged for visible end-to-end timing:
1. Install a reproducible release build from the recorded commit. Record iPhone model, iOS version, build identifier, Hermes/React Native/Expo versions, display refresh rate, power mode, thermal state, permission state, and network type. Close unrelated load; leave map/GPS behavior enabled and record whether proximity has settled. Do not record personal addresses or notifications.
2. Film the screen and finger together with an external camera at a fixed known frame rate (ideally 120 or 240 fps). iOS screen recording alone does not provide a reliable touch-onset timestamp. Record frame rate and any dropped frames. Start with a warmed app and settled GPS; report cold-start trials separately.
3. PT-03: search the fixed query, wait for suggestions to finish, then tap one. Start at first frame of finger contact; end at first frame showing the selected card and Selected badge with the correct address. Run 10 trials for pickup and 10 for destination; reset by editing between trials. Save video and frame numbers. This measures touch-to-visible response, not JS handler-only time.
4. PT-04: select both locations, dismiss the keyboard, ensure the confirmation button is enabled. Tap Confirm locations. End at first visible frame showing both the confirmed message and provider controls. Run 10 trials, invalidating and reselecting a location between trials. Keep camera framing constant. Report keyboard-visible confirmation separately if measured.
5. Compute `(endFrame - startFrame) * 1000 / fps` per run. Resolution is one frame and each endpoint is quantized; state that uncertainty. Keep recordings locally and retain a CSV with test, trial, build, fps, startFrame, endFrame, latencyMs, success, notes. Summarize successful trials separately from failed ones.

For JS-handler-to-render analysis, use a separate instrumented build: mark performance.now() at the actual suggestion onPress/handleConfirm entry and use a React Profiler around the real affected subtree to record commits. This measures React commit latency, NOT pixels displayed. A layout callback or requestAnimationFrame is also not proof of presentation. Use the external video for true visible latency. A native UI automation runner can timestamp taps and accessibility-state changes; label that accessibility availability latency rather than actual frame presentation. No mocked setState timings may replace these measurements.

## PT-05: handoff — unexecuted

Use an isolated measurement build of the actual screen and utility. At handleOpenRide entry record monotonic T0; immediately before the existing Linking.openURL call record T1; immediately after its promise settles record T2 and success/failure. For fallback, record app rejection, web dispatch, and web settlement separately. Keep URL content out of logs. No extra delays or changed handoff logic. Report T1-T0 as initiation/preparation, T2-T1 as dispatch acknowledgement, and T2-T0 as handler-to-acknowledgement. Promise settlement is not external app readiness. An AppState background event also does not prove provider readiness.

For actual launch/render latency use the same external video: start at provider-button touch; end at the first usable provider trip screen with the expected pins/addresses. Record cold (terminated) and warm provider states separately, app versions, login state, network, and fallback condition. Do 10 runs per provider per chosen condition. Never tap Request, Confirm ride, payment, or any booking action. Return to PocketCommute after observing populated locations. Test missing-app fallbacks separately and record browser/store landing time, not app launch time. Installation does not guarantee trip preservation. If sign-in or onboarding blocks the result, record that outcome rather than a successful launch.

These device procedures are instructions, not executed tests. In a future instrumented branch, keep measurement changes separate from this harness and do not mix its results with release video measurements.

## Validation and report presentation

TypeScript: `./node_modules/.bin/tsc --noEmit` passed on this checkout.
Expo: `CI=1 EXPO_NO_TELEMETRY=1 ./node_modules/.bin/expo install --check` reported dependencies up to date using the local SDK dependency map. Online validation was unavailable; this is not full Expo Doctor certification. Installed Expo is 58.1.0, React Native 0.88.1, React 19.3.0; Node 26.11.1 on Darwin arm64. Official SDK 58 documentation was consulted. ESLint is absent and Expo lint would install/configure it, so lint is not run to preserve dependencies and configuration. expo-doctor is absent and was not downloaded.

Recommended report artifacts:
- Table of PT-01 through PT-05 with environment, sample count, measured boundary, and execution status.
- PT-01 per-run completion-time table and line/dot plot; distinguish failures and first-run overhead.
- Summary of successful-only mean/min/max plus success rate (never replace missing successful data with zero).
- PT-02 input/search timeline and observed debounce versus configured 500 ms, once executed.
- Separate PT-03/PT-04 visible latency tables and PT-05 dispatch versus externally observed readiness tables, once executed.

No business logic, app configuration, Navigation code, unit tests, dependencies, commits, merges, pushes, or ride bookings are part of this harness.

## PT-02 executed harness (supersedes the earlier unexecuted plan)

Run from PocketCommute. Install only a renderer matching the project's React version in an external directory; do not change package.json or package-lock.json:

```sh
npm install --prefix /private/tmp/pocketcommute-pt02-renderer --no-audit --no-fund --ignore-scripts --package-lock=false react@19.3.0 react-test-renderer@19.3.0
node performance/debounce-benchmark.cjs
```

For another external installation set `PT02_RENDERER_DIR` to its directory. The harness rejects a React version mismatch. It uses the installed TypeScript compiler to transpile the unchanged actual hook in memory and mounts it using real React and matching react-test-renderer. Only the imported searchAddresses network boundary is replaced. No API keys/configuration are loaded and no HTTP calls occur. This is a desktop React hook experiment with mocked network responses, not live Geoapify or physical-device testing. react-test-renderer emits a deprecation warning; it is used as an isolated measurement tool, not added to production dependencies.

Each of A–E runs 10 times serially, with a fresh mount and fixed undefined proximity. No StrictMode replay is enabled. Real setTimeout and performance.now are used, not fake timers. Input callback entry, search entry, abort events, response resolution, selection, and committed hook state are timestamped. Search entry timestamps come from the mock itself, not polling detection (poll interval 10 ms). Snapshots are captured by useLayoutEffect in the harness probe; they do not measure screen painting. Timer waits within act can defer React commits; snapshot timings and whole-scenario durations must not be reported as app render latency.

- A: one `800 N` edit; record input-to-search delay and one request.
- B: `8`, `80`, `800`, `800 N` edits at target 100 ms intervals; save actual offsets and require each actual interval under 500 ms; record final-edit-to-search delay and require exactly one final-query request.
- C: allow OLD search to start, edit NEW, wait for NEW search, resolve NEW first, then resolve OLD 100 ms later despite its real signal being aborted. Require two requests, an observed OLD abort, NEW retained, and no OLD suggestion committed after supersession.
- D: allow OLD search to start, select a known fixture, resolve OLD 100 ms after selection despite abort, and observe another 600 ms. Require one request, observed abort, selection retained, and no suggestion reopening in captured commits.
- E: type `800`, clear after approximately 100 ms, observe another 650 ms. Require zero requests, no suggestions, and loading false. This covers canceling a pending debounce timer, not just an initially empty mount.

A/B summaries include mean/min/max observed debounce and deviation from configured 500 ms. Behavioral success means the listed request/state assertions passed; there is no invented latency acceptance threshold. C/D show the combined abort/version protection rejects late responses even if the mock transport ignores cancellation. They do not isolate the version guard independently of the signal-aborted guard, prove actual network cancellation, or test error races. The intentionally controlled C/D response timings are not network latency measurements. Finite observation windows cannot prove arbitrarily late behavior. Unmount cleanup follows each trial. No app URL is opened and no ride can be booked.

Raw timestamped PT-02 JSON preserves all 50 trials, request counts, input offsets, commits, environment, source hash, and summaries. See results/PT02-RESULTS.md for measurements. PT-03 through PT-05 remain unexecuted and retain the physical-device procedures above.

Git inspection before PT-02: `chore/expo-sdk-58` has no upstream. Reflog records rideshare feature -> homepage -> chore branch, then commit ffc6baf (SDK upgrade). The feature branch is at 8010254 and locally reports 89 commits ahead of its remote-tracking ref; these are local refs, not freshly fetched remote state. No branch switch or merge was performed. Recommend a dedicated performance branch based on this tested SDK-58 commit once its integration destination is agreed; do not commit SDK-58 measurement artifacts on the older feature branch without reconciling the baseline.
