# Primary source / ZIP parity verification

Historical parity milestone; hashes below refer to that build. See [current interface verification](HALLOWEEN-REBRAND.md) for the latest package and reproducible extraction check.

Primary project: C:\GitHub\snapchat-web-lens

## Confirmed primary files (not ZIP-only)

The four optimized vehicle PNGs already existed in the primary assets/ directory, and the complete HalloweenScenery implementation and gameplay hooks already existed in the primary index.html. They were verified on disk before this task. No duplicate production-only artwork/theme files were necessary, and none were created. They were not recompressed or rewritten again, which avoids needless image degradation or gameplay code edits.

Primary index.html contains the procedural Halloween sky, parallax layers, moon/clouds/bats, seeded roadside motifs and themed track drawing. Its SHA-256 is **dcdd15e178dec1697b6fc65cff8bee7ca089667a91552ee24c299fa0e1902b66**, exactly the hash of the extracted ZIP's index.html. The normal vehicle definitions load ./assets/*.png directly and use their existing explicit display sizes; no world sizes, wheel placement, suspension, colliders, physics or layout changed.

## Consistency improvements made directly in source

1. tools/serve.mjs now anchors its document root to its own project directory, not process.cwd(). It prints that root and disables browser caching. Launching the primary script while the terminal is in the Desktop clone therefore serves C:\GitHub\snapchat-web-lens, not the Desktop game. JSON/OGG/WAV MIME types are explicit.
2. tools/pack.mjs likewise reads only its own project's runtime files. Its default output is that project's halloween-sprint-web-lens.zip. --output <zip-path> changes only the output destination. No PNG resizing, source substitutions, theme generation, code transforms or manifest rewriting take place during packaging. Maximum DEFLATE level 9 and the existing production allowlist remain intact; output above the 8 MiB limit is rejected and exceeding the preferred 7.5 MiB target warns.
3. Previously the packer rewrote audio manifests (removing audition-only driving-demo metadata and normalizing JSON), so three manifest hashes differed even though gameplay audio was the same. The primary runtime manifests now use exactly those already-tested canonical manifest bytes. Authoring manifests/exports remain intact in vehicle-audio-preview. No audio file was modified or deleted. Normal local gameplay and the ZIP now use the same manifest bytes as well as the same artwork/code.
4. README.md documents absolute primary-project launch/build commands, so the Desktop checkout cannot be mistaken for the primary source.

Only development tooling, README and the three runtime manifest representations needed changes in this task. Existing optimized PNGs, Halloween HTML and every other runtime script/audio/image remained untouched. The rebuilt archive is byte-identical to the previously tested game package: its prior behavior/content was preserved, while the primary source is now its verbatim source of truth.

## Source asset sizes

| Actual primary asset | Dimensions | File bytes | Source SHA-256 |
| --- | --- | ---: | --- |
| assets/roadster-body.png | 768 × 256 | 138386 | ebd50de9eee53ce09e9a02126d35c690679692a0e1f61cd0894387d2fb914100 |
| assets/summit-gt-body.png | 768 × 256 | 172712 | aed6bcfd3dc2665bd89bf23c8ed4c87e3fec13f30e31d105d611ded49df85e6f |
| assets/trail-scout-body.png | 768 × 257 | 151944 | 5f3c1e1bc12e6e9423d38cd0be0ce48f803c1b016103d81e9567de43c5e71a14 |
| assets/pink-racer-body.png | 768 × 256 | 142496 | 658ff76ea09ceb4a2c13927de2a5b6d6e655e9c58a521dd245633c1200a1570f |
| assets/golden-hotrod-body.png | 768 × 257 | 156703 | b20f14ea9b5ca2b8089fa595b8ed3d5ed43fb33f57d085691da5b7732daeeb69 |
| assets/summit-gt-wheel.png | 256 × 256 | 98181 | 8e3bc2e12dc4f37d941d053e7eb3bd807f9c75cc14e7ffff68cb64cc24a9a5cc |

The four resized bodies total **589529 bytes**. Transparency and display dimensions remain as previously verified. GTR body and wheel are unchanged references.

## Rebuilt production ZIP

