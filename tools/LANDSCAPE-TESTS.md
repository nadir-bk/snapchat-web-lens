# Responsive landscape verification

Implemented 2026-10-17 in the current primary repository, C:/GitHub/snapchat-web-lens.

## Presentation changes

- Landscape canvas fills its host using Phaser RESIZE, without CSS scaling, cropping, or aspect distortion. Desktop portrait windows receive a 16:9 viewport.
- World camera zoom is 0.78; independent interface camera remains 1.0. Follow uses a 30%-across safe-area anchor with velocity look-ahead and vertical framing. Background/terrain streaming cover the larger visible world without modifying terrain shape or collision samples.
- Safe-area-aware welcome, paged garage, HUD, controls, pause menu and result panel. Corner buttons remain touch-sized. Mobile portrait displays a rotate message and pauses the run without consuming fuel; returning preserves a pre-existing user pause.
- Phone preview provides 16:9 and wider presets, safe-area simulation, rotation without reloading the run, and a canvas sized directly to the viewport, not transform-scaled.

## Automated browser checks

Headless Microsoft Edge, desktop and mobile/touch emulation; not a physical Snapchat device.

- 568x320, 667x275, 667x375, 844x390, 932x430 and 1280x720: welcome, all garage pages, pause/resume, Game Over/retry, button bounds, canvas aspect and DPR-2 backing resolution passed. Notch insets simulated at 44px sides and 12px bottom.
- Mobile portrait/landscape rotation: rotate notice, physics/fuel pause, resume and preservation of explicit user pause passed.
- Native mouse and touch inputs: all five garage vehicles select and start exactly one assembly, show the correct resource label, drive at high speed and return to Garage from pause.
- Preview default 667x375 and rotation preserve the live scene. Desktop resizing at 1920x1080, 3440x1440, 960x540, 600x900 and 1280x720 passed; ultrawide terrain/background coverage complete.
- 18 deterministic comparisons against the pre-change build: all five cars on fast flat driving, ramp jump and hard landing; Tesla balanced/front/rear flight. Maximum difference in sampled positions, velocities, angles and angular velocities: **0**. No console errors or air-only traction. Wheel guidance unchanged.
- Configs, collider factory, Matter/wheel solver, suspension, traction, flight, terrain shape, visual pose interpolation, scoring and fail-state methods compared directly with baseline and remain unchanged.
- Camera during natural ramp jump: car center remained x=188..264, y=114..265 on 844x390. Balanced powered flight: x=250..253, y=113..254. Neither left the visible viewport; no console errors.

Actual phone/Snapchat integration and subjective touch feel still require device validation.
