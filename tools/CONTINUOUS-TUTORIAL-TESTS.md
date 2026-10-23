# Continuous tutorial verification

2026-10-22; isolated headless Edge, local Phaser/Matter, landscape 844×390 at DPR 2. Physical-phone/Snapchat validation remains a separate manual check.

Changes are restricted to tutorial progression, a tutorial-only empty-resource level restart, and documentation/cache-version/packaging updates. Existing instruction strings, controls, vehicle configuration, physics, terrain, audio and reward formulas are unchanged.

- Completed lessons immediately enter the next lesson with a 140ms text-only transition. No world pause/resume, input-release latch, vehicle mutation or gameplay-clock hold occurs on completion. Player-initiated Pause and portrait blocking still work normally.
- Empty fuel during an unfinished tutorial queues one level restart. A versioned, vehicle-validated snapshot restores a contiguous completed prefix, current step, partial action hold, dismissed Tesla message and final-refill guard. Earned bonus/flip/airtime totals carry forward; incomplete rotations/airtime reset with the fresh vehicle. No completed-step reward is replayed.
- Fresh scene initialization and existing shutdown cleanup recreate vehicle/terrain/fuel and remove old input listeners, overlay and instruction tweens. Distance remains zero. Tutorial completion preserves the normal same-session distance-origin transition and exactly-once final refill, then ordinary zero-fuel rules apply again.

## Browser tests

`continuous-tutorial-test.mjs`:

- 99 empty-fuel restarts: three repeats at each of six lessons for GTR, Trail Scout, Pink Racer and Hot Rod, plus nine Tesla lessons. Verified one queued restart, fresh body/terrain identities, full resource, exact unfinished step and completed-prefix preservation, partial hold preservation, no replayed Tesla notice, no duplicate overlay/listeners, no Game Over, no lost or duplicated earned points and no premature final-refill flag.
- Nine direct Tesla step completions verified unchanged body poses/velocities, held-control latch, world-enabled state and clock, with immediate index advancement. Only final completion refills; repeated finish/next/layout cannot refill again. Distance begins afterward and normal empty-fuel Game Over is restored.
- All five actual-physics tutorial runs completed naturally on unchanged terrain without Next calls, automatic pauses or input release. Fuel collection, acceleration, braking and natural airborne rotations succeeded; Tesla front/rear/both thrusters succeeded. No mocked poses, forces, collision contacts or scripted jumps were used for these full runs.
- `continuous-tutorial-edge.mjs` additionally verifies depletion caused by the real update consumption path, player-Pause preservation, resize/progress preservation, post-tutorial normal Game Over, and exact equality of every tutorial/Tesla instruction string against the inspected baseline.
- Normal-driving regression: 18 previous-build physical trajectory comparisons, including all vehicles' acceleration, jumps/landings and Tesla flight, plus the 26 Tesla/GTR failure-priority cases.

Raw results are saved in the isolated staging directory as `continuous-tutorial-results.json`, `landscape-physics-summary.json` and the failure test report.
