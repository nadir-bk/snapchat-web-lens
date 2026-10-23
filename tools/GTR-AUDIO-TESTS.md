# Shared GTR Racer and Pink Racer audio integration

Vehicle IDs `orange` and `pink` reference the same profile object, manifest URL, loading promise and decoded buffers. Version `gtr-two-speed-v2` reuses the existing `assets/audio/gtr-racer/gtr-v1/` runtime folder, so there is no second copy for Pink Racer or a second version directory. The runtime manifest contains only `gtr_idle_loop`, `gtr_low_loop`, `gtr_low_mid_loop`, `gtr_acceleration`, and `gtr_deceleration`, copied unchanged from `vehicle-audio-preview/gtr-racer-two-speed-preview/`. Neither the demo nor high-speed sound is installed, loaded or packaged.

The three 3-second loops repeat the entire decoded buffer (0 to exclusive sample 144000 at 48 kHz). Exactly one source per loop persists in the active car's session. Equal-power blending transitions idle to low, then low to low/mid, with smoothed gain changes (50 ms time constant, approximately 150 ms to settle). Driving pitch varies continuously from 0.94 to 1.10 with normalized speed, wheel speed and load, without gear cuts. The low/mid layer handles maximum speed. Switching cars stops the old sources and reuses cached buffers in the new session.

Pack-recommended gains are reduced for the game's shared mix. Idle is 0.165; low is 0.17 and low/mid is 0.196, plus up to 0.04 under throttle/load. Acceleration is 0.104 and deceleration 0.088, before the existing 0.65 master. Acceleration has a 900 ms cooldown and deceleration 650 ms. They share one active voice slot with 30 ms replacement fades. Throttle release requires meaningful speed and at least 200 ms of throttle; braking requires meaningful speed. Zero fuel fades powered sound.

The shared mixer retains Golden Hot Rod's previous two-loop behavior and defaults. Trail Scout and Roadster retain their existing processing and assets. No gameplay, physics, controls or visuals changed. The profile follows the existing shared master gain and limiter.

## Checks

Start `node tools/serve.mjs`, then run `node tools/gtr-audio-check.cjs` with Playwright available (`PLAYWRIGHT_PATH` can specify its installed module directory). The test uses headless Edge with a landscape touch viewport and virtual audio output. Trusted taps and keys exercise game transitions; controlled telemetry supplies repeatable braking and speed sweeps. Background handling is tested by simulating the hidden-document event.

All 36 checks passed; see `gtr-audio-results.json`. Coverage includes real gas input, cooldown protection, meaningful braking/lift, stationary brake suppression, a sweep through the configured maximum speed, persistent source identity, volume/mute, fuel depletion, pause/resume, background handling, three restarts, Game Over, Home, switching through every vehicle, OGG-to-WAV fallback, and request exclusion. GTR and Pink sessions use the same decoded data map and exactly three loop sources per active session. Across restarts and car switches, the shared manifest and five OGG files were each fetched only once. No browser errors occurred. Physical-phone/Safari listening was not performed.

`node tools/gtr-audio-audit.mjs` verifies all ten source/runtime/ZIP SHA-256 matches, loop flags, shared vehicle IDs, the exact packaged set and the absence of a duplicate Pink audio directory. Existing Hot Rod and Trail Scout audits also pass; other installed vehicle audio is preserved.

The rebuilt ZIP is 13,834,736 bytes, exceeding the project's documented 8 MB upload limit; the previous package already exceeded that limit. Existing vehicle assets and required WAV fallbacks are preserved. No commit, push or deployment was performed.