- Size: **7520358 bytes (7.171972 MiB)**.
- Below 7.5 MiB by **343962 bytes**.
- Below 8 MiB by **868250 bytes**; also below decimal 8 MB.
- SHA-256: **21c38714740e3c2abf57348c17d9ea458390ee8ce245dbceb78cc8cd7d6df667**.
- Exactly **55** production files, all copied verbatim from primary source. index.html is at the archive root; existing assets/ paths remain unchanged.
- No tools, reports, previews, .git, source audio generators, old ZIPs or additional wrapper folder are packaged.

The primary project was tested first. Its actual installed tools/pack.mjs then rebuilt the ZIP while deliberately launched from the unrelated Desktop working directory; the build log confirmed C:\GitHub\snapchat-web-lens as the source root. The temporary destination was outside the primary project. This independently built archive was extracted, checked against every primary source file and tested. The verified archive was then installed as the primary halloween-sprint-web-lens.zip. No alternative source tree or production-specific file content is used by the packer.

## Visual and functional parity

- **55/55 source/extracted SHA-256 pairs match**, including all runtime manifests. CRCs, decoded sizes, allowlist paths and both OGG/WAV manifest references were checked independently.
- **21 screenshots are pixel-identical** between primary and extracted copies at matched scene state: Welcome, all five Garage cars, and each vehicle on the Halloween opening, ramp and high-flight view. Captured vehicle configuration, body state, camera, terrain and full scenery draw-command buffers also match. Dynamic scenery clocks/local test saves were controlled only in isolated browser fixtures, not in production code.
- **33 actual-Matter routes match exactly** in both copies: flat acceleration, hills, crest takeoff, cliff/landing, hard landing, reversing, and Tesla front/rear/both-thruster flight. Every sampled pose/velocity/terrain point and flight/contact state matches, and both match the preserved pre-theme physics baseline.
- Both source and extracted game passed the full runtime suite: all five vehicle audio profiles; pause/resume and clean switching; Garage silence; 14 rotated native-touch pause/result routes; every actual-physics tutorial run; 99 guarded empty-fuel tutorial restarts; continuous instruction transitions and once-only final refill; 26 Tesla/GTR fuel/roof/refuel/off-course priority cases; all 19 WAV fallback decodes plus OGG playback; ten immediate double-flip fixtures; and resizing/touch mapping.
- Halloween suite: 15 determinism/coverage/lifecycle/performance checks, including negative/world-late positions, chunk prune/revisit, seven aspect ratios, extreme airborne camera positions, bounded draw buffers, off-path non-colliding props, and restart/Garage cleanup.
- Intro suite: all 26 lifecycle/input/accessibility cases passed.
- Source suite: 189 successful runtime responses. Extracted suite: 189. No missing resources, failed runtime requests, external dependencies, preview-folder dependencies or console errors in either run. Cache disabled and external HTTP(S) requests blocked during these suites.

Tests use an isolated local browser and emulated phone dimensions, not physical Snapchat Android/iOS devices or live Snapchat cloud services. No asset format, audio codec, host integration, save schema or gameplay setting was changed.

## Start the correct local project

Stop any old server that is still serving the Desktop copy, then run this from ANY directory:

```powershell
node C:\GitHub\snapchat-web-lens\tools\serve.mjs
```

Open http://127.0.0.1:4178/ or http://127.0.0.1:4178/preview.html. The console must say Serving C:\GitHub\snapchat-web-lens. An already-running old server must be restarted to pick up the corrected tool; merely changing files cannot change a process's old document root.

Build from any directory with node C:\GitHub\snapchat-web-lens\tools\pack.mjs. Its default ZIP goes to that same primary repository, not the terminal folder.

## Every source/extracted hash pair

