# Production cleanup report — 2026-10-23

Primary project: C:\GitHub\snapchat-web-lens

## Result and sizes

All sizes are logical file bytes (decimal MB), not allocated disk blocks. Git is included in project totals; no cleanup command deleted or wrote Git metadata/history. The ZIP is included once in each project total. New report/helper files are included in the cleaned total.

| Measure | Bytes | MB |
| --- | ---: | ---: |
| Original project, including Git | 180287126 | 180.287 |
| Cleaned project, including Git | 138966752 | 138.967 |
| Original project, excluding Git | 94663558 | 94.664 |
| Cleaned project, excluding Git | 53343436 | 53.343 |
| Preserved Git metadata/history | 85623316 | 85.623 |
| Previous ZIP, replaced by a fresh build | 13840609 | 13.841 |
| Final ZIP, 55 entries | 10446680 | 10.447 |
| Deleted generated files, 51 files | 37991246 | 37.991 |
| Net primary-project size reduction | 41320374 | 41.320 |
| Cleanup-attributable storage recovered (excluding external Git delta) | 41320122 | 41.320 |

The recovered figure is the net reduction in this project, after replacement ZIP, helper and report overhead, excluding an unrelated 252-byte Git metadata delta. It is not a claim about filesystem allocation or unrelated temporary browser/test storage. Git may retain historical copies of tracked deletions, intentionally. No runtime audio was deleted from the source project.

## Baseline and safety

Before cleanup, inventoried and SHA-256 hashed all 761 files, including hidden files, Git and untracked files. Inspected the complete file tree, Git status, packaging/server scripts, runtime JS/HTML, audio loader/profiles, four active manifests, preview manifests, generators, soundboards, references and generator outputs. No package-manager manifest or external font dependency was present. The only discovered dependency cache was vehicle-audio-preview/.build-deps (SoundFile 0.14.0 and its bundled DLL/metadata/bytecode).

Working baseline: all-five-car runtime audio (32 checks), rotated touch-menu navigation (14 routes), and guided actual-Matter tutorial runs for all five cars. Tutorial testing also covered 99 guarded empty-fuel restarts and all nine continuous transitions. Kept a runtime baseline for byte comparisons before edits.

Every source file was checked against its baseline hash again immediately before cleanup. Deleted only the explicit per-file plan below; there was no recursive project deletion and no git reset, git clean, or git checkout. Existing modified and untracked feature files were preserved, including the current intro, fake-landscape presentation and Markdown tests. Final checks verified every preserved baseline file except the four intentional replacements listed next. All 425 Git files other than FETCH_HEAD match their original hashes, including history objects, index and refs. During the audit, FETCH_HEAD independently changed from 252 bytes to empty, consistent with background Git activity; no cleanup command fetched or wrote it. It was left untouched, not restored or counted as cleanup recovery.

Intentional replacements: tools/pack.mjs (production allowlist), vehicle-audio.js (resolve audition role only when preview mode is requested), index.html (audio script cache tag only), halloween-sprint-web-lens.zip (new archive built from an empty in-memory ZIP structure, deployed with atomic replacement). The audio change leaves gameplay loops, transients, mixing, pitch, load/speed response, fallback, mute and lifecycle logic unchanged, while making preview-only manifest entries unnecessary for production. No gameplay, physics, terrain, controls, graphics, presentation, score or saved-data code was changed.

## Production contents

The new archive contains index.html, onboarding.js, live-guide.js, phaser.min.js, snap-api.js, vehicle-audio.js, six active artwork PNGs, four runtime audio manifests, and 38 audio files (19 sounds × WAV/OGG). LICENSE is included to retain the software distribution notice; dependency license headers remain intact.

The source manifests and complete exports remain untouched. Only the ZIP's Trail Scout and Golden Hot Rod manifests omit the audition-only driving-demo entries, and the ZIP excludes their four WAV/OGG demo files. The game never requests those demo clips. Both codecs for every actual gameplay sound are preserved. No manifest in the ZIP points to an omitted path.

No .git, tools, Markdown, screenshots, preview.html, soundboards, preview audio-data.js, source generators, caches or previous archives enter the package. There are no duplicate or nested ZIP entries. paths use forward slashes and match the live loader. Packaging validates missing script/art references and rejects development paths. ZIP SHA-256: 543b41ad427b2aad71f7542c978c865191755848b54604125534f3e4478e1999.

## Verification after cleanup

Source and independently extracted archive were each served locally with cache disabled and external HTTP(S) requests blocked. Tests used an isolated browser profile, not the player's save data. Source: 189 successful local responses; extracted ZIP: 189 successful local responses. Neither run requested a deleted file or a development-preview path; no external dependencies, HTTP errors or browser console errors were observed.

