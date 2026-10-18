# Natural jump regression checks

Run from the project root with Node 22+ and a dedicated Chromium/Edge test
browser exposing its local debugging endpoint on port 9228.

1. Start the local server: `node tools/serve.mjs` (port 4178).
2. Open `http://127.0.0.1:4178/` in that test browser.
3. Run `node tools/scenario-test.mjs index.html`.
4. Run `node tools/natural-jump-check.mjs` (29 checks).
5. Run `node tools/lifecycle-check.mjs` (8 checks).

The scenario suite uses the actual unchanged hill at world X 14850, with known
initial approach speeds to compare slow/fast takeoff and isolate flip handling.
It also drives the normal production terrain from rest for 2200 physics steps.
Flat-ground acceleration, idle, and hard-drop tests use a flat test fixture only;
the production terrain function is never changed. Setup velocities and body
placement occur only before each test, never during takeoff or driving.

The render-rate comparison creates fresh identical car primitives and a single
flat floor, removing boot warm-start and terrain-generation ordering as sources
of numerical noise. It runs 240 real Matter steps at 30/60/90/120 render FPS and
checks both force-call counts and matching positions/velocities.

Generated JSON reports and screenshots stay local and are excluded from the Web
Lens ZIP. `node tools/pack.mjs` packages only the game and its existing assets.