| Runtime path | Bytes | Primary source SHA-256 | Extracted ZIP SHA-256 | Match |
| --- | ---: | --- | --- | --- |
| index.html | 186556 | dcdd15e178dec1697b6fc65cff8bee7ca089667a91552ee24c299fa0e1902b66 | dcdd15e178dec1697b6fc65cff8bee7ca089667a91552ee24c299fa0e1902b66 | YES |
| onboarding.js | 7925 | 9603bc48aa2f2a218a8af6e4bb45b3b5259d2fdf467fa82002eff11e0c8def8b | 9603bc48aa2f2a218a8af6e4bb45b3b5259d2fdf467fa82002eff11e0c8def8b | YES |
| live-guide.js | 12560 | a63f66b70cdd0dfc8895386502f929051ed7165d93c9b804aa256ef4f763136f | a63f66b70cdd0dfc8895386502f929051ed7165d93c9b804aa256ef4f763136f | YES |
| LICENSE | 1096 | 2fde192ae137197a4e362504b940a48177880f5fd55f7ccd152d5e8c602ecd54 | 2fde192ae137197a4e362504b940a48177880f5fd55f7ccd152d5e8c602ecd54 | YES |
| phaser.min.js | 1196122 | e92ddef111ba42e92d316979c732311757093688ea1810591cb7aa2858eba7a7 | e92ddef111ba42e92d316979c732311757093688ea1810591cb7aa2858eba7a7 | YES |
| snap-api.js | 13683 | 797572930d815bd0b389b03346de2dd3db012407ded75a7667ca0b77567fa272 | 797572930d815bd0b389b03346de2dd3db012407ded75a7667ca0b77567fa272 | YES |
| vehicle-audio.js | 26470 | 3e08086b84cf7522a7ae9d5d2cb8e1149e862cd1624125374509988847a51b11 | 3e08086b84cf7522a7ae9d5d2cb8e1149e862cd1624125374509988847a51b11 | YES |
| assets/roadster-body.png | 138386 | ebd50de9eee53ce09e9a02126d35c690679692a0e1f61cd0894387d2fb914100 | ebd50de9eee53ce09e9a02126d35c690679692a0e1f61cd0894387d2fb914100 | YES |
| assets/summit-gt-body.png | 172712 | aed6bcfd3dc2665bd89bf23c8ed4c87e3fec13f30e31d105d611ded49df85e6f | aed6bcfd3dc2665bd89bf23c8ed4c87e3fec13f30e31d105d611ded49df85e6f | YES |
| assets/trail-scout-body.png | 151944 | 5f3c1e1bc12e6e9423d38cd0be0ce48f803c1b016103d81e9567de43c5e71a14 | 5f3c1e1bc12e6e9423d38cd0be0ce48f803c1b016103d81e9567de43c5e71a14 | YES |
| assets/pink-racer-body.png | 142496 | 658ff76ea09ceb4a2c13927de2a5b6d6e655e9c58a521dd245633c1200a1570f | 658ff76ea09ceb4a2c13927de2a5b6d6e655e9c58a521dd245633c1200a1570f | YES |
| assets/golden-hotrod-body.png | 156703 | b20f14ea9b5ca2b8089fa595b8ed3d5ed43fb33f57d085691da5b7732daeeb69 | b20f14ea9b5ca2b8089fa595b8ed3d5ed43fb33f57d085691da5b7732daeeb69 | YES |
| assets/summit-gt-wheel.png | 98181 | 8e3bc2e12dc4f37d941d053e7eb3bd807f9c75cc14e7ffff68cb64cc24a9a5cc | 8e3bc2e12dc4f37d941d053e7eb3bd807f9c75cc14e7ffff68cb64cc24a9a5cc | YES |
| assets/audio/trail-scout/reference-v2/manifest.json | 3394 | f6ee5ef0c9630f4069ca6c3ecc23fa815bd3e1b2dd808122bc3e7c2af378ad2e | f6ee5ef0c9630f4069ca6c3ecc23fa815bd3e1b2dd808122bc3e7c2af378ad2e | YES |
| assets/audio/trail-scout/reference-v2/audio/idle_loop.ogg | 15228 | 02428704656607ee656990386c2374a1024a458aea30573d94265d011664d8c5 | 02428704656607ee656990386c2374a1024a458aea30573d94265d011664d8c5 | YES |
| assets/audio/trail-scout/reference-v2/audio/idle_loop.wav | 432044 | 54adcbb79bff13aad8bb5d10181e485d9a4c298794b81f043b35bfb128156f10 | 54adcbb79bff13aad8bb5d10181e485d9a4c298794b81f043b35bfb128156f10 | YES |
| assets/audio/trail-scout/reference-v2/audio/torque_drive_loop.ogg | 14613 | 86d2fccf8e9a785350a503dcb91d8a5ccc3d354337437e56f71bf2c49df58ad3 | 86d2fccf8e9a785350a503dcb91d8a5ccc3d354337437e56f71bf2c49df58ad3 | YES |
| assets/audio/trail-scout/reference-v2/audio/torque_drive_loop.wav | 432044 | 90ad0aeb6c23d7079115c07422f3bf3489844061249a7fdbe49223dff26af263 | 90ad0aeb6c23d7079115c07422f3bf3489844061249a7fdbe49223dff26af263 | YES |
| assets/audio/trail-scout/reference-v2/audio/loaded_climb_loop.ogg | 14770 | 6a70d86cd99417ead6745ec28ff4c24f2cd3c3f7e97f37b8a233590cd8c8b7d1 | 6a70d86cd99417ead6745ec28ff4c24f2cd3c3f7e97f37b8a233590cd8c8b7d1 | YES |
| assets/audio/trail-scout/reference-v2/audio/loaded_climb_loop.wav | 432044 | 163ea98efd7f2ba098cc48f208e44f33713cd648f276824e132a7f896e605129 | 163ea98efd7f2ba098cc48f208e44f33713cd648f276824e132a7f896e605129 | YES |
| assets/audio/trail-scout/reference-v2/audio/throttle_acceleration.ogg | 9873 | ca51f02493c87213362aea9b7a27806611e92259e1dbf8b1d233faca681cff67 | ca51f02493c87213362aea9b7a27806611e92259e1dbf8b1d233faca681cff67 | YES |
| assets/audio/trail-scout/reference-v2/audio/throttle_acceleration.wav | 244844 | e22d340796f0638c8707cc724b5899b82e66302314c3bc51f66abfc31d99c5b7 | e22d340796f0638c8707cc724b5899b82e66302314c3bc51f66abfc31d99c5b7 | YES |
| assets/audio/trail-scout/reference-v2/audio/throttle_release.ogg | 6994 | 64fda66dce2cf645460361029f20d45de505d63d336e773c3af5cfde0fcb22c1 | 64fda66dce2cf645460361029f20d45de505d63d336e773c3af5cfde0fcb22c1 | YES |
| assets/audio/trail-scout/reference-v2/audio/throttle_release.wav | 136844 | 8bfb3d299cda4adf6d49609264a505ddb901c703abd8861277277fb3e2635f57 | 8bfb3d299cda4adf6d49609264a505ddb901c703abd8861277277fb3e2635f57 | YES |
| assets/audio/electric-roadster/electric-v1/manifest.json | 3198 | a598dd449b221a4f06e9f1ef58c02293217cc326df48528f7fd3c1b26b90a265 | a598dd449b221a4f06e9f1ef58c02293217cc326df48528f7fd3c1b26b90a265 | YES |
| assets/audio/electric-roadster/electric-v1/audio/idle_ready_loop.ogg | 10094 | 949247846a6c2061a84fb894840b6acdb47556f0ef148070518d42e1a9dfa171 | 949247846a6c2061a84fb894840b6acdb47556f0ef148070518d42e1a9dfa171 | YES |
| assets/audio/electric-roadster/electric-v1/audio/idle_ready_loop.wav | 432044 | f390616560871b40c367c370f1c8da2833286ccdac619d4140c74359fe1791ef | f390616560871b40c367c370f1c8da2833286ccdac619d4140c74359fe1791ef | YES |
| assets/audio/electric-roadster/electric-v1/audio/low_mid_motor_loop.ogg | 15332 | 88c10a6f809454c49e07f897dd543d5c6abf79f808d792a5cb6dbb3c61c8e698 | 88c10a6f809454c49e07f897dd543d5c6abf79f808d792a5cb6dbb3c61c8e698 | YES |
| assets/audio/electric-roadster/electric-v1/audio/low_mid_motor_loop.wav | 432044 | 083f33c000ba9be2e17fb63afb652599358fed3a3cb6240381356924e9f6fca8 | 083f33c000ba9be2e17fb63afb652599358fed3a3cb6240381356924e9f6fca8 | YES |
| assets/audio/electric-roadster/electric-v1/audio/electric_acceleration.ogg | 11614 | 4906e05d9d44c5926e14faeae3291d4ee9df5bbe755619b22d34ae6c276a3799 | 4906e05d9d44c5926e14faeae3291d4ee9df5bbe755619b22d34ae6c276a3799 | YES |
| assets/audio/electric-roadster/electric-v1/audio/electric_acceleration.wav | 259244 | 977cdc09b060f968586e34de4fd1e56e6d0f2449532b3eb461b8e63ff6c51b99 | 977cdc09b060f968586e34de4fd1e56e6d0f2449532b3eb461b8e63ff6c51b99 | YES |
| assets/audio/electric-roadster/electric-v1/audio/regenerative_braking.ogg | 7860 | 17761f997b9d11f6b146ade3d559587fba060737ebd04894dbae6e5ff41580b4 | 17761f997b9d11f6b146ade3d559587fba060737ebd04894dbae6e5ff41580b4 | YES |
| assets/audio/electric-roadster/electric-v1/audio/regenerative_braking.wav | 151244 | 2c589fbae137d390a6beffb608883c5f12fae28f1ee5426a7bff44814b7e628f | 2c589fbae137d390a6beffb608883c5f12fae28f1ee5426a7bff44814b7e628f | YES |
| assets/audio/electric-roadster/electric-v1/audio/blue_thruster_loop.ogg | 18862 | 68d2919ae1482fe0e0ace2884a16a1f360df265228b584e13192e5266843d737 | 68d2919ae1482fe0e0ace2884a16a1f360df265228b584e13192e5266843d737 | YES |
| assets/audio/electric-roadster/electric-v1/audio/blue_thruster_loop.wav | 432044 | 15acf9455498489b8897ac115590d0354dc102d593be8206391f0dede876f97a | 15acf9455498489b8897ac115590d0354dc102d593be8206391f0dede876f97a | YES |
| assets/audio/golden-hot-rod/hotrod-v1/manifest.json | 2963 | 15c6f3899889635e2f52d040cfc1bf0236ef24fc25752d590c871ca75302740c | 15c6f3899889635e2f52d040cfc1bf0236ef24fc25752d590c871ca75302740c | YES |
| assets/audio/golden-hot-rod/hotrod-v1/audio/idle_loop.ogg | 12655 | 819d516578c19d0e279b44553d9aaf307fb6386a0965b095638d8c78d94c79ba | 819d516578c19d0e279b44553d9aaf307fb6386a0965b095638d8c78d94c79ba | YES |
| assets/audio/golden-hot-rod/hotrod-v1/audio/idle_loop.wav | 432044 | 3f957844cb35f0141be4e297e059bcd967ca28d6e61c87f66aff70909ce1bb23 | 3f957844cb35f0141be4e297e059bcd967ca28d6e61c87f66aff70909ce1bb23 | YES |
| assets/audio/golden-hot-rod/hotrod-v1/audio/low_mid_loop.ogg | 13790 | d3c6c8230c0cf4e95d3804b2f38ff987176116924746135212a4e11b5e03577c | d3c6c8230c0cf4e95d3804b2f38ff987176116924746135212a4e11b5e03577c | YES |
| assets/audio/golden-hot-rod/hotrod-v1/audio/low_mid_loop.wav | 432044 | 8c801ee4655d955124f6a88bd366b0fc64e6ce40ceee958843f9ee407c3acad5 | 8c801ee4655d955124f6a88bd366b0fc64e6ce40ceee958843f9ee407c3acad5 | YES |
| assets/audio/golden-hot-rod/hotrod-v1/audio/acceleration.ogg | 9464 | 3cdc0bd5e0e579093b825c5394056cf0f9c5ce5f5ca716102a076898d64e9881 | 3cdc0bd5e0e579093b825c5394056cf0f9c5ce5f5ca716102a076898d64e9881 | YES |
| assets/audio/golden-hot-rod/hotrod-v1/audio/acceleration.wav | 259244 | 15603b112a2e79b0841510c18a15345f528997a06ff1b78bbfb301b96d1c9650 | 15603b112a2e79b0841510c18a15345f528997a06ff1b78bbfb301b96d1c9650 | YES |
| assets/audio/golden-hot-rod/hotrod-v1/audio/brake.ogg | 6867 | 5b51381fd6a13dca7a7652d0c4ba53c25a82590be267fcd1ede2af273028f0ec | 5b51381fd6a13dca7a7652d0c4ba53c25a82590be267fcd1ede2af273028f0ec | YES |
| assets/audio/golden-hot-rod/hotrod-v1/audio/brake.wav | 158444 | 7e69010d3c8fc9152515c9c7eb31085af75395ddcdac73d74b205c1ef981ca5a | 7e69010d3c8fc9152515c9c7eb31085af75395ddcdac73d74b205c1ef981ca5a | YES |
| assets/audio/gtr-racer/gtr-v1/manifest.json | 5269 | 2e26debeea5b341e2e26729c14690d1359ef3fdb7ff3a0fa67301643281878fc | 2e26debeea5b341e2e26729c14690d1359ef3fdb7ff3a0fa67301643281878fc | YES |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_idle_loop.ogg | 17291 | 8ab0407dd85b0fa5aa557c0506cc9b07efd0a4f1688e7dfc24cefffd6250785e | 8ab0407dd85b0fa5aa557c0506cc9b07efd0a4f1688e7dfc24cefffd6250785e | YES |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_idle_loop.wav | 432044 | d30322ff159fd1ef5b1ebf115a16c0856c20731168eb567b27350c2f257bce97 | d30322ff159fd1ef5b1ebf115a16c0856c20731168eb567b27350c2f257bce97 | YES |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_low_loop.ogg | 16713 | 5f6dfe37405ccea6f0128454fa14c5c5cca3c68f388a793402e3722cf8c0c285 | 5f6dfe37405ccea6f0128454fa14c5c5cca3c68f388a793402e3722cf8c0c285 | YES |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_low_loop.wav | 432044 | 1b950c17abefcbc9680dd8e011141f9d9a1e65e0a7b6edf1df53f9d9926f4d84 | 1b950c17abefcbc9680dd8e011141f9d9a1e65e0a7b6edf1df53f9d9926f4d84 | YES |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_low_mid_loop.ogg | 17905 | df14ec0ffb05b3af039a3cb2172e56c5c9d957122d1f1e5c893ee18916c194e2 | df14ec0ffb05b3af039a3cb2172e56c5c9d957122d1f1e5c893ee18916c194e2 | YES |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_low_mid_loop.wav | 432044 | 675e22068ddf42b706f83975dd8e15bddf4059e13bf1d02405803a5061c779c5 | 675e22068ddf42b706f83975dd8e15bddf4059e13bf1d02405803a5061c779c5 | YES |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_acceleration.ogg | 11142 | cbb314a3de02af48de2a173aa539b6e8a41aef0e5917649c80b219ccd50be425 | cbb314a3de02af48de2a173aa539b6e8a41aef0e5917649c80b219ccd50be425 | YES |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_acceleration.wav | 237644 | 9122cf6851b469687d527767124154dda3df6a16ecbd20f3b792e8a3b31e5122 | 9122cf6851b469687d527767124154dda3df6a16ecbd20f3b792e8a3b31e5122 | YES |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_deceleration.ogg | 8724 | 899213762cb3d0d5edb1b3456c0e24e05cf64c7009286513e6096e4a5281c783 | 899213762cb3d0d5edb1b3456c0e24e05cf64c7009286513e6096e4a5281c783 | YES |
| assets/audio/gtr-racer/gtr-v1/audio/gtr_deceleration.wav | 158444 | 4e5e2b5be678a77a516f6bb7764fa87ee62144d18f7cbff1e960b6ffe64b9abe | 4e5e2b5be678a77a516f6bb7764fa87ee62144d18f7cbff1e960b6ffe64b9abe | YES |