Both copies passed: all five vehicles' runtime audio/loop loading, drive/brake telemetry, pause/resume, Game Over cleanup, Garage switching and silence; 14 native rotated-touch pause/results navigation routes; all five actual-physics tutorial runs with fuel pickup, natural jump/rotation and Tesla front/rear/both flight lessons; 99 guarded tutorial fuel restarts; continuous tutorial completion and exactly-once final refill; Tesla/GTR fuel/flip/refuel/off-course failure-priority cases (26 fixtures); intro timing and old blocker removal; real decoding of all 19 WAV fallbacks; ten all-vehicle double-flip fixtures; five viewport sizes/orientation changes; and rotated GAS touch alignment. A gameplay screenshot was visually inspected. Independently verified all 55 ZIP paths, CRCs, file hashes and manifest references.

Runtime HTML matches its baseline after normalizing the single audio cache tag. Onboarding, tutorial guide, Snap bridge, Phaser, artwork, source audio/manifests and every other preserved original file match their baseline bytes. Physical Snapchat/device listening and live Snapchat cloud storage/leaderboards require the real host and were not claimed as tested locally. No platform upload-size compliance is implied beyond the measured ZIP size.

## Preserved material and manual review

- .git and complete history: required for recovery/history; excluded from deployment.
- All active artwork, gameplay audio in assets/audio, and both codecs: runtime and browser fallback.
- Complete vehicle-audio-preview source packages, manifests, exports, Python synthesis/verification scripts, browser checks, soundboards and assets.js: preserve future regeneration and audition ability; none deployed.
- Reference audio/video stills and older audio variants: not proven disposable. They may be needed for regeneration, comparison or future tuning; retained for manual review (individual classification below).
- tools scripts, historical Markdown test reports, art prompts and documentation: development knowledge, not junk; retained and excluded from deployment.
- tools/trail-audio-source-baseline.json: input fixture referenced by an audit script, not generated disposable output; retained.
- preview.html: local phone-preview tool, not a game dependency; retained in source only.

Uncertain/potentially valuable files not removed: 126. Each is marked category 4 in the complete non-Git inventory below. Older preview audio differs from active profiles or may be source/reference material; no deletion was inferred from a similar filename or codec.

## Regenerating development outputs

From the project root, run node tools/preview-data.mjs before opening an old soundboard or running an audit expecting audio-data.js. This helper reads preserved manifests/WAV/OGG and recreates all six embedded files without resynthesizing audio; its --check mode was verified against the original files before deletion, with byte-identical results for all six. They were removed only after this verification. Soundboards intentionally require this authoring step following cleanup; the game does not.

For synthesis, install the Python dependencies stated by the preserved generators (NumPy and SoundFile; removed local SoundFile version 0.14.0) in an authoring environment. No encoder install is needed to play the game or rebuild the ZIP. Existing Python scripts still fall through to normal installed modules when .build-deps is absent. Verification JSON and screenshots can be regenerated by their retained verify/browser/test scripts. Historical packaging/source audit scripts may assert the former preview-inclusive package; they are preserved as development history, not presented as production acceptance checks.

Build: node tools/pack.mjs. Local source server: node tools/serve.mjs (port 4178). The old ZIP is replaced by a completely rebuilt archive, not amended in place.

## Every removed file

Empty directories removed afterward: vehicle-audio-preview/.build-deps and its now-empty descendant directories only. No source preview directory was deleted. The table logs every removed file, its original size and reason. Tracked removals remain recoverable from Git history; embedded data/screenshots/check outputs are regenerable, and the dependency cache is reinstallable.

