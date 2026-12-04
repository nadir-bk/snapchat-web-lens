# Halloween Sprint — private personal best and optional leaderboard

Implemented directly in `C:\GitHub\snapchat-web-lens`, with the production archive built verbatim from that source. This supersedes the earlier session-only crown and unconditional leaderboard submissions.

## Private state

- `personalBestScoreV1`: total-score personal best, separate from best distance and all legacy score keys. No startup clearing or legacy-key deletion. Live crown updates immediately; snapshots merge with restored scores by maximum. Coalesced writes use a 600 ms interval and a serialized storage queue. Fresh reads merge monotonic values before writing, and a failed read never authorizes replacing an unknown larger record.
- `leaderboardSharingV1`: unset/enabled/disabled. Defaults to unset. An explicit choice takes precedence over delayed storage reads. Only the player's Leaderboard menu selection can display consent; nothing interrupts gameplay automatically.
- `lastSubmittedBestV1`: private successfully acknowledged submitted score, never advanced on failure.
- `pendingLeaderboardBestV1`: private completed record awaiting acknowledgement. Persisting this additional marker distinguishes a failed completed run from a personal best saved during an unfinished run, so API initialization does not silently share an unfinished record. It also recovers a personal total after a partial save failure.

All four keys use Snapchat storage when supported, otherwise memory only. No browser storage is used for this feature. Retry, Garage, scene/vehicle changes and tutorial completion preserve the personal best. Tutorial fuel auto-restart carries the logical score-run token so its legitimate new record is not lost; normal Retry gets a fresh token.

## Sharing and UI

The first Leaderboard selection presents the exact requested title, message, SHARE SCORES and KEEP PRIVATE buttons, plus a change-later note and a native-consent disclaimer. The subsequent menu has a sharing ON/OFF control, a native-view button, the private personal best and a clear note that switching off does not delete scores already received by Snapchat. Enabling from OFF asks again; disabling takes effect immediately for future requests. An already-sent request cannot be retracted.

New records are not submitted during a run. At genuine Game Over an eligible record is queued only with enabled consent. Game Over/Retry/Home/audio do not await the network. A shared in-flight lock and acknowledged-score marker deduplicate retries/rendering. Failed values stay pending; only API initialization, a later Game Over or explicit native viewing triggers a retry. An enabled player selecting native viewing may explicitly share an existing private best before the panel opens. OFF/unset never submit. Native bestScore acknowledgements remain separate from the crown. No player names, account IDs, rankings or raw records are fetched or retained.

## Local verification

- 26 controller/storage/privacy checks: new player, durable and memory-only reopen, lower/equal/higher scores, coalesced writes, delayed bigger/smaller restores, failed reads, explicit preference winning a delayed restore, acknowledgement-only markers, durable pending retries, OFF during in-flight sharing, and partial-save recovery.
- Both primary source and independently extracted ZIP: 27 browser checks using the official desktop stub, including five viewport sizes, rotated consent/settings touches, private crown, Retry, all five vehicles, tutorial fuel restart/completion, failed submission/panel, rapid taps, changing privacy choice, capability-unavailable fallback, and simulated durable Snap storage across an actual page reload. These fixtures are test data, not real Snapchat players or durable native accounts.
- Both copies passed the existing offline suites: 32 audio checks; 14 rotated pause/results routes; 99 tutorial fuel-restart fixtures; nine transitions; five actual-physics tutorial runs; 26 failure/recovery checks; 10 extra input/audio/resize checks. No console errors, failed runtime requests or external dependencies.
- All 33 actual Matter routes in both copies exactly matched baseline. No scoring formula/values, vehicle physics/stats, fuel, controls, terrain, audio, visuals or Game Over conditions were retuned.

## Package and security

Added only `personal-records.js` to the explicit runtime allowlist. The archive has 56 files, including 12 text files. Every packaged and extracted file hash matches primary source. All capture-token checks are zero, including getUserMedia, getDisplayMedia, ImageCapture and mediaDevices. Capture-free Phaser remains unchanged; no unsafe Phaser or development files are deployed.

ZIP: **7,521,727 bytes (7.173278 MiB)**, below 7.5 MiB and 8 MiB. SHA-256: `b3082c5182949adeb093e0942dc9354157854e1b83a9ae7c8065d7321b65ea1b`.

## External setup still pending

This retains the requested `highscore` constant and bundled legacy 0.1.0 SDK. No total is sent with a `distance` ID. However, current official API 0.1.2 deprecates named board IDs and describes the Lens's own board. An arbitrary ID must not be assumed to isolate existing live distance records. We have not provisioned a new board in My Lenses, migrated/reset existing native scores, or tested on a physical Snapchat host. Confirm board isolation/enablement with Snapchat before enabling this feature live. The app's privacy choice does not replace native Snapchat consent.

References: https://developers.snap.com/web-lenses/api-reference#submitscoreparams and https://developers.snap.com/web-lenses/leaderboards .
