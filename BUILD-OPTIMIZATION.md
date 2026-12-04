# Production PNG optimization — 2026-10-25

Historical optimization milestone. See [current interface verification](HALLOWEEN-REBRAND.md) for the latest package size, hash and acceptance checks.

Primary repository: C:\GitHub\snapchat-web-lens

## Result

- Original ZIP: **10,446,680 bytes (9.962730 MiB)**.
- Final ZIP: **7,516,281 bytes (7.168084 MiB)**.
- Exact savings: **2,930,399 bytes (28.05%)**.
- Below the 7.5 MiB safety target by **348,039 bytes**.
- Strictly below 8 × 1024 × 1024 bytes by **872,327 bytes**. Also below decimal 8,000,000 bytes.
- SHA-256: e83a358efa3436fc9c7b35ac8db23f50a85fad348e22eadcd4bc50c758a76205.

## Modified files

Only four runtime PNGs and halloween-sprint-web-lens.zip were replaced. This Markdown report is a new development document and is NOT packaged. No HTML, JavaScript, physics, vehicle definitions, controls, layout, manifests, font, audio or packaging-script changes were necessary. The GTR artwork and wheel texture are byte-identical to the previous build.

| PNG | Original dimensions | Optimized dimensions | Original file bytes | New file bytes | Original ZIP payload bytes | New ZIP payload bytes | ZIP savings |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| assets/trail-scout-body.png | 2168 × 725 | 768 × 257 | 1083865 | 151944 | 925181 | 151674 | 773507 |
| assets/golden-hotrod-body.png | 2168 × 725 | 768 × 257 | 988834 | 156703 | 921187 | 156171 | 765016 |
| assets/pink-racer-body.png | 2172 × 724 | 768 × 256 | 938074 | 142496 | 836775 | 141859 | 694916 |
| assets/roadster-body.png | 2172 × 724 | 768 × 256 | 933535 | 138386 | 834686 | 137726 | 696960 |

## Image processing and alignment protection

Used Sharp/libvips Lanczos3 high-quality alpha-aware downsampling to 768 pixels wide, keeping the complete frame with no cropping. Heights are the nearest whole pixel: 257 for the original 2168 × 725 frames (ideal fractional height 256.827), and 256 for the 3:1 2172 × 724 frames. This is aspect-preserving raster resizing with unavoidable whole-pixel rounding, not a change to the displayed dimensions. Normalized body placement, margins and wheel-well locations remain unchanged.

PNG encoding uses lossless full-color 8-bit RGBA, maximum PNG compression, adaptive scanline filtering, no interlacing and metadata removal. Fully invisible RGB samples were zeroed; every semi-transparent edge sample was retained. Decoding each output was verified byte-identical to its downsampled RGBA input. Palette quantization was not needed: retaining full color and alpha avoids reduced color/detail quality while already meeting the target. No JPEG/WebP conversion, dithering, lossy palette reduction, audio resampling, codec change, asset removal or aggressive code minification was used.

The game already uses setDisplaySize(spec.visualWidth, spec.visualHeight) for both gameplay and Garage body images, so texture dimensions do not control world size. Before/after browser snapshots for ALL FIVE vehicles confirmed identical vehicle settings, local artwork offsets/origins, displayed width/height, wheel positions/sizes, body/collider vertices, mass/inertia and camera settings. No display calculations were changed. Original and optimized Garage/gameplay screenshots were compared side-by-side at device-pixel-ratio 3 and visually inspected for transparency, fine detail, alignment and wheel placement. Maximum whole-frame mean RGB difference at CSS scale was 0.0830 / 255 in the Garage and 0.0082 / 255 in gameplay; this is a whole-frame comparison, not a claim of pixel-identical artwork after resizing.

High-resolution originals and test backups were kept outside the primary repository, in the task's external staging directory. No backup PNGs/ZIPs, extra folder wrapper or staging files were placed in the production archive.

## Build and independent verification

Rebuilt from scratch using the existing byte-identical tools/pack.mjs explicit allowlist and DEFLATE level 9. The archive contains the exact same 55 paths as before, directly at its root with assets/ subdirectories. The other 51 packaged files are byte-identical, including every WAV and OGG file, manifests, tutorial files, Phaser and all runtime scripts. Every ZIP entry's CRC, decoded size, hash and audio manifest path was checked, and then the resulting ZIP was independently extracted and served over local HTTP with browser caching disabled and external HTTP(S) requests blocked.

