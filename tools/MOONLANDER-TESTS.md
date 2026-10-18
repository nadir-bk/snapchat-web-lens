# Tesla dual-thruster verification

## Controls and tuning

- Tesla only (`canFly`). Gas powers the front emitter and generates natural nose-up torque; brake powers the rear and generates nose-down torque. Both provide equal lift forces, centered around the physical chassis COM.
- Emitter positions are COM-local X +32 / -32 px, Y +13 px. Force application and flame exits share the same coordinates.
- Startup ramp: 0.30 seconds. Existing pair-force cap 0.030, weight multiplier 1.9 and thrust-only upward-speed limit 9 unchanged. Each individual jet supplies half the full pair force.
- Single-jet spin is tapered from 75% of 0.06 rad/base-frame up to that limit. It reduces only spin-adding force; there is no angular-velocity clamp, and the opposite jet remains available for braking rotation. Balanced jets do not add regular air-control torque.
- Extra fuel: 4.1 units/sec single (exactly half the former 8.2), 6.15 units/sec paired (1.5x single). Charged once per physics update; normal driving consumption remains 2.05 units/sec.
- Live solved collision pairs gate eligibility: either wheel, chassis underside, roof, bumper or compound chassis part prevents thrust. Contact grace is not consulted. The completed contact manifold resets thrust and flames before the next render/physics step. Spawn waits for the first solved frame.
- Empty fuel disables powered forces/flames and retains original non-powered airborne flip controls. Other cars remain unable to fly.
- Flames: dark-blue edge, electric-blue outer layer, icy-cyan inner layer and white core. Steady emitter-attached geometry, with size derived from actual force; no flashing.

## Verification

- 22 fixed-step solver scenarios: all grounded pedal combinations; rear-wheel-only, front-wheel-only, roof, underside and bumper support; individual/paired airtime; sustained spin in both directions; balanced ascent; actual touchdown; zero-fuel flips; exhaustion; 30/60/90/120 Hz rendering with 60 Hz physics.
- Every real support frame has zero stored thrust and no visible flames. Grounded controls consume only normal fuel.
- Force/torque unit tests verify front negative torque, rear positive torque, equal paired forces with near-zero chassis torque, exact emitter/force/flame alignment, and single-to-paired transition balance.
- Extra fuel measured at 30/60/90/120 physics updates/sec: 4.1 single, 6.15 paired over one second (floating point tolerance only). Startup blends also match at equal elapsed time.
- At 30/60/90/120 Hz rendering: paired flight plus normal consumption totals 8.2 units over one second, with identical simulated flight poses.
- Both angular limit directions, counter-thrust availability, no angular-velocity overwriting, no stacked air torque, grace-only eligibility and initial unsolved-frame blocking tested.
- Twenty baseline comparisons: flat acceleration, hills, hard landing and both airborne flip inputs for GTR Racer, Trail Scout, Pink Racer and Golden Hot Rod. Physics samples identical to previous release.
- All five garage cars checked on desktop and mobile-sized screens with mouse/touch. Existing scoring, flipped award text, terrain, vehicle geometry/configs and normal air-control method unchanged.
- Three powered-flight restarts verify reset fuel, zero force/blends, unsolved-contact guard, one car assembly and unchanged afterupdate-listener count.
- No console errors or invalid physics values in these tests. Browser mobile emulation is not a real Snapchat-device test.
