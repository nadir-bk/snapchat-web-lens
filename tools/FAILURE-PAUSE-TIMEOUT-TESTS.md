# Independent failures, pause side menu and empty-resource failsafe

2026-10-18 — C:/GitHub/snapchat-web-lens.

## Fixes

- checkFailStates no longer returns from its fuel-zero branch. It updates roof recovery, low-speed exhaustion and six-second exhaustion candidates independently, then selects exactly one reason: OFF COURSE > CAR FLIPPED > OUT OF FUEL/ENERGY. Already-ended or paused/rotation-blocked scenes do not advance timers or end again.
- The roof timer is independent of fuel. Its existing 2200ms recovery duration and 180ms stable-roof debounce remain unchanged. A current contact in the classified roof region is now required to advance it; grace-only roof state and ordinary near-vertical bumper contact cannot expire it. Handling contact classification, air controls, collision bodies and bumper recovery remain unchanged.
- The existing grounded sub-1m/s/1500ms fuel ending remains active. If it expires before a newly started 2200ms roof timer, it may end the run first; priorities select among failures ready on the same frame, not unexpired future failures.
- Zero fuel starts a separate 6000ms active-frame-time countdown, unaffected by movement/contact/wheel spin. It is not a browser timeout. First-zero detection starts at 6.0s; subsequent active frame deltas advance it, independent of the existing 50ms fuel/physics UI clamp. Pause/rotation stop it. Real pickup collection immediately resets both empty-resource timers and hides the steady countdown. Scene shutdown/new run clears its state.
- Pause is a 240–300px right-hand panel below the pause button, opening over 170ms with four vertical rows, separators and a light 18% dim. Tested rows are at least 44px tall. Pause remains accessible above the panel/dim. Resume, Pause again and outside tap all resume; interactive shielding and the existing release latch prevent touches leaking into driving. Physics/resource/score/gameplay timers stop. Tween targets/listeners are cleaned on resize/shutdown; Retry/Restart/Garage/Home reset state.
- Existing centered Game Over overlay design, camera zoom, assets, resource capacity/burn/placement, score, terrain, vehicle settings and physics remain unchanged.

## Verification

Hidden Edge with emulated phone sizes/touch; physical Snapchat device testing remains separate.

- 26 controlled Tesla/GTR cases: flipped with fuel, flipped with no fuel while not meeting the early-stop condition, fuel becoming zero mid-flip (timer increases rather than resets), last-second recovery, slow exhausted rolling, refuel cancellation, off-course at both fuel levels, simultaneous readiness of all three fuel/flip/off-course conditions, front/rear bumper pivots and grace-only roof state. Single endGame invocation asserted; timers update even when a higher-priority failure wins.
- Eight actual Matter roof-contact cases across Tesla/GTR: fueled upside-down cars reach CAR FLIPPED after approximately 2.383s including debounce; fuel emptied after 1.6s of roof recovery still reaches CAR FLIPPED without resetting; recovery at 2.1s prevents failure. Empty stationary roof cars retain the earlier low-speed ending at approximately 1.517s while their roof timers demonstrably continue advancing.
- All five vehicles pass the 6.0s airborne/moving failsafe, no premature expiry at 5.9s, exactly one active-scene result, static finished bodies, and the earlier 1.5s low-speed rule.
- Pause side panel checked at 568x320, 667x275, 844x390, 932x430 and 1280x720 with safe-area insets. Native touch tests cover Resume, Pause toggle, outside dismissal, held second-pedal blocking, selected-car Restart, Garage and Home. Fuel, physics clock, body positions, score, airtime and both fuel-ending clocks remain unchanged while paused.
- Refueling at 3.5s resets instantly; re-exhaustion gets a fresh six seconds. Pause and rotation exclude time; large active deltas and the exact 5999ms/6000ms boundary are tested.
- Eighteen deterministic baseline driving/jump/landing/flight comparisons and existing responsive UI/rotation/preview checks are run after the change. Physics constants, collider factory, collision strips, solver, controls, scoring and Game Over rendering compared unchanged (except the requested immediate fuel-timer resets on pickup).

Browser extension interference encountered during testing was isolated using a clean headless profile; no game/physics changes were made to accommodate it.
