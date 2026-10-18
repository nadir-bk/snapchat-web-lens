# Vehicle-specific fit and flight verification

## Changes

- Trail Scout: body/collider local Y offset -10 px. Physical COM, mass/inertia, wheel coordinates, spring mounts and travel unchanged. Collision-region classification accounts for the shifted shape.
- Pink Racer: visual-only Y offset -4 px.
- GTR Racer: visual-only Y offset -2 px, clearing the small front-hub intrusion at full compression.
- Tesla Roadster: no fit adjustment required; explicit `canFly: true`.
- Golden Hot Rod: signed axle positions -60.25 / +65.25 px (125.5 px wheelbase) measured against the artwork openings. One shared axle accessor drives wheel bodies, constraints, springs, garage previews, interpolated visuals and struts. Visual-only Y offset -4 px.
- Flight defaults to disabled. Capability is checked before thrust blend, force, additional fuel consumption and exhaust drawing. No name/color/texture-based detection.
- No engine, speed, gravity, spring/damper/travel, wheel mass/radius, terrain, flip, fuel capacity or scoring parameters changed.

## Tests

- Ten mouse/touch garage-and-Play cases: all five cars at 1280x720/DPR2 and 390x844/DPR3. Correct model and resource theme, one chassis/two wheels, transparent textures, unchanged masses; no console errors.
- Forty simulated driving scenarios: each car on flat acceleration, reversing, hills, hard landing, cliff takeoff, gas air rotation, brake air rotation and dual-pedal input. No invalid physics values, airborne traction or thrust after empty fuel.
- Six baseline driving comparisons (GTR/Tesla/Pink on flat ground and hills) have identical physics sample trajectories. Jeep airborne comparison is identical, confirming its COM and suspension frame were not shifted.
- All five cars: full nominal suspension envelope, four chassis orientations including upside-down, wheel/visual and collider alignment. Central wheel hubs remain unobstructed by opaque body pixels across travel. Outer tread may naturally tuck behind the fender at compression; this is intentional visual occlusion, not wheel motion through the body.
- Roof, underside and bumper contact-region classification tested after collider offset.
- Explicit capability tests: only Tesla produces force, exhaust or additional flight fuel use; changing a non-flight car's display name to Tesla Roadster does not enable flight.
- Zero-fuel thrust shutdown and both air-control directions tested for every car. Restart restores each car's independent configuration with one assembly.

Tests use fixed-step simulation and controlled setup fixtures; mobile tests are browser viewport/touch emulation, not an actual Snapchat device session.
