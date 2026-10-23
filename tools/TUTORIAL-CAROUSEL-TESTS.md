# Interactive onboarding and garage carousel

2026-10-22 — primary repository C:/GitHub/snapchat-web-lens.

## Implementation

- New local presentation module onboarding.js. First-visit state is isolated under `summitSprint.tutorial.v1` with validated status/lesson fields. No existing save keys are rewritten except the existing selected-vehicle action when the player chooses a car.
- First menu flow spotlights actual Garage, carousel selection and Play controls; unrelated menu input is shielded. Keyboard Enter performs the same actions; Esc/Skip persists a skipped status.
- Practice is explicitly labelled and deliberately isolated: no car/terrain bodies, live resource changes or point awards. It uses existing vehicle artwork/configuration read-only, normal pedal mappings, action-gated Next, and interactive fuel/pause demonstrations. Tesla alone has front/rear boost lessons.
- First-visit refresh returns to a Continue/Play guide and resumes the saved lesson. Completed/skipped states never auto-launch. Replay from Pause pauses the real scene, teaches the selected car, then restores the original paused run and relayouts it for any viewport changes. Practice resize preserves completed/partial progress; portrait blocks action progress.
- Garage uses all five existing definitions, one centred selection and clipped adjacent previews. Side arrows align with car-display centre. Navigation is consistently clamped at the ends. Buttons, arrow keys, touch swipes and partial-card taps reuse GarageSelection.select and VehicleAudio.preview. Only the preview track translates; card scale and surrounding interface stay fixed. Rapid transitions cancel old tweens and choose/save the latest selection immediately.
- Replay Tutorial is a separate, touch-sized control in Pause so the existing four narrow-panel rows keep their touch targets. Added P/Esc pause and T replay shortcuts; driving mappings are unchanged. Listener/tween/mask cleanup runs on resize/shutdown.
- Text is DPR-aware, including Canvas fallback texture resolution. No flashing or new assets/audio are introduced.

## Verification

Hidden Edge with mouse, keyboard, touch, safe-size and DPR emulation; physical Snapchat device validation remains separate.

- Fresh Tesla visit: keyboard Garage/selection/Play, acceleration, brake/reverse, both airborne rotations, energy pickup, Pause/Resume and both powered thruster controls. Next is unavailable until each action succeeds.
- Refresh during brake lesson resumes that lesson after Play. Completion does not auto-repeat; mouse Skip on the menu persists across reload. GTR first visit excludes Tesla-only steps.
- Full touch Tesla practice at 667x275 and full mouse GTR practice at 568x320 pass every action and Next/Pause/Resume. Rotated car, instructions and buttons stay in bounds without overlap. Portrait blocks progress; landscape resize restores layout.
- All five models complete a full replay from native Garage/Play/Pause. Original fuel, score, clock, zero-fuel elapsed value, body poses and keyboard listener counts are identical on return. Resume then 90 real Matter updates remains finite/stable; existing Game Over/Garage routing works.
- Every carousel model centres correctly, uses its correct name/resource theme and creates zero physics bodies in menus. Rapid repeated arrows clamp safely, touch swiping selects the next/previous model, and the visible part of an adjacent card is selectable within the mask.
- Carousel resize checks at 568x320, 667x275, 932x430 and 1280x720 keep fixed side arrows vertically aligned, selected card centred and Play within bounds.
- Existing high-score sample remains 12345 through practice and replay. All immutable GAME/VEHICLES settings, physics/collider solver, driving, air/flight, pickup, score, failure and Game Over rendering methods compare unchanged. vehicle-audio.js and all existing assets are preserved byte-for-byte.
- Eighteen deterministic old/new driving, ramp jump, landing and Tesla flight comparisons: maximum sampled physics difference 0. Existing rotation/visible-viewport/DPR checks and failure regressions pass with no console errors.

## Packaging note

The package retains all existing dual-codec audio and is approximately 9.2 MB. The pre-existing README's 8 MB upload note is therefore already exceeded by the current audio-inclusive build; no audio was removed or recompressed for this task. Confirm the target Lens upload allowance before submission.