| Removed path | Bytes | Why safe |
| --- | ---: | --- |
| game-boot.png | 38775 | Generated screenshot; producer test scripts preserved; not used by runtime or soundboard playback. |
| game-test.png | 38427 | Generated screenshot; producer test scripts preserved; not used by runtime or soundboard playback. |
| gameover-test.png | 22883 | Generated screenshot; producer test scripts preserved; not used by runtime or soundboard playback. |
| tools/gtr-audio-audit.json | 1449 | Generated historical audit/test output; producer scripts preserved. Not the source-baseline fixture. |
| tools/gtr-audio-results.json | 7845 | Generated historical audit/test output; producer scripts preserved. Not the source-baseline fixture. |
| tools/hotrod-audio-audit.json | 1403 | Generated historical audit/test output; producer scripts preserved. Not the source-baseline fixture. |
| tools/hotrod-audio-results.json | 4319 | Generated historical audit/test output; producer scripts preserved. Not the source-baseline fixture. |
| tools/roadster-audio-audit.json | 1486 | Generated historical audit/test output; producer scripts preserved. Not the source-baseline fixture. |
| tools/roadster-audio-results.json | 10197 | Generated historical audit/test output; producer scripts preserved. Not the source-baseline fixture. |
| tools/trail-audio-audit.json | 2719 | Generated historical audit/test output; producer scripts preserved. Not the source-baseline fixture. |
| tools/trail-audio-results.json | 6187 | Generated historical audit/test output; producer scripts preserved. Not the source-baseline fixture. |
| vehicle-audio-preview/.build-deps/licensing/license_notes.md | 2631 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/INSTALLER | 4 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/LICENSE | 1512 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/METADATA | 18186 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/RECORD | 1216 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/REQUESTED | 0 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/top_level.txt | 47 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/WHEEL | 122 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/soundfile.py | 67278 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/_soundfile.py | 5914 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/_soundfile_data/COPYING | 26518 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/_soundfile_data/libsndfile_x64.dll | 2364416 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/_soundfile_data/__init__.py | 125 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/_soundfile_data/__pycache__/__init__.cpython-312.pyc | 193 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/__pycache__/soundfile.cpython-312.pyc | 79181 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/.build-deps/__pycache__/_soundfile.cpython-312.pyc | 3655 | SoundFile 0.14.0 local install and bytecode; authoring-only dependency, reinstallable using pip; no runtime references. |
| vehicle-audio-preview/audio-data.js | 10817005 | Every embedded WAV/OGG byte verified identical to preserved manifest exports; regenerate with tools/preview-data.mjs without synthesis. |
| vehicle-audio-preview/browser-verification.json | 14119 | Generated audio verification output; generator/browser check scripts and original audio exports preserved. |
| vehicle-audio-preview/golden-hot-rod-reference/audio-data.js | 4127863 | Every embedded WAV/OGG byte verified identical to preserved manifest exports; regenerate with tools/preview-data.mjs without synthesis. |
| vehicle-audio-preview/golden-hot-rod-reference/browser-verification.json | 2309 | Generated audio verification output; generator/browser check scripts and original audio exports preserved. |
| vehicle-audio-preview/golden-hot-rod-reference/soundboard-preview.png | 92031 | Generated screenshot; producer test scripts preserved; not used by runtime or soundboard playback. |
| vehicle-audio-preview/golden-hot-rod-reference/verification.json | 1840 | Generated audio verification output; generator/browser check scripts and original audio exports preserved. |
| vehicle-audio-preview/gtr-racer-gt-preview/audio-data.js | 4746595 | Every embedded WAV/OGG byte verified identical to preserved manifest exports; regenerate with tools/preview-data.mjs without synthesis. |
| vehicle-audio-preview/gtr-racer-gt-preview/browser-verification.json | 2863 | Generated audio verification output; generator/browser check scripts and original audio exports preserved. |
| vehicle-audio-preview/gtr-racer-gt-preview/soundboard-preview.png | 100728 | Generated screenshot; producer test scripts preserved; not used by runtime or soundboard playback. |
| vehicle-audio-preview/gtr-racer-gt-preview/verification.json | 2460 | Generated audio verification output; generator/browser check scripts and original audio exports preserved. |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio-data.js | 4734781 | Every embedded WAV/OGG byte verified identical to preserved manifest exports; regenerate with tools/preview-data.mjs without synthesis. |
| vehicle-audio-preview/gtr-racer-two-speed-preview/browser-verification.json | 2839 | Generated audio verification output; generator/browser check scripts and original audio exports preserved. |
| vehicle-audio-preview/gtr-racer-two-speed-preview/soundboard-preview.png | 99724 | Generated screenshot; producer test scripts preserved; not used by runtime or soundboard playback. |
| vehicle-audio-preview/gtr-racer-two-speed-preview/verification.json | 2449 | Generated audio verification output; generator/browser check scripts and original audio exports preserved. |
| vehicle-audio-preview/soundboard-preview.png | 345462 | Generated screenshot; producer test scripts preserved; not used by runtime or soundboard playback. |
| vehicle-audio-preview/tesla-electric-preview/audio-data.js | 5272813 | Every embedded WAV/OGG byte verified identical to preserved manifest exports; regenerate with tools/preview-data.mjs without synthesis. |
| vehicle-audio-preview/tesla-electric-preview/browser-verification.json | 3413 | Generated audio verification output; generator/browser check scripts and original audio exports preserved. |
| vehicle-audio-preview/tesla-electric-preview/soundboard-preview.png | 104732 | Generated screenshot; producer test scripts preserved; not used by runtime or soundboard playback. |
| vehicle-audio-preview/tesla-electric-preview/verification.json | 3858 | Generated audio verification output; generator/browser check scripts and original audio exports preserved. |
| vehicle-audio-preview/trail-scout-reference/audio-data.js | 4689115 | Every embedded WAV/OGG byte verified identical to preserved manifest exports; regenerate with tools/preview-data.mjs without synthesis. |
| vehicle-audio-preview/trail-scout-reference/browser-verification.json | 2860 | Generated audio verification output; generator/browser check scripts and original audio exports preserved. |
| vehicle-audio-preview/trail-scout-reference/soundboard-preview.png | 98486 | Generated screenshot; producer test scripts preserved; not used by runtime or soundboard playback. |
| vehicle-audio-preview/trail-scout-reference/verification.json | 2445 | Generated audio verification output; generator/browser check scripts and original audio exports preserved. |
| vehicle-audio-preview/verification.json | 13768 | Generated audio verification output; generator/browser check scripts and original audio exports preserved. |

## Complete non-Git baseline classification

1 = required runtime/distribution; 2 = required or valuable development/source; 3 = regenerable build/cache/test output; 4 = uncertain or potentially valuable (preserved). The 426 .git files are preserved as one history/metadata group, not deployment files. New files: tools/preview-data.mjs (category 2) and this report (category 2). No uncertain file was deleted.

