# Halloween Sprint — interface rebrand verification

## Current completion pass — October 25, 2026

The existing rebrand was inspected directly in the primary project. This pass added branded startup/dependency error recovery with TRY AGAIN, preview hover/pressed/focus styling, and cache version `halloween-ui-v2`. Gameplay, score/storage behavior, physics, tutorial progression/copy, audio and vehicle artwork were left as found.

`tools/halloween-ui-check.mjs` serves source and a separately extracted ZIP, compares all 55 entries byte-for-byte against source and checks the decimal 8 MB ceiling. Both builds are exercised in actual Phaser with emulated phone touch: intro/Welcome, all five Garage vehicles/HUDs and Tutorial starts, Tesla notice, all nine tutorial instruction/highlight presentations, pause/resume, rotated GAS touches, Retry/Give Up, rewards, Game Over and four result-screen resizes. Tutorial steps/rewards use presentation fixtures; this does not claim full natural-driving lesson completion. A missing-dependency fixture verifies the branded error and successful retry. Selected captures were inspected visually. No runtime exceptions occurred before the deliberately injected startup failure.

Current package: **7,522,071 bytes (7.174 MiB)**; 55 source-identical files. SHA-256: `52d5608eeca7d3836abf2300b7c0538232471b741c1eab460d6be00eb21869e7`. The obsolete archive was already absent at inspection; the new archive was rebuilt and independently verified. No production-only source substitutions occur.

Run `node tools/pack.mjs`, then `node tools/halloween-ui-check.mjs <verification-output-directory>` with an isolated Chromium listening on debugging port 9237. Current JSON, screenshots and extracted files are retained in this chat's `halloween-qa` visualization directory, outside production. These are desktop-browser/emulated-phone checks; physical Snapchat host testing was not performed.

The old `highscore-unit.mjs` fails (`release is not a function`) because it expects an earlier persistent cloud-score contract. Current source already uses session-score behavior. That old test is not claimed as passing, and score behavior was not changed to satisfy it.

## Prior milestone report (historical)

The following sizes, hashes and check counts describe the earlier rebrand milestone; the current completion pass above supersedes them.

Primary source: `C:\GitHub\snapchat-web-lens`.

## Changes

- Renamed visible game titles, physical orientation intro, accessibility labels, metadata, Welcome/HUD, phone preview, documentation and build/audit package references to Halloween Sprint.
- Preserved the upright, once-per-load TURN PHONE LEFT animation and its reduced-motion, held-input and audio-unlock protections.
- Added a small shared, presentation-only procedural interface decorator: crescent moon, bat and pumpkin silhouettes, fine cobweb corners, purple/navy panels, burnt-orange buttons and muted-green accents. Hover/pressed states change colors without flashing or adding animations. Decorations never participate in input or physics.
- Applied consistent colors to the Garage/carousel, resource HUD, crown/highscore, controls, tutorial highlights and panels, Tesla notice, Good Luck popup, Give Up, rewards, pause side menu and in-scene Game Over. Vehicle artwork and its individual colors remain unchanged.
- Updated interface script cache tags to `halloween-ui-v1`.
- Renamed production output to `halloween-sprint-web-lens.zip`. Packaging still uses the same explicit 55-file allowlist, verbatim source bytes, forward-slash root paths and maximum DEFLATE compression.

## Protected behavior

Static comparisons confirm all non-title GAME configuration, viewport/sharp-rendering code, vehicle definitions and save keys remain unchanged. Driving, suspension, terrain, takeoff, contacts, thrusters, recovery/failure rules, camera, scoring, input handling and update code compare byte-for-byte after normalizing line endings. All artwork, audio assets, Phaser, Snapchat integration and vehicle-audio.js are unchanged. Existing dirty/untracked work was retained; no Git reset/clean/checkout was used.

The original `summitSprint` save keys and `SummitIntro`, onboarding/guide and debug APIs are intentionally retained. Existing scores and vehicle selection are not migrated, cleared or renamed.

## Verification

Both the installed primary source and an independently extracted archive were served separately over local HTTP in an isolated browser with external network dependencies blocked.

- 32 gameplay-audio checks; 14 rotated pause/results touch routes.
- 99 tutorial fuel-restart/progress fixtures, all nine immediate instruction transitions and five actual-physics tutorial runs.
- 26 Tesla/GTR failure-priority/recovery/refuel fixtures; 10 additional intro, WAV fallback, flip, resize and touch checks.
- 26 intro lifecycle/input/accessibility checks, including reduced motion and no orientation replay.
- 33 actual Matter routes across all five vehicles: flat acceleration, hills, crest takeoff, cliffs/landings, hard landing, reverse and three Tesla-flight inputs. Every sampled body pose/velocity and terrain point exactly matches the pre-rebrand baseline.
- 21 Welcome/Garage/opening/ramp/flight screenshots and state captures are pixel-identical between primary and extracted builds.
- 30 additional HUD/Tesla-guide/pause/rewards/Give Up/Game Over/tutorial/completion captures across 320×568, 390×844, 430×932, 844×390 and 1280×720 viewports, including title clearance, interactive result buttons and frozen vehicle assertions.
- 15 existing Halloween scenery determinism, coverage, performance and lifecycle checks passed.
- Each offline acceptance run observed 189 successful runtime responses, zero console errors, zero failed requests and no external or development-preview requests.
- All 55 extracted file SHA-256 hashes match the installed primary source exactly.

These are desktop-browser and emulated phone tests, not a claim of physical iOS/Android Snapchat host testing. Host-specific storage and leaderboard APIs retain their unchanged integration.

## Package

Previous archive: 7,520,358 bytes. New archive: **7,521,672 bytes (7.173225 MiB)**, an increase of only 1,314 bytes. This is below both the 7.5 MiB safety target and 8 MiB hard limit. No new raster assets, fonts, audio files or runtime dependencies were added.

SHA-256: `d9c48eeca14484e071a90f9b7b03255a026a5055c569d7a68627cfda22827738`.

The old-named archive is removed from the primary project only after installing and hash-verifying the new archive. A recoverable copy is retained outside the primary project in the task's external verification directory. Reports, baselines, test output, preview files and this document are excluded from production.
