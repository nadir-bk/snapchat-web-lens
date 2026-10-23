# Live tutorial and menu verification

Tested 2026-10-22 with an isolated headless Edge browser and actual local Phaser/Matter runtime. Browser automation covers keyboard, emulated mouse/touch, landscape metrics and DPR 2/3; it does not replace a final physical-phone/Snapchat check.

## Changes

- Main Play and Tutorial open the same existing Garage carousel with an explicit mode. Home/Esc returns to the main menu. No automatic tutorial, including when the old tutorial progress key contains an unfinished lesson.
- Removed the separate practice scene. `live-guide.js` observes the real Drive scene's input, velocity, collision-contact state, rotation, thruster forces, successful pickup callback and Pause/Resume.
- Completed lessons hold physics and gameplay clocks until Next/Enter. Skip/K continues the same session. No poses, velocities, stats, force settings, terrain origins, reward values or existing save keys are changed.
- Tutorial distance is zero while bonuses use ordinary scoring/highscore paths. Finish sets an independent distance origin and refills capacity exactly once. Terrain's `startX` stays unchanged. A failed tutorial Retry/Restart remains tutorial; a completed run restarts normally.
- Tesla-only startup description is non-interactive and non-pausing, integrated with the guide. Valid Gas/Brake keyboard or gameplay-origin mouse/touch input dismisses it; UI gestures, Pause, resizing and elapsed time do not. New runs show it again.

## Results

- `live-guide-test.mjs`: both menu paths; existing-save manual-only behavior; keyboard carousel and touch swipe; all five selections/assemblies; Tesla keyboard/mouse/touch dismissal; real acceleration/brake lessons; deterministic genuine-action contact gates; collection callback; same-session finish; refill idempotence; distance handoff/highscore; Skip; five landscape sizes (568×320 through 1280×720). No console errors.
- `live-tutorial-drive.mjs`: complete automated guided runs on actual, unchanged terrain for GTR, Tesla, Trail Scout, Pink Racer and Golden Hot Rod. Real pickup, acceleration, braking and natural airborne rotations completed. Tesla additionally completed front/rear/both powered lessons and earned 8 legitimate bonus points. All finished with the same assembly, distance 0, fuel exactly 25, no Game Over or console errors. No test teleporting/jump impulses were used for these runs.
- `live-guide-lifecycle.mjs`: 15 scene transitions without listener growth; pause/lesson holds freeze resource/gameplay timers; repeated completion/resize cannot refill again or move bodies; tutorial and normal Tesla restart flags; local highscore survives refresh; refresh returns to manual main menu.
- `landscape-physics.mjs`: 18 deterministic previous-build comparisons (five vehicles accelerating, natural jumps and landings; Tesla dual/single-thruster flight). Maximum sampled position/velocity/angle difference: **0**. Vehicle configs, bodies/joints, terrain/collision sampling, traction/drive/air/flight code and scoring constants unchanged.
- `failure-priority-test.mjs`: 26 Tesla/GTR zero-fuel, roof-contact/recovery, simultaneous failure, refueling, bumper contact and off-course cases passed.
- `highscore-unit.mjs`: 5 storage/bridge suites passed, including late restore, maximum merge, serialized writes and cloud/local failure fallbacks.
- `rotation-viewport.mjs`: 23 viewport/layout checks passed, including repeated portrait/landscape directions, safe insets, visible-origin offsets, fractional viewport, toolbar settling, touch coordinates, renderer stale-size rejection, repeated restarts and no VisualViewport fallback.
- Visually inspected smallest-phone Garage and Tesla guide screenshots; shortened Garage heading and compacted/positioned overlay below the HUD and above the opening car/controls.

## Packaging

`node tools/pack.mjs` includes `live-guide.js`. Existing art, preview, Snapchat bridge, Phaser and all audio manifests/codecs are preserved byte-for-byte. The ZIP remains approximately 9.20 MB because the existing dual-codec audio payload is retained. This does not certify compliance with any upload-size limit.
