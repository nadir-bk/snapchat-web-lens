# Zero-fuel resting and Game Over verification

## Change

The old stop check used a 2 px position anchor, so accumulated incline drift could reset it indefinitely. That anchor is removed.

- Rest begins below 0.15 m/s total mass-weighted assembly linear speed. Matter's normalized velocity getters are converted using 60 Hz and 10 world px/metre, independent of the slowed distance display.
- Rest-entry angular thresholds: chassis 0.06 rad/sec, either wheel 0.12 rad/sec.
- Resume/reset thresholds: linear 0.20 m/s, chassis 0.10 rad/sec, wheel 0.20 rad/sec. This hysteresis prevents tiny linear/angular jitter from resetting an already-resting candidate.
- Delay: 1500 ms while genuinely supported. Live terrain collision pairs, not grace state, gate accumulation and completion.
- A missing-contact gap pauses accumulation and cannot finish the run; 100 ms of lost real support discards the candidate. This tolerates a single contact-chatter tick without treating a genuine airborne apex as stopped.
- Fuel refill clears the resting candidate. No active driving, braking, flight, flipping, suspension or resource values changed.
- On any Game Over, vehicle input returns neutral while scene input remains enabled for Retry/Home. Physics is paused, thrusters cleared, velocities/forces zeroed, and only the finished vehicle's three bodies become static in place. Restart creates fresh dynamic bodies.

## Results

- Fifteen controlled threshold checks: 0.14 m/s drift exceeding the former 2 px anchor; linear/angular/wheel jitter; clear forward/reverse/vertical motion; wheel/chassis spin; two-dimensional speed magnitude; world-vs-display units; genuine airtime/apex; contact chatter; refill; 30/60/90/120 Hz timing.
- Eleven real-solver scenarios: all five cars on flat ground, tiny incline, noticeable downhill movement, reverse rolling, empty-fuel braking, and both empty-fuel airborne controls. Grounded resting vehicles ended after settling plus 1.5 s. Rolling/airborne vehicles stayed alive.
- After Game Over, all finished bodies remained exactly in place across 120 forced physics steps, with zero velocity, neutral vehicle input and no flames. All five models restarted with full fuel, dynamic bodies, original mass, one assembly and a fresh stop timer.
- Original roof-recovery, off-course and Give Up endings tested. Actual Retry mouse clicks still work after each ending.
- Twenty baseline comparisons across all five cars: flat acceleration, hills and both airborne input directions produced identical physics samples before Game Over. Vehicle definitions, power/non-powered controls, scores, terrain and other fail rules remain unchanged.
- No console errors or invalid physics values. Tests use controlled browser physics fixtures and mobile-sized browser emulation, not a real Snapchat-device run.
