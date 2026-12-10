# PT-03/PT-04 physical-iPhone protocol

Status: prepared, not executed. No device measurements or outcomes are available.
This supplements the existing performance README without changing PT-01/PT-02 artifacts.
Use [OBSERVATIONS.md](OBSERVATIONS.md) for collection. No production changes or dependencies are needed.

## Method and measured boundaries

Primary method: film the physical test iPhone and tapping finger together using a separate camera, preferably at a verified 120 or 240 captured frames per second. A second phone with suitable Slo-mo mode is sufficient. Use a stand, bright even lighting, readable screen, locked focus/exposure where available, and a view that shows contact without obscuring the endpoint. Do not enable a screen overlay or change app logic.

Apple documents that slow-motion frame-rate options depend on camera model: [Record a video](https://support.apple.com/en-ca/guide/iphone/iph61f49e4bb/ios). Automatic low-light frame-rate adjustments can affect recordings: [Video settings](https://support.apple.com/en-asia/guide/iphone/iphc1827d32f/ios). Verify actual capture cadence rather than assuming the selected setting is the exported file rate.

Keep original recordings and their capture metadata. Use an existing frame-step-capable viewer/editor; record its name/version. Do not use a slowed-down playback clock as real elapsed time. For original high-rate frames use their capture rate; for variable-rate footage use verified capture-time timestamps. A slowed export may have 30 fps playback despite 240 fps capture; if the original capture-time mapping cannot be established, mark the timing invalid. Never interpolate frames or convert footage before counting.

Native iOS screen recording can supplement readability but is not the primary timer: it does not establish finger contact, may change workload, and must not be assumed to capture at the display refresh rate. If used, record it as a separate condition. Instrumentation in another measurement build could measure handler-entry to React commit, but that is not pixels presented; neither Profiler commit, onLayout nor requestAnimationFrame alone substitutes for visible timing. This protocol adds no instrumentation.

| Group | Start frame S | End frame E |
| --- | --- | --- |
| PT-03 pickup | First captured frame in which finger visibly contacts the intended pickup suggestion | First captured frame showing that field's correct selected-address card and Selected badge, with its suggestion list closed |
| PT-03 destination | Same contact rule for the intended drop-off suggestion | First captured frame showing that field's correct selected-address card and Selected badge, with its suggestion list closed |
| PT-04 confirmation | First captured frame of contact with the enabled Confirm locations button | First captured frame showing both Locations confirmed on the button and Your ride locations are confirmed in the confirmation panel |

Also record release frame R (first frame finger has visibly separated). Report E-S as primary touch-to-visible latency, R-S as finger dwell, and E-R as optional release-to-visible latency. The app's Pressable handlers run on release, so E-S includes dwell and must not be called pure processing time. Do not clamp negative E-R values: review endpoint selection if this occurs. Where the card uses a formatted primary/secondary address, match that displayed form rather than requiring a one-line copy of the original input. Keep the whole target card visible. PT-04 provider buttons may be recorded as a secondary endpoint, but are not required by this primary confirmed-state endpoint; do not mix it with the older README's broader provider-controls endpoint.

For either endpoint, inspect the following frames to confirm correctness persists for at least 0.5 seconds; retain the first qualifying frame E, not the end of that validation interval. Rolling scan or blurred/partial text that cannot be read does not meet the endpoint. If touch onset or output is obscured, mark timing invalid rather than infer it from a pressed-state color.

## Fixed environment and test data

Before collection fill in all session metadata in the template: date/time/timezone, operator, app commit and build ID, build mode, test iPhone model/iOS, React Native/Expo/Hermes versions if known, display refresh setting/range, camera model and verified capture fps, file timing mapping, viewer, power/thermal/charging state, brightness, text size, permissions and network. Unknown values must be labeled unknown, not inferred. Record the actual installed build's source commit; the performance branch's commit need not equal the binary's production commit. Prefer a release build with no debugger; do not mix Expo Go/development and release samples.

Use public addresses only. Suggested fixed queries:
- Pickup: 800 N State College Blvd, Fullerton, CA
- Destination: 1201 W Malvern Ave, Fullerton, CA

During setup verify both searches return a usable suggestion. Write down exact chosen suggestion labels (and place IDs/coordinates only if independently available). Reuse those same results, not simply the first list row if ordering changes. If either query is unusable choose a replacement before the session and record it; do not silently substitute during trials. Do not expose API keys or API-key-bearing network logs. Suggestions are live data; their availability is a setup dependency, not PT-03 latency.

Warm the app with one unscored practice for each group. Record practice separately; do not include it in n=10. Let permission dialogs complete and proximity settle before collection, stop typing, and wait for search loading to finish. Keep app foregrounded, network and display settings stable, keyboard state consistent, and screen content in frame. Do not disable normal map/GPS behavior. Pause and record interruptions or thermal changes. Do not collect cold-start samples in this warm-state series.

## PT-03: 10 pickup + 10 destination trials

1. Start an original high-rate clip or note the continuous clip ID. Say/show group and trial ID before the timed action.
2. For a fresh field enter its fixed query. For reset tap the selected card's Tap to edit area, replace input with the same query, and wait for the target suggestion and idle loading state. Keep the other field in the same documented state throughout that group. Never drag map markers.
3. Frame the entire suggestion and selected-card area; avoid a long press. Make one brief deliberate tap on the recorded suggestion. Record S and R; keep filming the expected output for at least 0.5 seconds. Do not tap again to rescue the same trial.
4. Verify the selected card shows the intended address, Selected badge appears, and suggestions close. Mark functional outcome separately from timing validity. Search time before the tap and the 500 ms debounce are outside this timed interval.
5. Reset outside timing and repeat until the ten numbered trials for that field have been attempted. Complete pickup P01–P10 then destination D01–D10; record this fixed order as a potential order/warmup effect. Do not pool the two groups.

## PT-04: 10 confirmation trials

1. Select both fixed address suggestions using the UI; avoid marker selection. Dismiss the keyboard and ensure no permission dialog/loading state is active. Ensure both endpoint labels will be visible without scrolling after the tap. If the physical viewport cannot show both, use a separately declared button-label-only endpoint for the whole session and document that deviation before collecting any trials.
2. Confirm locations must be enabled and the confirmation panel absent. Start/identify the clip and trial C01–C10. Tap once; record S, R and the primary endpoint E. Keep filming at least 0.5 seconds afterward.
3. Verify both labels and the confirmed state persist. Do not tap Open Uber or Open Lyft: external handoff is outside scope.
4. Reset by editing and reselecting a location, which invalidates confirmation. Check the same two addresses are selected and confirmation is again enabled. Reset is outside timing. Repeat for ten attempts.

## Failures, missing data and observation window

Observe each action for 5 seconds of real capture time after contact. This is an administrative observation window, not a performance requirement or acceptable-latency threshold. An expected state that appears and persists within that window is functional success. Wrong/missing state is failure within the window; record what happened, with latency blank if no valid correct endpoint. If it appears later, retain that fact as a late observation without rewriting the original window outcome. Do not turn the 5-second window into a fabricated latency.

A mis-tap, notification, occlusion, lost capture-time mapping or dropped-frame ambiguity is an invalid trial, not automatically an app failure. Keep its numbered row and evidence. Do not overwrite or quietly replace it. Append distinctly named replacement rows only if needed, retaining the original ten attempts and reporting replacement counts. Unexecuted trials remain blank. Record functional success as yes/no/unknown independently of valid timing yes/no; this allows a successful UI outcome with unusable video timing. Stop/reschedule after setup failures rather than claim those as measured app failures.

## Frame precision and calculations

For constant-rate original capture, frame interval Delta = 1000 / fps ms:
- 60 fps: approximately 16.67 ms/frame
- 120 fps: approximately 8.33 ms/frame
- 240 fps: approximately 4.17 ms/frame

Primary latency = (E-S) * Delta. Optional dwell = (R-S) * Delta; optional release latency = (E-R) * Delta. For verified variable capture timing use 1000*(tE-tS), where t values are original capture seconds. Use a consistent zero- or one-based frame index and record it. Differences are unaffected by that choice. A same-frame endpoint is unresolved below frame resolution, not proof of zero latency; label it accordingly.

Under ideal constant-rate, first-observed-frame quantization alone gives about +/- one frame interval on the duration (difference of two endpoint errors). A conservative manual envelope of +/- two frames allows an additional frame of annotation uncertainty; this is not a statistical confidence interval. Blur, occlusion, rolling shutter and ambiguous physical contact can add more uncertainty. Have a second reviewer check all 30 start/end pairs; record disagreements and reconcile without changing the endpoint rule. Report measured durations to precision consistent with frame resolution; preserve unrounded calculations in working notes.

For EACH of pickup, destination, confirmation separately:
- Attempted n excludes unexecuted blank rows. Invalid captures remain counted as attempts and are reported separately.
- Eligible n = functionally successful trials with valid timing and a correct identifiable endpoint. Report eligible n alongside statistics. Do not use blanks or failures as 0 ms.
- Mean = sum of eligible latencies / eligible n; minimum and maximum are the smallest/largest eligible latency. If eligible n=0 report N/A, never 0.
- Functional success rate = yes / (yes + no) * 100%; report unknown/invalid counts and the denominator. If no determinable outcomes exist, report N/A. Also report confirmed successes / all attempted trials to expose missing outcomes (a conservative observed-success fraction, not an imputed failure rate).
- Timing yield = eligible n / attempted n * 100%. Show failure descriptions, invalidations and replacement rows; never average only best or fastest taps.

No observed values exist yet. Sample size ten per group is descriptive and cannot establish population tail latency. Device load, thermal/power state, human tap dwell, display scanout/refresh, keyboard layout, map rendering, GPS effects, live suggestion changes and filming conditions limit generalization. Results measure this device/build/session, not pure React execution or API latency. Do not combine PT-01/PT-02 desktop measurements with these device latencies.

## Evidence and final report

Keep original clips locally with nonpersonal names, for example PT03-P01-original.mov; record file SHA-256 when available and preserve original metadata. Never upload a recording containing private notifications/addresses without review. Store annotated frame numbers and selected stills alongside completed observation notes; avoid huge videos in Git. Report environment, exact boundaries, eligible n, mean/min/max, success rates, frame resolution and limitations. Include one annotated contact/endpoint frame pair and three separate result rows (pickup, destination, confirmation). All values remain unexecuted until videos are captured and reviewed.
