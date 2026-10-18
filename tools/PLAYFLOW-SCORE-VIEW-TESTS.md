# Stop/stuck rules, wider view, in-scene results and high score

2026-10-17. Primary repository: C:/GitHub/snapchat-web-lens.

## Changes

- Every car uses whole-assembly mass-weighted linear speed, converted from Matter velocity to world m/s. Empty-resource Game Over counts 1500ms below 1m/s with current terrain contact; no wheel/chassis angular-speed gates. Speed noise in 1.0–1.1m/s pauses accumulation, >1.1 resets it. Missing contact never advances or finishes the timer; gaps >=100ms discard it.
- Fueled cars offer Give Up after the existing 5000ms stuck delay below 1m/s without 1 world metre of forward progress. Movement/progress resets the candidate. Airborne and empty-resource runs cannot display Give Up.
- World zoom 0.78 -> 0.39 exactly. Interface zoom remains 1; artwork, colliders, force/vehicle configs and terrain samples are unchanged. Streaming uses actual visible logical-world bounds plus near-car buffers, with pruning at both ends. Soil artwork extends vertically without extending/altering collision geometry. Coverage updates immediately on resize, including while paused. Look-ahead is converted from screen to world units.
- Game Over is a compact translucent right-hand overlay in the same active Drive scene, leaving the car/world visible. Finished bodies are static with cleared velocity/forces; vehicle input is neutral. Explicit Retry, Home and Garage buttons work; Home passes an explicit welcome view to avoid reused Garage scene data.
- A distinct `summitSprint.highScore.v1` record tracks total distance score plus all flip/airtime bonuses. Crown HUD updates immediately. Existing best-distance and leaderboard protocol remains unchanged. Local storage mirrors/falls back to Snapchat storage; startup merges maxima without lowering a late cloud record. Cloud writes are serialized/coalesced and flushed on Game Over/page hide. High-score subscriptions are removed on scene shutdown.
- Settling viewport refreshes skip recreating menu buttons when dimensions/insets are unchanged, avoiding destroying a pressed button between touch-down and touch-up.

## Tests

Hidden Edge with desktop/mobile/touch emulation; no physical Snapchat device.

- All 5 vehicles: controlled 0.8/0.9m/s drift with spinning wheels/chassis, threshold jitter, >1.1m/s movement reset, prolonged airtime reset, 1.5s grounded debounce, static freeze with zero subsequent drift and native Retry.
- Fueled 5s stuck delay and reset on meaningful forward progress/speed; no airborne prompt.
- 11 real-solver exhausted-resource cases: all 5 cars resting flat, tiny incline, downhill rolling, reverse momentum, braking, zero-fuel gas/brake air controls. Resting/incline cases finish about 1.65s after fixture start, braking 1.8s; moving/airborne cases remain alive. No creep even on direct post-Game-Over solver steps.
- Total-score sample: 37 distance +19 previous bonus +1000 flips +14 airtime =1070. HUD/local record updates during awards. Record persists across native Retry/Home/Garage, vehicle switching and page reload.
- 5 isolated storage tests: delayed higher-cloud restore, local/cloud maximum reconciliation, immediate subscribers, serialized writes, unavailable local storage, cloud failure/local fallback, invalid records and non-supported bridge.
- Native touch garage selection/Play/pause/Garage and high-speed driving for all 5 cars. Camera remains visible; same maximum speeds as before.
- 568x320 and 844x390 retain 5 terrain chunks; 1920x1080 uses 8, 3440x1440 uses 12, shrinking to 667x275 returns to 5. Entire visible ground/soil covered; each chunk retains the same 120 physical trapezoids.
- Existing six-size UI, mobile rotation/visible-origin/DPR, desktop/phone-preview checks passed. Result controls remain within safe-area bounds.
- 18 deterministic baseline comparisons (5 cars driving/jumping/landing +3 Tesla flight cases): maximum sampled physical position/velocity/angle difference 0. Vehicle settings, collider factory, Matter solver, terrain shape and collision-strip construction compared unchanged.
- No console errors or invalid physics values.

Real Snapchat storage/leaderboard integration still needs validation inside Snapchat; storage contracts were tested with mocks and browser fallback.
