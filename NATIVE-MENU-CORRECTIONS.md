# Halloween Sprint — native leaderboard and centered menus

Applied to the primary source at `C:\GitHub\snapchat-web-lens`.

## Changes

- Removed the custom consent screen, sharing toggle, preference reads/writes and all permission gating. Snapchat alone handles participation and privacy. Existing obsolete preference data is ignored, not migrated into another permission state.
- Leaderboard calls native `snapchat.leaderboards.show()` directly. Opening is locked against repeated taps and unlocked after success/rejection. Unsupported capability disables only that button; Play and Tutorial stay available.
- Genuine completed new personal bests submit the unchanged total integer score. Midrun improvements, unfinished runs, equal/lower records, repeated Game Over, overlays and resizing do not submit. Failed completed records retain their pending marker for later end/init retry. Acknowledged markers advance only after success.
- Private `personalBestScoreV1` persistence, delayed maximum merging, crown display, tutorial logical-run tracking and memory fallback remain independent from leaderboards. No raw Snapchat identities are requested or stored.
- Home has exactly PLAY, TUTORIAL and 🏆 LEADERBOARD, equal dimensions and spacing. The column is centered within the safe-area content below the centered title. Fake-landscape rotation and pointer mapping are unchanged.
- Garage scans local texture alpha once per source image, then centers the visible union of chassis and wheels. It translates the entire preview container only. Name/status have equal spacing above/below that union; arrows stay at its vertical center. Scale, relative wheel/body placement, selection, swipes and physics are unchanged.
- Updated script cache versions; the same local source files form the ZIP.

## Verification

- 13 record-controller checks: no custom permission state or access to its old key; one completed-best submission; no midrun/duplicate/lower/equal posting; private persistence; failed submission/retry; unsupported hosts; delayed/failed storage reads.
- Source and separately extracted package: 27 browser checks each, using the official local desktop stub. Tested five viewport sizes, three-button centering/equal dimensions, every Garage vehicle's visible bounds/label gaps, keyboard selection, rotated touch input, direct native-panel call, rapid taps, rejection/unavailable capability and private crown preservation.
- Both copies pass the existing audio/menu/tutorial/failure/intro/input/resize offline suites, with no failed runtime requests, external dependencies or console errors.
- All 33 actual Matter route fixtures match the existing baseline exactly, including all five vehicles, flat/hills/crest/cliff/landing/reverse and Tesla front/rear/balanced flight. No physics, scoring, vehicle, control, audio or terrain changes.

## Package

`halloween-sprint-web-lens.zip`: **7,521,192 bytes (7.172768 MiB)**, 56 root-relative runtime files, below 7.5 MiB and 8 MiB.

SHA-256: `f914a15282fe4015f1d906fb6b166c241c6825c2d281aedba413052e969f6ddf`.

All source/extracted/package file hashes match. Independent full-archive scan finds zero getUserMedia, getDisplayMedia, ImageCapture, mediaDevices, captureStream, MediaRecorder, createMediaStreamSource, HTMLVideoElement or requestVideoFrameCallback references. Security-safe local Phaser and its license remain unchanged. Production allowlist and automatic rejection scan remain active.

## Native-host limitation

Desktop stub responses are test data only, not a real Snapchat panel, durable native account, or proof of native consent behavior. Physical Snapchat verification and Lens leaderboard enablement remain external. This targeted change preserves the existing SDK and board constant; it does not provision, reset or migrate any native board. See `LEADERBOARD-RESEARCH.md` for the existing board-ID/API-version caveat before live deployment.
