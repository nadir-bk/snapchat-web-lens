# Portrait world presentation verification

Tested with an isolated Chromium/Edge browser, real Phaser rendering and Matter steps. No physical phone or Snapchat-host end-to-end test was available.

## Rendering-only implementation

- Main world camera: clockwise `Math.PI / 2`, unchanged `0.39` zoom. A 100-world-pixel forward vector renders 39 logical pixels downward; a 100-pixel gravity vector renders 39 pixels left.
- Upright 1× UI camera: welcome, carousel, HUD, pedals, guide, Tesla notice, pause, results and reward text.
- Explicit rotated world bounds drive generation/pruning and terrain artwork coverage; camera follow/look-ahead use the swapped screen axes. Odd-sized camera-pivot rounding is accounted for.
- Terrain base height uses the equivalent landscape short dimension, not the new portrait height. No terrain samples, collision geometry, solver, vehicle definitions, forces, audio, score formulas or save keys changed.
- Touch uses visible pedal coordinates; keyboard bindings are retained. Both pedals support simultaneous touch.
- Mobile landscape pauses behind “Rotate to portrait.” Visual viewport dimensions/offsets, safe-area insets and high-DPI rendering remain synchronized.

## Passed checks

- 28 paired landscape/portrait actual-physics scenarios: all five vehicles accelerating, reversing, climbing, cliff takeoff and hard landing, plus Tesla front/rear/both thrust. Maximum sampled position/velocity/angle difference: **0**. No airborne tire traction or wheel-spacing regression.
- 93 UI/input/projection checks across 320×568, 375×667, 390×844 and 430×932, DPR 2–3: menus, all vehicles, carousel, grounded/airborne thrust eligibility, both pedals, pause, result layout and orientation restoration.
- 76 edge/navigation checks: safe areas; both landscape directions and portrait return; odd dimensions; browser-bar dimensions and fractional visible-viewport offsets; framebuffer dimensions; unchanged body poses during resize; background/terrain coverage; desktop keyboard/window resizing; touch swiping; Tesla notice lifecycle; pause timers; Retry; phone preview rotation.
- 99 tutorial empty-fuel restarts across every step and vehicle: progress/bonuses preserved, fresh vehicle/terrain/fuel, one overlay, no listener growth.
- All five actual-physics guided runs completed through natural pickup/jump/rotation and Tesla boost actions. Completion continues the same session, distance starts at zero, fuel refills exactly once, normal fuel Game Over returns.
- 26 Tesla/GTR failure-priority cases: flip with/without fuel, last-second recovery, refueling, slow zero-fuel rolling, off-course, roof versus bumper contact and single-result guard.
- Five high-score storage tests: late restore, maximum merge, immediate updates, serialized writes, offline/local failure and malformed data.
- Syntax checks for inline game code and both UI modules; no new console exceptions.
- All 59 packaged files match source. The 55 unchanged packaged dependencies/assets, including audio, match the primary repository byte-for-byte.

The ZIP is about 13.8 MB, essentially the same as the existing build. This rendering change does not reduce the existing audio package or certify a platform upload-size allowance. Validate current submission limits separately before upload.

Test scripts/results and pre-edit source backups are retained in the task's `portrait-world-work` folder. Local browser tests do not replace final touch/audio/embedded-host checks in Snapchat on an actual phone.