Verification passed:

- All five Garage selections, artwork and gameplay rendering; byte/geometry comparisons against the current baseline.
- 32 runtime audio checks across every car: active loops, acceleration/braking telemetry, pause/resume, silent Garage and clean vehicle switching/Game Over cleanup.
- All 19 active WAV fallback files decoded successfully; OGG gameplay playback also passed. Neither format was removed or modified.
- 14 native rotated-touch pause/results routes: restart, Home, Garage, tutorial and Retry.
- All five actual-Matter guided tutorial runs, including pickups, natural jumps/rotations and Tesla front/rear/both-thruster lessons.
- 99 guarded tutorial empty-fuel restarts, all nine continuous instruction transitions, progress preservation and exactly-once completion refill.
- 26 Tesla/GTR failure checks: flip/roof recovery, zero-fuel stopping/countdown, refueling, off-course priority and single Game Over.
- Ten double-flip fixtures across all five cars, immediate rewards, unchanged score/rotation directions.
- Five mobile/desktop viewport sizes, rotation/resizing, unchanged camera scale and native rotated GAS touch mapping.
- All 26 intro lifecycle/input/accessibility cases: one-shot timing, animated/reduced-motion phone, safe areas, held touch/mouse/key release protection, no resize/orientation blocking.
- 189 successful local runtime responses during the offline gameplay suite, no missing files, failed requests, console errors, external dependencies or development-preview requests. The separate intro and artwork suites also reported no console errors.

Physical iOS/Android Snapchat host testing is not claimed. The assets remain standard PNG (the same format as before), and all codecs/audio bytes and host integration code are unchanged; no unverified WebP/audio-codec substitution was introduced.

## Compressed-size summary

These are actual per-entry DEFLATE payload sizes, not source-file sizes. ZIP headers/central directory are listed separately.

| Group | Compressed bytes |
| --- | ---: |
| All PNG artwork | 857583 |
| WAV audio fallback | 6049056 |
| OGG gameplay audio | 214475 |
| Phaser | 316185 |
| Game scripts/HTML | 64592 |
| Manifests and license | 4586 |
| ZIP structural overhead | 9804 |
| **Final ZIP total** | **7516281** |

## Every packaged asset's compressed size

