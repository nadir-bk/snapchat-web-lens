# Halloween Sprint — Web Lens capture-API remediation

Primary project: `C:\GitHub\snapchat-web-lens`. Runtime version remains Phaser **3.90.0**.

## Removed code

The original local Phaser bundle contained seven case-sensitive `getUserMedia` occurrences. They were legacy feature detection, not requests made by the game. The safe local build removes the feature property, all legacy/vendor-prefixed navigator reads/assignment/normalization, the obsolete URL-alias block associated with it, support tests and Firefox compatibility guard. None is renamed, encoded, aliased or replaced with an alternative capture implementation.

Also removed: Phaser Video game object, factory, creator, Canvas/WebGL video renderers, VideoFile loader/pack registration, video-format capability detection, 15 video events, automatic video-frame polyfill, video-only WebGL texture methods and video branches/dimension fallbacks in the shared texture source. In total **24 modules** are excluded and nine retained module factories are edited only for these removals. The other **1,594 retained factories are byte-identical** to the original bundle. Web Audio/HTML audio playback, Matter, Canvas, WebGL, text, graphics, input, tweens and the game's other features remain included.

The original `phaser.min.js` is kept as a pinned **development input only**, never loaded by the game or packaged. The runtime is `phaser.web-lens.min.js`; index.html references it with a fresh cache tag. The production allowlist explicitly includes the safe filename and rejects the unsafe filename. Preview.html remains excluded and is not related to camera capture.

## License and reproducible build

The safe bundle embeds the complete upstream Phaser 3.90.0 MIT license, including the Richard Davey / Phaser Studio Inc. copyright. Original project licensing is untouched. References: [upstream license](https://github.com/phaserjs/phaser/blob/v3.90.0/LICENSE.md), [original feature detection](https://github.com/phaserjs/phaser/blob/v3.90.0/src/device/Features.js), [original Video object](https://github.com/phaserjs/phaser/blob/v3.90.0/src/gameobjects/video/Video.js).

`node tools/build-web-lens-phaser.mjs` regenerates the local runtime using the Acorn parser supplied by the installed Node runtime. The builder checks the original input hash, removes real syntax/module entries and prunes only newly unreachable dependencies. It never executes Phaser while building. A second build using the installed tool reproduced the safe runtime byte-for-byte.

- Original input SHA-256: `e92ddef111ba42e92d316979c732311757093688ea1810591cb7aa2858eba7a7`.
- Safe runtime SHA-256: `c91a22194d67fa4311055f6111e0d3542ea1013d0146ab9d6332e3d96792bcf0`.
- Engine bytes: 1,196,122 → **1,180,091**, including the restored full license notice.
- Build manifest: `tools/phaser-web-lens-build.json`; builder, manifest and security tooling are excluded from deployment.

## Production security gate and independent ZIP scan

The packager invokes `tools/web-lens-security.mjs` on every allowlisted production file before writing a ZIP. It rejects capture API names case-insensitively, including vendor spellings, escaped literal spellings and bracket access. It also rejects any media-device reference, recording/stream-capture API or microphone-stream source. Tests cover 28 plain, uppercase, escaped and bracket variants. A separate actual packaging negative fixture deliberately inserted a forbidden token into HTML: packaging failed and did not create a ZIP.

The independent final archive audit inflated every entry, checked each against the primary source and separately extracted copy, and scanned all 55 files, including all 11 text files:

| Token | Occurrences |
| --- | ---: |
| getUserMedia | 0 |
| getDisplayMedia | 0 |
| ImageCapture | 0 |
| mediaDevices | 0 |
| captureStream | 0 |
| MediaRecorder | 0 |
| createMediaStreamSource | 0 |
| HTMLVideoElement | 0 |
| requestVideoFrameCallback | 0 |

No runtime capture lookup was observed: browser tests installed throwing getters for legacy/vendor capture properties and mediaDevices before Phaser loaded, with zero accesses in both forced renderer modes.

## Runtime verification

The primary source and independently extracted archive were served separately via local HTTP. Each was tested with **explicitly forced WebGL** (software ANGLE) and **explicitly forced Canvas**, verifying the actual renderer type after every test rather than trusting automatic fallback.

In each source/package renderer combination: 32 gameplay audio checks; 14 pause/results rotated-touch routes; 99 tutorial fuel-restart/progress fixtures; nine continuous tutorial transitions; five complete actual-physics tutorial runs; 26 Tesla/GTR failure/recovery/refuel cases; 10 additional intro/audio-fallback/flips/resize/touch checks; 33 Matter driving/hills/crest/cliff/hard-landing/reverse/Tesla-flight routes; 21 Welcome/Garage/vehicle/track/ramp/flight views; and 30 guide/HUD/pause/tutorial/rewards/Give Up/Game Over views across five phone/desktop viewport sizes. Intro lifecycle, input blocking, timing and reduced-motion tests also passed. A test-only timing check was synchronized to the actual fade event to avoid software-renderer scheduling races; production intro timing was not modified.

All 33 physics routes match the original-engine baseline exactly. WebGL pictures match the original engine pixel-for-pixel; extracted Canvas and WebGL views match their corresponding source-renderer references. Runtime checks confirm Video class, loader, device capability entry, factory, creator and video texture methods are absent while Matter is present. Each offline acceptance run had 189 successful runtime responses, zero failed/external/preview requests, and zero console or missing-module errors.

No physics, controls, world coordinates, artwork, audio files/logic, fuel, scoring, tutorial progression, saved selection, temporary-highscore behavior, fake-landscape rotation or interface layout were edited. index.html changed only the Phaser script URL.

These are isolated desktop-browser/software-WebGL and emulated-phone tests, not physical iOS/Android Snapchat testing. Snapchat's final submission decision must still come from its external scanner.

## Final package

`halloween-sprint-web-lens.zip`: **7,518,310 bytes (7.170019 MiB)**, below both 7.5 MiB and 8 MiB. Contains 55 necessary production files, with no old unsafe Phaser, development tools, preview, test reports or source build inputs.

ZIP SHA-256: `cb2cef21667c16b868de17307430fc552fe229b11cd4fa669f2858754bf51cf2`.

All 55 packaged files have matching primary-source and extracted-file SHA-256 hashes. The prior ZIP is retained outside the primary project as a recovery baseline; only the verified safe ZIP is installed in the primary project.
