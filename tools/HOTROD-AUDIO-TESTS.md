# Golden Hot Rod audio

Runtime profile: `hotrod`, version `hotrod-v1`. Source: `vehicle-audio-preview/golden-hot-rod-reference`.

The two supplied 3-second loops run continuously, with equal-power blending and smoothed gain/pitch. Driving pitch stays within 0.90–1.16. A new full-throttle press triggers acceleration with a 900 ms cooldown. Meaningful braking or a moving throttle lift after 200 ms triggers brake with a 650 ms cooldown. Both transients share one voice slot with 30 ms replacement fades and conservative levels. Empty fuel fades powered audio. Garage loads only the demo; gameplay loads only the other four sounds.

All sounds route through the existing master gain and limiter. There is no separate in-game mute/volume setting in this checkout. Existing shared master adjustments affect this profile.

## Verification

Run `node tools/serve.mjs`, then `node tools/hotrod-audio-check.cjs` with Playwright installed (or set `PLAYWRIGHT_PATH` to its installed module directory). The test uses headless Edge, a landscape touch viewport, trusted taps/keys, and virtual audio output. It tests real scene transitions plus controlled telemetry for repeatable speed/braking cases. Backgrounding exercises the visibility handler with a simulated hidden document.

32 checks passed; results are in `hotrod-audio-results.json`. Coverage includes unlock, preview isolation, throttle cooldown, braking, pitch/blending, persistent loops, master mute/volume, zero fuel, pause/resume, background handling, three restarts, Game Over, Home, switching through all five vehicles, and forced OGG failure with WAV fallback. No browser errors occurred. Measured output remained below clipping. These are automated checks, not physical-phone listening or Safari verification.

`node tools/hotrod-audio-audit.mjs` checks source/runtime/ZIP SHA-256 equality for all ten codecs and the manifest, exact packaged assets, and preservation of Roadster's saved runtime hashes. `node tools/trail-audio-audit.mjs` checks Trail Scout preservation. Roadster's separate source-comparison audit currently fails because its preview source differs from its saved installed set; this integration does not replace that set.

The rebuilt ZIP is 12,159,550 bytes, above the README's documented 8 MB upload limit. Both supplied codecs and the preview demo remain included to meet fallback/preview requirements. Size reduction requires a separate packaging or asset decision. Nothing was committed, pushed, or deployed.
