# Touch wording and active-tutorial recovery

Tested 2026-10-22 using isolated headless Edge and the project's actual Phaser/Matter runtime. Physical-device/Snapchat testing remains a separate manual validation.

## Scope

- Shared the landscape gate's existing UA / coarse-pointer / `phonePreview` predicate with tutorial text rendering. Mobile replaces only acceleration, braking, pause and keyboard-hinted button labels; desktop strings, button dimensions, input and progression are unchanged. Detection is fresh on every guide layout, so resizing and rotation do not leave stale wording.
- Active tutorial upside-down terrain contact and the existing stuck timer invoke a discrete, cooldown-guarded upright rescue. The same body/joint assembly is placed on the nearest clear sampled terrain footprint within 240 px, with ordinary rest suspension geometry, 2 px initial clearance, zero unsafe velocity/forces and cleared obsolete contact/warm-start state. No car/terrain recreation, pause or Game Over overlay occurs. Airborne rotations remain available.
- Preserve vehicle/configuration, fuel, completed/current lessons and partial action progress, earned score/flip/airtime totals, and distance zero. Synchronize flip/visual trackers without awarding rescue rotation. Normal gameplay and the tutorial's independent empty-fuel restart path are unchanged.

## Automated results

`tutorial-safety-test.mjs` verifies:

- Narrow desktop still shows original keyboard copy; wide touch layout has no key hints, proving detection is not based on size alone.
- Repeated portrait/landscape resize, coarse-pointer removal/restoration and explicit phone-preview mode update wording correctly.
- Forty actual roof-contact cases: all five vehicles at eight flat, gradual, ramp, crest and landing positions. Same vehicle/terrain identities and tutorial snapshot; exact fuel/score preservation; nearby upright placement; zero retained velocity/force; no terrain overlap; cooldown; stable settling; no Game Over or pause.
- Stuck rescue with hidden Give Up prompt; airborne rotation is not interrupted; tutorial zero-fuel restart remains operative; normal post-tutorial flip Game Over is restored.
- No browser console exceptions.

`continuous-tutorial-test.mjs` passes all 99 fuel restart/progress tests and all five actual-physics guided runs. Normal-driving comparisons cover 18 previous-build trajectories (all vehicles' acceleration, jumps/landings and Tesla flight); maximum sampled trajectory difference is zero. The 26 Tesla/GTR normal failure-priority tests also pass.

Only source files, cache version, documentation/tests and the rebuilt ZIP are updated. All existing audio files/logic, art, physics tuning, controls, vehicle definitions and resource/reward values are retained.
