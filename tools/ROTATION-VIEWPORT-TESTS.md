# Mobile rotation/visible-viewport fix

2026-10-17 — primary: C:/GitHub/snapchat-web-lens.

## Cause and fix

Portrait CSS gave #game a landscape-height box and a translateY(-50%) transform, while Phaser also centered the canvas. Landscape.sync used window dimensions rather than the visual viewport; the high-DPI writer could reapply display dimensions independently of the visible viewport. Mobile rotation/browser chrome could leave these paths out of step.

- Removed portrait sizing/translation/centering and Phaser auto-centering. Parent and canvas now have matching display bounds and zero margins/transforms in every orientation.
- A single viewport coordinator reads visualViewport width/height and offsetLeft/offsetTop, with document/window fallbacks; positions the parent and rotation overlay at the visible origin; synchronizes Phaser logical dimensions, renderer, cameras, pointer bounds and active-scene layouts.
- Window resize/orientationchange plus VisualViewport resize/scroll schedule one animation-frame refresh and bounded 100/300ms settling refreshes. Pending callbacks are canceled on new events; install is guarded and listeners/timers are removed on game destruction. No scale-resize subscription feeds back into the scheduler.
- Sharp rendering uses current gameSize logical dimensions for CSS and high-DPI backing size, and rejects stale renderer resize arguments. Safe-area changes re-layout active scenes even when dimensions do not change.

## Verification

Automated hidden Edge browser; mobile/touch and DPR emulation, not physical Safari/Snapchat hardware.

- Initial landscape at 844x390/DPR3; initial portrait at 390x844, then landscape at DPR2.
- Three landscape-primary -> portrait -> landscape-secondary -> portrait cycles; parent, canvas, logical renderer dimensions, all cameras, framebuffer size and input mapping checked after each transition. Portrait rotate message/pause preserved.
- Simulated VisualViewport offsets 10/24 with 824x350 visible bounds; fractional offsets 9.5/23.75 and 824.5x350.25 dimensions; toolbar restoration to 844x390. Canvas exactly matches its parent and visible bounds; framebuffer equals rounded logical dimensions times rendering density.
- Native touch: Garage/Play, pause Resume, and gas pedal remain aligned after an offset transition.
- Left/right safe-area swap updates HUD; repeated scene restart has stable listener counts; no continuing resize loop after settling.
- One orientation event with dimensions silently changing at 60ms and 210ms: 100ms and 300ms refreshes catch each change.
- Explicit stale portrait renderer.resize(390,844) after landscape is rejected in favor of current logical size. Missing VisualViewport falls back correctly.
- Existing responsive UI checks passed at 568x320, 667x275, 667x375, 844x390, 932x430 and 1280x720, including garage, pause, results, fuel freeze and Retry.
- Phone preview preset/safe-area/rotation checks and desktop resizing passed; portrait desktop now fills its viewport too.
- All 18 baseline physics comparisons passed with maximum sampled difference 0. Vehicle configs, colliders, solver, terrain shape, scoring, flight, physics and camera zoom are unchanged. No console errors.

Browser toolbar/visible-origin movement is injected through VisualViewport properties and events because headless Edge has no mobile browser chrome. Real phone/browser/Snapchat rotation remains a device-validation step.