| Packaged path | File bytes | Previous compressed bytes | Final compressed bytes | Saved bytes |
| --- | ---: | ---: | ---: | ---: |
| assets/audio/golden-hot-rod/hotrod-v1/audio/low_mid_loop.wav | 432044 | 418357 | 418357 | 0 |
| assets/audio/trail-scout/reference-v2/audio/torque_drive_loop.wav | 432044 | 416962 | 416962 | 0 |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_low_mid_loop.wav | 432044 | 415616 | 415616 | 0 |
| assets/audio/trail-scout/reference-v2/audio/loaded_climb_loop.wav | 432044 | 414572 | 414572 | 0 |
| assets/audio/trail-scout/reference-v2/audio/idle_loop.wav | 432044 | 413491 | 413491 | 0 |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_low_loop.wav | 432044 | 411925 | 411925 | 0 |
| assets/audio/electric-roadster/electric-v1/audio/low_mid_motor_loop.wav | 432044 | 410048 | 410048 | 0 |
| assets/audio/electric-roadster/electric-v1/audio/blue_thruster_loop.wav | 432044 | 408763 | 408763 | 0 |
| assets/audio/golden-hot-rod/hotrod-v1/audio/idle_loop.wav | 432044 | 408029 | 408029 | 0 |
| assets/audio/electric-roadster/electric-v1/audio/idle_ready_loop.wav | 432044 | 401446 | 401446 | 0 |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_idle_loop.wav | 432044 | 401261 | 401261 | 0 |
| phaser.min.js | 1196122 | 316185 | 316185 | 0 |
| assets/audio/golden-hot-rod/hotrod-v1/audio/acceleration.wav | 259244 | 249276 | 249276 | 0 |
| assets/audio/electric-roadster/electric-v1/audio/electric_acceleration.wav | 259244 | 247726 | 247726 | 0 |
| assets/audio/trail-scout/reference-v2/audio/throttle_acceleration.wav | 244844 | 234188 | 234188 | 0 |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_acceleration.wav | 237644 | 227583 | 227583 | 0 |
| assets/summit-gt-body.png | 172712 | 172013 | 172013 | 0 |
| assets/golden-hotrod-body.png | 156703 | 921187 | 156171 | 765016 |
| assets/trail-scout-body.png | 151944 | 925181 | 151674 | 773507 |
| assets/audio/golden-hot-rod/hotrod-v1/audio/brake.wav | 158444 | 150452 | 150452 | 0 |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_deceleration.wav | 158444 | 147658 | 147658 | 0 |
| assets/audio/electric-roadster/electric-v1/audio/regenerative_braking.wav | 151244 | 143174 | 143174 | 0 |
| assets/pink-racer-body.png | 142496 | 836775 | 141859 | 694916 |
| assets/roadster-body.png | 138386 | 834686 | 137726 | 696960 |
| assets/audio/trail-scout/reference-v2/audio/throttle_release.wav | 136844 | 128529 | 128529 | 0 |
| assets/summit-gt-wheel.png | 98181 | 98140 | 98140 | 0 |
| index.html | 174152 | 46188 | 46188 | 0 |
| assets/audio/electric-roadster/electric-v1/audio/blue_thruster_loop.ogg | 18862 | 17517 | 17517 | 0 |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_low_mid_loop.ogg | 17905 | 16399 | 16399 | 0 |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_idle_loop.ogg | 17291 | 16160 | 16160 | 0 |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_low_loop.ogg | 16713 | 15459 | 15459 | 0 |
| assets/audio/trail-scout/reference-v2/audio/idle_loop.ogg | 15228 | 14094 | 14094 | 0 |
| assets/audio/trail-scout/reference-v2/audio/torque_drive_loop.ogg | 14613 | 13296 | 13296 | 0 |
| assets/audio/trail-scout/reference-v2/audio/loaded_climb_loop.ogg | 14770 | 13121 | 13121 | 0 |
| assets/audio/golden-hot-rod/hotrod-v1/audio/low_mid_loop.ogg | 13790 | 12092 | 12092 | 0 |
| assets/audio/electric-roadster/electric-v1/audio/low_mid_motor_loop.ogg | 15332 | 12066 | 12066 | 0 |
| assets/audio/golden-hot-rod/hotrod-v1/audio/idle_loop.ogg | 12655 | 11223 | 11223 | 0 |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_acceleration.ogg | 11142 | 10515 | 10515 | 0 |
| assets/audio/electric-roadster/electric-v1/audio/electric_acceleration.ogg | 11614 | 10270 | 10270 | 0 |
| assets/audio/trail-scout/reference-v2/audio/throttle_acceleration.ogg | 9873 | 9144 | 9144 | 0 |
| assets/audio/golden-hot-rod/hotrod-v1/audio/acceleration.ogg | 9464 | 8587 | 8587 | 0 |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_deceleration.ogg | 8724 | 8174 | 8174 | 0 |
| vehicle-audio.js | 26470 | 7138 | 7138 | 0 |
| assets/audio/electric-roadster/electric-v1/audio/regenerative_braking.ogg | 7860 | 7007 | 7007 | 0 |
| assets/audio/electric-roadster/electric-v1/audio/idle_ready_loop.ogg | 10094 | 6733 | 6733 | 0 |
| assets/audio/trail-scout/reference-v2/audio/throttle_release.ogg | 6994 | 6408 | 6408 | 0 |
| assets/audio/golden-hot-rod/hotrod-v1/audio/brake.ogg | 6867 | 6210 | 6210 | 0 |
| live-guide.js | 12560 | 4233 | 4233 | 0 |
| snap-api.js | 13683 | 4141 | 4141 | 0 |
| onboarding.js | 7925 | 2892 | 2892 | 0 |
| assets/audio/gtr-racer/gtr-v1/manifest.json | 5269 | 1263 | 1263 | 0 |
| assets/audio/trail-scout/reference-v2/manifest.json | 3394 | 960 | 960 | 0 |
| assets/audio/golden-hot-rod/hotrod-v1/manifest.json | 2963 | 915 | 915 | 0 |
| assets/audio/electric-roadster/electric-v1/manifest.json | 3198 | 795 | 795 | 0 |
| LICENSE | 1096 | 653 | 653 | 0 |
