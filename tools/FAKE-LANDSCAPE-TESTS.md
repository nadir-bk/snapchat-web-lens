# Fake landscape inside portrait — verification

This supersedes the previous world-only portrait conversion. The older `PORTRAIT-TESTS.md` is historical, not the current rendering design.

## Implementation

- Physical viewport: portrait, measured with `visualViewport` dimensions and offsets.
- Logical Phaser frame: landscape (`max(width,height)` × `min(width,height)`), with both world/UI cameras at zero rotation. World camera zoom remains **0.39**.
- Original landscape Welcome content, Garage, HUD, pedals, tutorials, popup, rewards, framing, follow, backdrop sizing, terrain coverage and results coordinates restored by targeted edits. No Git reset/checkout or whole-file historical restoration was used.
- The complete canvas output is rotated clockwise by its presentation wrapper; text and menus rotate with the world. The transform has a positive determinant (rotation, not reflection). Portrait dimensions fit at 1×; other physical aspects use a centered uniform contain scale.
- Pointer coordinates are inverse-rotated before Phaser's original transform/hit testing, preserving its pointer history and smoothing. This adapter is installed once before boot, not per scene. Original landscape half-screen driving regions are retained inside the frame; letterboxes and parent-page iframe touches cannot drive the car.
- Physical safe areas are inverse-rotated into logical landscape insets. High-DPI rendering continues to use logical dimensions. Explicit viewport synchronization owns resizing; automatic parent-based RESIZE mode is disabled.
- No vehicle configuration, Matter solver/forces, terrain samples/colliders, gameplay/score/save rules, audio module or assets were modified.

## Passed browser checks

Tests used isolated Chromium/Edge, real Phaser/Matter/Web Audio, browser mouse/touch events, and same-origin iframe embedding.

- **108** complete-frame layout/input checks at physical 320×568, 375×667, 390×844 and 430×932 (DPR 2–3). These covered Welcome, Garage arrows/cards, all vehicles, Play/Tutorial/Home, GAS/BRAKE, simultaneous inputs, pause/Resume, Skip, Game Over/Retry, theme and Tesla-only front/rear/both thrust.
- **77** resizing/offset/embedding checks: both landscape directions and portrait return, logical camera/buffer dimensions, centered contain bounds, safe areas, unchanged vehicle poses during resize, fractional visual-viewport offsets, mouse inverse-coordinate probes, letterboxing, keyboard bindings, one pointer wrapper across restarts, phone preview rotation and parent-page touch isolation.
- Native rotated touch swipes passed on initial load and after repeated orientation changes and portrait resizing. Synthetic read-only visual-viewport overrides were tested separately from native touch synthesis.
- **14** actual rotated pause/results touch routes for GTR/Tesla: Restart, Garage, Home, Tutorial, Retry and results navigation.
- **10** all-vehicle front/back flip-count fixtures: immediate full-turn rewards across ±π wrapping, two successive flips, preserved display labels and score values. These fixtures validate counting/presentation, not a physics retune.
- **32** runtime audio checks across all five vehicles: silent Garage, trusted Play unlock, original loop assets, acceleration/braking telemetry, pause/resume, clean Game Over/vehicle-session teardown, and shared GTR/Pink profile.
- **28 paired actual-physics scenarios** against the pre-edit working tree: five vehicles accelerating, reversing, climbing, cliff takeoff and landing, plus Tesla front/rear/both flight. Maximum sampled position/velocity/angle difference: **0**. No airborne tire traction or wheel alignment regression.
- **99** tutorial empty-fuel restart cases preserved current/completed lessons, partial progress, bonuses and listener counts, with fresh bodies/terrain/fuel and no duplicate overlay.
- All **five actual-physics guided runs** completed through natural pickups/jumps/rotation and Tesla thrust actions. Continuous progression, distance handoff and exactly-once final refill passed.
- **26** GTR/Tesla failure-priority cases passed (flip, zero fuel, recovery, refuel, off-course, roof versus bumper contact, single-result guard).
- **5** high-score storage tests passed; no save key/reset change.
- Syntax and whitespace checks passed. No new console/audio exceptions.
- All **59 ZIP entries** match their source files. The **55 unchanged packaged dependencies/assets**, including all audio, match the primary repository byte-for-byte.

The ZIP remains about **13.8 MB**, dominated by existing assets/audio. This change does not reduce audio or certify an upload-size allowance; check submission limits separately.

Full test scripts/results, screenshots, pre-edit snapshots and guarded deployment backups are retained in this task's `fake-landscape-work` folder. Physical-phone/Snapchat-host validation was not available; local emulation/embedding tests do not replace that final check.