| Original path | Bytes | Classification |
| --- | ---: | --- |
| assets/audio/electric-roadster/electric-v1/audio/blue_thruster_loop.ogg | 18862 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/electric-roadster/electric-v1/audio/blue_thruster_loop.wav | 432044 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/electric-roadster/electric-v1/audio/electric_acceleration.ogg | 11614 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/electric-roadster/electric-v1/audio/electric_acceleration.wav | 259244 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/electric-roadster/electric-v1/audio/idle_ready_loop.ogg | 10094 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/electric-roadster/electric-v1/audio/idle_ready_loop.wav | 432044 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/electric-roadster/electric-v1/audio/low_mid_motor_loop.ogg | 15332 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/electric-roadster/electric-v1/audio/low_mid_motor_loop.wav | 432044 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/electric-roadster/electric-v1/audio/regenerative_braking.ogg | 7860 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/electric-roadster/electric-v1/audio/regenerative_braking.wav | 151244 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/electric-roadster/electric-v1/manifest.json | 3198 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/golden-hot-rod/hotrod-v1/audio/acceleration.ogg | 9464 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/golden-hot-rod/hotrod-v1/audio/acceleration.wav | 259244 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/golden-hot-rod/hotrod-v1/audio/brake.ogg | 6867 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/golden-hot-rod/hotrod-v1/audio/brake.wav | 158444 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/golden-hot-rod/hotrod-v1/audio/driving_demo.ogg | 43113 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| assets/audio/golden-hot-rod/hotrod-v1/audio/driving_demo.wav | 1728044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| assets/audio/golden-hot-rod/hotrod-v1/audio/idle_loop.ogg | 12655 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/golden-hot-rod/hotrod-v1/audio/idle_loop.wav | 432044 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/golden-hot-rod/hotrod-v1/audio/low_mid_loop.ogg | 13790 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/golden-hot-rod/hotrod-v1/audio/low_mid_loop.wav | 432044 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/golden-hot-rod/hotrod-v1/manifest.json | 3624 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_acceleration.ogg | 11142 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_acceleration.wav | 237644 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_deceleration.ogg | 8724 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_deceleration.wav | 158444 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_idle_loop.ogg | 17291 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_idle_loop.wav | 432044 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_low_loop.ogg | 16713 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_low_loop.wav | 432044 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_low_mid_loop.ogg | 17905 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_low_mid_loop.wav | 432044 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/gtr-racer/gtr-v1/manifest.json | 5425 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/trail-scout/reference-v2/audio/driving_demo.ogg | 49222 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| assets/audio/trail-scout/reference-v2/audio/driving_demo.wav | 1728044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| assets/audio/trail-scout/reference-v2/audio/idle_loop.ogg | 15228 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/trail-scout/reference-v2/audio/idle_loop.wav | 432044 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/trail-scout/reference-v2/audio/loaded_climb_loop.ogg | 14770 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/trail-scout/reference-v2/audio/loaded_climb_loop.wav | 432044 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/trail-scout/reference-v2/audio/throttle_acceleration.ogg | 9873 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/trail-scout/reference-v2/audio/throttle_acceleration.wav | 244844 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/trail-scout/reference-v2/audio/throttle_release.ogg | 6994 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/trail-scout/reference-v2/audio/throttle_release.wav | 136844 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/trail-scout/reference-v2/audio/torque_drive_loop.ogg | 14613 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/trail-scout/reference-v2/audio/torque_drive_loop.wav | 432044 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/audio/trail-scout/reference-v2/manifest.json | 4089 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/closed-cabin-prompts.md | 2899 | 2 — Development/source/documentation |
| assets/golden-hotrod-body.png | 988834 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/new-car-prompts.md | 6265 | 2 — Development/source/documentation |
| assets/pink-racer-body.png | 938074 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/roadster-artwork.md | 1725 | 2 — Development/source/documentation |
| assets/roadster-body.png | 933535 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/summit-gt-body.png | 172712 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/summit-gt-wheel.png | 98181 | 1 — Runtime (source manifests also retain development demo entries) |
| assets/trail-scout-body.png | 1083865 | 1 — Runtime (source manifests also retain development demo entries) |
| game-boot.png | 38775 | 3 — Regenerable output |
| game-test.png | 38427 | 3 — Regenerable output |
| gameover-test.png | 22883 | 3 — Regenerable output |
| index.html | 174149 | 1 — Runtime (source manifests also retain development demo entries) |
| LICENSE | 1096 | 1 — Runtime (source manifests also retain development demo entries) |
| live-guide.js | 12560 | 1 — Runtime (source manifests also retain development demo entries) |
| onboarding.js | 7925 | 1 — Runtime (source manifests also retain development demo entries) |
| phaser.min.js | 1196122 | 1 — Runtime (source manifests also retain development demo entries) |
| preview.html | 3688 | 2 — Development/source/documentation |
| README.md | 11727 | 2 — Development/source/documentation |
| snap-api.js | 13683 | 1 — Runtime (source manifests also retain development demo entries) |
| halloween-sprint-web-lens.zip | 13840609 | 3 — Regenerable output |
| tools/cdp-acceptance-check.mjs | 5830 | 2 — Development/source/documentation |
| tools/cdp-check.mjs | 2196 | 2 — Development/source/documentation |
| tools/cdp-feature-check.mjs | 4052 | 2 — Development/source/documentation |
| tools/cdp-playtest.mjs | 3755 | 2 — Development/source/documentation |
| tools/cdp.mjs | 1592 | 2 — Development/source/documentation |
| tools/continuous-tutorial-edge.mjs | 2405 | 2 — Development/source/documentation |
| tools/continuous-tutorial-test.mjs | 6879 | 2 — Development/source/documentation |
| tools/CONTINUOUS-TUTORIAL-TESTS.md | 3232 | 2 — Development/source/documentation |
| tools/FAILURE-PAUSE-TIMEOUT-TESTS.md | 4412 | 2 — Development/source/documentation |
| tools/FAKE-LANDSCAPE-TESTS.md | 4953 | 2 — Development/source/documentation |
| tools/FUEL-REST-TESTS.md | 2817 | 2 — Development/source/documentation |
| tools/gtr-audio-audit.json | 1449 | 3 — Regenerable output |
| tools/gtr-audio-audit.mjs | 2674 | 2 — Development/source/documentation |
| tools/gtr-audio-check.cjs | 10682 | 2 — Development/source/documentation |
| tools/gtr-audio-results.json | 7845 | 3 — Regenerable output |
| tools/GTR-AUDIO-TESTS.md | 3624 | 2 — Development/source/documentation |
| tools/highscore-reset-test.mjs | 2092 | 2 — Development/source/documentation |
| tools/highscore-unit.mjs | 3087 | 2 — Development/source/documentation |
| tools/hotrod-audio-audit.json | 1403 | 3 — Regenerable output |
| tools/hotrod-audio-audit.mjs | 2886 | 2 — Development/source/documentation |
| tools/hotrod-audio-check.cjs | 9498 | 2 — Development/source/documentation |
| tools/hotrod-audio-results.json | 4319 | 3 — Regenerable output |
| tools/HOTROD-AUDIO-TESTS.md | 2494 | 2 — Development/source/documentation |
| tools/INTRO-TESTS.md | 3791 | 2 — Development/source/documentation |
| tools/LANDSCAPE-TESTS.md | 2683 | 2 — Development/source/documentation |
| tools/lifecycle-check.mjs | 2987 | 2 — Development/source/documentation |
| tools/live-guide-lifecycle.mjs | 3699 | 2 — Development/source/documentation |
| tools/live-guide-test.mjs | 10840 | 2 — Development/source/documentation |
| tools/live-tutorial-drive.mjs | 1693 | 2 — Development/source/documentation |
| tools/LIVE-TUTORIAL-TESTS.md | 4135 | 2 — Development/source/documentation |
| tools/MOONLANDER-TESTS.md | 3489 | 2 — Development/source/documentation |
| tools/natural-jump-check.mjs | 9214 | 2 — Development/source/documentation |
| tools/NATURAL-JUMP-TESTS.md | 1382 | 2 — Development/source/documentation |
| tools/pack.mjs | 3939 | 2 — Development/source/documentation |
| tools/PLAYFLOW-SCORE-VIEW-TESTS.md | 4241 | 2 — Development/source/documentation |
| tools/PORTRAIT-TESTS.md | 3517 | 2 — Development/source/documentation |
| tools/roadster-audio-audit.json | 1486 | 3 — Regenerable output |
| tools/roadster-audio-audit.mjs | 2422 | 2 — Development/source/documentation |
| tools/roadster-audio-check.cjs | 14481 | 2 — Development/source/documentation |
| tools/roadster-audio-results.json | 10197 | 3 — Regenerable output |
| tools/ROTATION-VIEWPORT-TESTS.md | 3435 | 2 — Development/source/documentation |
| tools/scenario-test.mjs | 6725 | 2 — Development/source/documentation |
| tools/serve.mjs | 715 | 2 — Development/source/documentation |
| tools/silent-garage-test.mjs | 9426 | 2 — Development/source/documentation |
| tools/SILENT-GARAGE-TESTS.md | 2073 | 2 — Development/source/documentation |
| tools/STACKED-FLIGHT-TESTS.md | 2653 | 2 — Development/source/documentation |
| tools/trail-audio-audit.json | 2719 | 3 — Regenerable output |
| tools/trail-audio-audit.mjs | 3872 | 2 — Development/source/documentation |
| tools/trail-audio-check.mjs | 15568 | 2 — Development/source/documentation |
| tools/trail-audio-results.json | 6187 | 3 — Regenerable output |
| tools/trail-audio-source-baseline.json | 17480 | 2 — Development/source/documentation |
| tools/TRAIL-SCOUT-AUDIO.md | 2151 | 2 — Development/source/documentation |
| tools/TUTORIAL-CAROUSEL-TESTS.md | 4460 | 2 — Development/source/documentation |
| tools/tutorial-run-popup-test.mjs | 6488 | 2 — Development/source/documentation |
| tools/TUTORIAL-RUN-POPUP-TESTS.md | 1470 | 2 — Development/source/documentation |
| tools/tutorial-safety-test.mjs | 8419 | 2 — Development/source/documentation |
| tools/TUTORIAL-SAFETY-TESTS.md | 2778 | 2 — Development/source/documentation |
| tools/tutorial-step-sound-test.mjs | 7513 | 2 — Development/source/documentation |
| tools/TUTORIAL-STEP-SOUND-TESTS.md | 1895 | 2 — Development/source/documentation |
| tools/universal-tutorial-test.mjs | 4809 | 2 — Development/source/documentation |
| tools/UNIVERSAL-TUTORIAL-TESTS.md | 1338 | 2 — Development/source/documentation |
| tools/VEHICLE-SPECIFIC-TESTS.md | 2647 | 2 — Development/source/documentation |
| vehicle-audio-preview/.build-deps/licensing/license_notes.md | 2631 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/INSTALLER | 4 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/LICENSE | 1512 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/METADATA | 18186 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/RECORD | 1216 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/REQUESTED | 0 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/top_level.txt | 47 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/soundfile-0.14.0.dist-info/WHEEL | 122 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/soundfile.py | 67278 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/_soundfile.py | 5914 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/_soundfile_data/COPYING | 26518 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/_soundfile_data/libsndfile_x64.dll | 2364416 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/_soundfile_data/__init__.py | 125 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/_soundfile_data/__pycache__/__init__.cpython-312.pyc | 193 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/__pycache__/soundfile.cpython-312.pyc | 79181 | 3 — Regenerable output |
| vehicle-audio-preview/.build-deps/__pycache__/_soundfile.cpython-312.pyc | 3655 | 3 — Regenerable output |
| vehicle-audio-preview/assets.js | 15904 | 2 — Development/source/documentation |
| vehicle-audio-preview/audio/golden_hot_rod/acceleration.ogg | 13063 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/golden_hot_rod/acceleration.wav | 237644 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/golden_hot_rod/high_speed_loop.ogg | 23979 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/golden_hot_rod/high_speed_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/golden_hot_rod/idle_loop.ogg | 17094 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/golden_hot_rod/idle_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/golden_hot_rod/low_mid_loop.ogg | 19145 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/golden_hot_rod/low_mid_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/golden_hot_rod/throttle_release.ogg | 7702 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/golden_hot_rod/throttle_release.wav | 103724 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/acceleration.ogg | 14195 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/acceleration.wav | 237644 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/blow_off.ogg | 5607 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/blow_off.wav | 43244 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/high_speed_loop.ogg | 26264 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/high_speed_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/idle_loop.ogg | 18315 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/idle_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/low_mid_loop.ogg | 39022 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/low_mid_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/throttle_release.ogg | 7773 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/throttle_release.wav | 103724 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/turbo_spool.ogg | 11276 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/gtr_racer/turbo_spool.wav | 151244 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/pink_racer/acceleration.ogg | 15373 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/pink_racer/acceleration.wav | 237644 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/pink_racer/high_speed_loop.ogg | 25549 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/pink_racer/high_speed_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/pink_racer/idle_loop.ogg | 36899 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/pink_racer/idle_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/pink_racer/low_mid_loop.ogg | 42425 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/pink_racer/low_mid_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/pink_racer/throttle_release.ogg | 10800 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/pink_racer/throttle_release.wav | 103724 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/energy_pickup.ogg | 5172 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/energy_pickup.wav | 46124 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/flip_reward.ogg | 5376 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/flip_reward.wav | 61964 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/fuel_pickup.ogg | 4549 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/fuel_pickup.wav | 36044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/game_over.ogg | 6352 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/game_over.wav | 115244 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/hard_landing.ogg | 5051 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/hard_landing.wav | 60524 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/soft_landing.ogg | 4086 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/soft_landing.wav | 31724 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/tire_skid.ogg | 8277 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/shared/tire_skid.wav | 89324 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/tesla_roadster/acceleration.ogg | 13375 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/tesla_roadster/acceleration.wav | 223244 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/tesla_roadster/blue_thruster_loop.ogg | 22120 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/tesla_roadster/blue_thruster_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/tesla_roadster/high_speed_loop.ogg | 21350 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/tesla_roadster/high_speed_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/tesla_roadster/idle_loop.ogg | 14453 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/tesla_roadster/idle_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/tesla_roadster/low_mid_loop.ogg | 20784 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/tesla_roadster/low_mid_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/tesla_roadster/regen_deceleration.ogg | 9535 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio/tesla_roadster/regen_deceleration.wav | 136844 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/audio-data.js | 10817005 | 3 — Regenerable output |
| vehicle-audio-preview/browser-check.cjs | 4141 | 2 — Development/source/documentation |
| vehicle-audio-preview/browser-verification.json | 14119 | 3 — Regenerable output |
| vehicle-audio-preview/generate_audio.py | 10678 | 2 — Development/source/documentation |
| vehicle-audio-preview/golden-hot-rod-reference/assets.js | 3138 | 2 — Development/source/documentation |
| vehicle-audio-preview/golden-hot-rod-reference/audio/acceleration.ogg | 9464 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/golden-hot-rod-reference/audio/acceleration.wav | 259244 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/golden-hot-rod-reference/audio/brake.ogg | 6867 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/golden-hot-rod-reference/audio/brake.wav | 158444 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/golden-hot-rod-reference/audio/driving_demo.ogg | 43113 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/golden-hot-rod-reference/audio/driving_demo.wav | 1728044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/golden-hot-rod-reference/audio/idle_loop.ogg | 12655 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/golden-hot-rod-reference/audio/idle_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/golden-hot-rod-reference/audio/low_mid_loop.ogg | 13790 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/golden-hot-rod-reference/audio/low_mid_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/golden-hot-rod-reference/audio-data.js | 4127863 | 3 — Regenerable output |
| vehicle-audio-preview/golden-hot-rod-reference/browser-check.cjs | 4487 | 2 — Development/source/documentation |
| vehicle-audio-preview/golden-hot-rod-reference/browser-verification.json | 2309 | 3 — Regenerable output |
| vehicle-audio-preview/golden-hot-rod-reference/build_preview.py | 9004 | 2 — Development/source/documentation |
| vehicle-audio-preview/golden-hot-rod-reference/manifest.csv | 1712 | 2 — Development/source/documentation |
| vehicle-audio-preview/golden-hot-rod-reference/manifest.json | 3624 | 2 — Development/source/documentation |
| vehicle-audio-preview/golden-hot-rod-reference/README.md | 2764 | 2 — Development/source/documentation |
| vehicle-audio-preview/golden-hot-rod-reference/soundboard-preview.png | 92031 | 3 — Regenerable output |
| vehicle-audio-preview/golden-hot-rod-reference/soundboard.html | 8671 | 2 — Development/source/documentation |
| vehicle-audio-preview/golden-hot-rod-reference/verification.json | 1840 | 3 — Regenerable output |
| vehicle-audio-preview/gtr-racer-gt-preview/assets.js | 5203 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-gt-preview/audio/gtr_acceleration.ogg | 11953 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-gt-preview/audio/gtr_acceleration.wav | 237644 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-gt-preview/audio/gtr_deceleration.ogg | 8796 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-gt-preview/audio/gtr_deceleration.wav | 158444 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-gt-preview/audio/gtr_driving_demo.ogg | 62438 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-gt-preview/audio/gtr_driving_demo.wav | 1728044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-gt-preview/audio/gtr_high_speed_loop.ogg | 21020 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-gt-preview/audio/gtr_high_speed_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-gt-preview/audio/gtr_idle_loop.ogg | 17291 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-gt-preview/audio/gtr_idle_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-gt-preview/audio/gtr_low_mid_loop.ogg | 17905 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-gt-preview/audio/gtr_low_mid_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-gt-preview/audio-data.js | 4746595 | 3 — Regenerable output |
| vehicle-audio-preview/gtr-racer-gt-preview/browser-check.cjs | 4487 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-gt-preview/browser-verification.json | 2863 | 3 — Regenerable output |
| vehicle-audio-preview/gtr-racer-gt-preview/build_preview.py | 9873 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-gt-preview/manifest.csv | 2406 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-gt-preview/manifest.json | 6217 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-gt-preview/README.md | 3659 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-gt-preview/soundboard-preview.png | 100728 | 3 — Regenerable output |
| vehicle-audio-preview/gtr-racer-gt-preview/soundboard.html | 8623 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-gt-preview/verification.json | 2460 | 3 — Regenerable output |
| vehicle-audio-preview/gtr-racer-two-speed-preview/assets.js | 5216 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio/gtr_acceleration.ogg | 11142 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio/gtr_acceleration.wav | 237644 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio/gtr_deceleration.ogg | 8724 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio/gtr_deceleration.wav | 158444 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio/gtr_driving_demo.ogg | 58781 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio/gtr_driving_demo.wav | 1728044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio/gtr_idle_loop.ogg | 17291 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio/gtr_idle_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio/gtr_low_loop.ogg | 16713 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio/gtr_low_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio/gtr_low_mid_loop.ogg | 17905 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio/gtr_low_mid_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/gtr-racer-two-speed-preview/audio-data.js | 4734781 | 3 — Regenerable output |
| vehicle-audio-preview/gtr-racer-two-speed-preview/browser-check.cjs | 4487 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-two-speed-preview/browser-verification.json | 2839 | 3 — Regenerable output |
| vehicle-audio-preview/gtr-racer-two-speed-preview/build_preview.py | 10055 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-two-speed-preview/manifest.csv | 2464 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-two-speed-preview/manifest.json | 6230 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-two-speed-preview/README.md | 1976 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-two-speed-preview/soundboard-preview.png | 99724 | 3 — Regenerable output |
| vehicle-audio-preview/gtr-racer-two-speed-preview/soundboard.html | 8627 | 2 — Development/source/documentation |
| vehicle-audio-preview/gtr-racer-two-speed-preview/verification.json | 2449 | 3 — Regenerable output |
| vehicle-audio-preview/manifest.csv | 8271 | 2 — Development/source/documentation |
| vehicle-audio-preview/manifest.json | 15879 | 2 — Development/source/documentation |
| vehicle-audio-preview/README.md | 4661 | 2 — Development/source/documentation |
| vehicle-audio-preview/reference-audio.wav | 663204 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/reference-video.png | 35036 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/soundboard-preview.png | 345462 | 3 — Regenerable output |
| vehicle-audio-preview/soundboard.html | 8581 | 2 — Development/source/documentation |
| vehicle-audio-preview/tesla-electric-preview/assets.js | 4031 | 2 — Development/source/documentation |
| vehicle-audio-preview/tesla-electric-preview/audio/blue_thruster_loop.ogg | 10974 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio/blue_thruster_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio/driving_demo.ogg | 31512 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio/driving_demo.wav | 1728044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio/electric_acceleration.ogg | 7781 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio/electric_acceleration.wav | 259244 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio/high_speed_motor_loop.ogg | 11045 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio/high_speed_motor_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio/idle_ready_loop.ogg | 9370 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio/idle_ready_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio/low_mid_motor_loop.ogg | 11050 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio/low_mid_motor_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio/regenerative_braking.ogg | 5827 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio/regenerative_braking.wav | 151244 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/tesla-electric-preview/audio-data.js | 5272813 | 3 — Regenerable output |
| vehicle-audio-preview/tesla-electric-preview/browser-check.cjs | 4252 | 2 — Development/source/documentation |
| vehicle-audio-preview/tesla-electric-preview/browser-verification.json | 3413 | 3 — Regenerable output |
| vehicle-audio-preview/tesla-electric-preview/build_preview.py | 8038 | 2 — Development/source/documentation |
| vehicle-audio-preview/tesla-electric-preview/manifest.csv | 2580 | 2 — Development/source/documentation |
| vehicle-audio-preview/tesla-electric-preview/manifest.json | 4660 | 2 — Development/source/documentation |
| vehicle-audio-preview/tesla-electric-preview/README.md | 2677 | 2 — Development/source/documentation |
| vehicle-audio-preview/tesla-electric-preview/soundboard-preview.png | 104732 | 3 — Regenerable output |
| vehicle-audio-preview/tesla-electric-preview/soundboard.html | 8631 | 2 — Development/source/documentation |
| vehicle-audio-preview/tesla-electric-preview/verification.json | 3858 | 3 — Regenerable output |
| vehicle-audio-preview/trail-scout-reference/assets.js | 3519 | 2 — Development/source/documentation |
| vehicle-audio-preview/trail-scout-reference/audio/driving_demo.ogg | 49222 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/trail-scout-reference/audio/driving_demo.wav | 1728044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/trail-scout-reference/audio/idle_loop.ogg | 15228 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/trail-scout-reference/audio/idle_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/trail-scout-reference/audio/loaded_climb_loop.ogg | 14770 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/trail-scout-reference/audio/loaded_climb_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/trail-scout-reference/audio/throttle_acceleration.ogg | 9873 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/trail-scout-reference/audio/throttle_acceleration.wav | 244844 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/trail-scout-reference/audio/throttle_release.ogg | 6994 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/trail-scout-reference/audio/throttle_release.wav | 136844 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/trail-scout-reference/audio/torque_drive_loop.ogg | 14613 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/trail-scout-reference/audio/torque_drive_loop.wav | 432044 | 4 — Preserved source/reference or historical audio; future authoring value uncertain |
| vehicle-audio-preview/trail-scout-reference/audio-data.js | 4689115 | 3 — Regenerable output |
| vehicle-audio-preview/trail-scout-reference/browser-check.cjs | 4252 | 2 — Development/source/documentation |
| vehicle-audio-preview/trail-scout-reference/browser-verification.json | 2860 | 3 — Regenerable output |
| vehicle-audio-preview/trail-scout-reference/build_preview.py | 8720 | 2 — Development/source/documentation |
| vehicle-audio-preview/trail-scout-reference/manifest.csv | 2070 | 2 — Development/source/documentation |
| vehicle-audio-preview/trail-scout-reference/manifest.json | 4089 | 2 — Development/source/documentation |
| vehicle-audio-preview/trail-scout-reference/README.md | 2135 | 2 — Development/source/documentation |
| vehicle-audio-preview/trail-scout-reference/soundboard-preview.png | 98486 | 3 — Regenerable output |
| vehicle-audio-preview/trail-scout-reference/soundboard.html | 8655 | 2 — Development/source/documentation |
| vehicle-audio-preview/trail-scout-reference/verification.json | 2445 | 3 — Regenerable output |
| vehicle-audio-preview/verification.json | 13768 | 3 — Regenerable output |
| vehicle-audio-preview/verify_audio.py | 2071 | 2 — Development/source/documentation |
| vehicle-audio.js | 26243 | 1 — Runtime (source manifests also retain development demo entries) |
