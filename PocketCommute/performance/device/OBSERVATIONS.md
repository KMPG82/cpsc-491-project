# PT-03/PT-04 observations — blank collection template

Status: NOT EXECUTED. Blank cells are missing observations, not zero values. Copy this template for each new device/build/session; preserve the original. Follow [PT03-PT04-PROTOCOL.md](PT03-PT04-PROTOCOL.md).

## Session metadata

| Field | Observation |
| --- | --- |
| Session ID; date/time/timezone; operator; reviewer | |
| App source commit; build ID; build mode/distribution | |
| iPhone model; iOS version | |
| Expo; React Native; Hermes versions (or unknown) | |
| Display refresh setting/range; brightness; text size | |
| Network; permissions; proximity settled | |
| Battery; Low Power Mode; charging; thermal observations | |
| Camera model; capture mode; verified capture fps | |
| Original capture/playback mapping; variable timing if applicable | |
| Viewer/editor name/version; frame index convention | |
| Keyboard and other-field state for each PT-03 group | |
| PT-04 endpoint (default two-label or declared viewport deviation) | |
| Pickup query; exact selected suggestion label | |
| Destination query; exact selected suggestion label | |
| Unscored practice runs; interruptions; deviations | |

## PT-03 pickup

| Trial | Clip ID | Capture fps | Contact S | Release R | Endpoint E | Latency ms | Functional yes/no/unknown | Timing valid yes/no | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P01 | | | | | | | | | |
| P02 | | | | | | | | | |
| P03 | | | | | | | | | |
| P04 | | | | | | | | | |
| P05 | | | | | | | | | |
| P06 | | | | | | | | | |
| P07 | | | | | | | | | |
| P08 | | | | | | | | | |
| P09 | | | | | | | | | |
| P10 | | | | | | | | | |

## PT-03 destination

| Trial | Clip ID | Capture fps | Contact S | Release R | Endpoint E | Latency ms | Functional yes/no/unknown | Timing valid yes/no | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| D01 | | | | | | | | | |
| D02 | | | | | | | | | |
| D03 | | | | | | | | | |
| D04 | | | | | | | | | |
| D05 | | | | | | | | | |
| D06 | | | | | | | | | |
| D07 | | | | | | | | | |
| D08 | | | | | | | | | |
| D09 | | | | | | | | | |
| D10 | | | | | | | | | |

## PT-04 confirmation

| Trial | Clip ID | Capture fps | Contact S | Release R | Endpoint E | Latency ms | Functional yes/no/unknown | Timing valid yes/no | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C01 | | | | | | | | | |
| C02 | | | | | | | | | |
| C03 | | | | | | | | | |
| C04 | | | | | | | | | |
| C05 | | | | | | | | | |
| C06 | | | | | | | | | |
| C07 | | | | | | | | | |
| C08 | | | | | | | | | |
| C09 | | | | | | | | | |
| C10 | | | | | | | | | |

## Evidence/review ledger

| Clip ID | Original filename | SHA-256 | Frame timing verification | Reviewer disagreements/resolution |
| --- | --- | --- | --- | --- |
| | | | | |

If variable-rate capture is used, append original capture timestamps tS, tR, tE for each trial; do not calculate from nominal fps. For failed trials leave a missing correct endpoint blank and explain the observed state/window. For same-frame outcomes mark sub-frame unresolved. Append replacement attempts using distinct IDs, never replace original rows.

## Summary — fill only after actual collection

| Group | Attempted | Yes | No | Unknown | Invalid captures | Eligible timing n | Mean ms | Min ms | Max ms | Yes/(yes+no) % | Yes/attempted % | Timing yield % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PT-03 pickup | | | | | | | | | | | | |
| PT-03 destination | | | | | | | | | | | | |
| PT-04 confirmation | | | | | | | | | | | | |

Use the protocol definitions for denominators and eligibility. Report N/A for absent data; never populate blank trials with invented or simulated measurements. Record mean/min/max precision and uncertainty, endpoint deviations, replacement counts, and evidence-review status in the final report.
