# Summit Sprint — Snapchat Web Lens

An original, landscape-first endless physics driving game built with Phaser 3 and Matter.js inspired from the mobile game Hill Climb Racing.

## Run locally

Serve this folder over HTTP, then open `index.html` on a phone in landscape orientation. Portrait phones show a rotate message and pause an active run. The canvas always fills the visible viewport, including portrait and browser-toolbar changes, without stretching or letterboxing. Opening HTML files directly may be blocked by browser file-security rules.

Open `preview.html` for a landscape phone preview with size presets, safe-area simulation, and a rotation control. The live game fills the available landscape viewport; the world camera uses 0.39 zoom (half the previous on-screen world size) while a separate 1x camera keeps the HUD and buttons readable. Pause opens a compact right-hand sliding list: Resume, Restart, Garage, Home. Resume also works by pressing Pause again or tapping outside the panel. The paused world remains visible; controls and gameplay/resource timers are blocked until resumed.

## Controls

- Hold the left half of the screen to brake/reverse; hold the right half to accelerate. Existing airborne flip directions are unchanged.
- A full rotation awards its flip bonus immediately, without waiting for landing.
- Only the Tesla Roadster supports powered flight: gas uses the front thruster, brake the rear, and both pedals provide balanced lift while airborne and powered.
- Reversing is allowed until the invisible rear course boundary.
- With fuel remaining, an optional Give Up button appears after five seconds below 1 m/s without meaningful forward progress (1 world metre). It clears when movement/progress resumes.
- With no fuel/energy, 1.5 seconds below 1 m/s with real terrain contact ends the run. Wheel spin and suspension/angular jitter do not prevent this; airborne time never advances it. Tiny speed noise from 1.0–1.1 m/s pauses the timer; speed above 1.1 resets it.
- A separate six-second zero-resource countdown runs silently in the background using active gameplay time and ends even a moving/airborne run if no pickup is collected. Pickup collection immediately resets both fuel-ending timers; pause and rotation stop the countdown.
- Flip recovery, off-course detection and both empty-resource timers run independently. If several failures mature together, the order is Off Course, Car Flipped, then Out of Fuel/Energy. Only real classified roof contact advances flip recovery; ordinary bumper pivots do not. The earlier 1.5s low-speed ending can still finish before a newly started flip timer has matured.
- Game Over freezes the existing car in the visible gameplay scene. Retry starts a fresh run; Home and Garage have separate buttons.
- The crown HUD records highest total score (distance plus bonuses), separately from best distance. Snapchat storage is mirrored/falls back to local storage under `summitSprint.highScore.v2`; the record starts fresh at 0 for this reset, then survives Retry, vehicle changes and page reloads. The old v1 record is no longer loaded; vehicle selection, best distance and other saves are untouched.
- Desktop test controls: A/Left and D/Right/Space.
- P / Esc toggles Pause. T while paused opens the tutorial Garage, just like the pause menu's Tutorial button.

## First drive and Garage

The main menu has Play and Tutorial. Both open Garage; choose a vehicle and press Play to begin the selected mode. Home/Esc in Garage returns to the main menu. Tutorials never open automatically, including for old in-progress tutorial saves.

Tutorial runs use the real vehicle and existing terrain, pickups, fuel, physics and audio. Instructions wait for actual acceleration, braking/reversing, pickup collection, both airborne rotation directions, and Pause/Resume. Tesla also teaches each airborne thruster and both together. Completed steps advance immediately with a brief text transition: they never pause physics, block held controls or wait for Next. Skip/K continues the same session immediately. The old tutorial save key is left untouched and is not used to auto-launch or resume tutorials.

Tutorial messages use one universal set of GAS, BRAKE and PAUSE instructions on every device. Labels are SKIP, NEXT and FINISH without keyboard hints. Tutorial text has no device-detection branch; desktop keyboard controls remain available and unchanged. The separate landscape/orientation detection is unaffected.

Each completed tutorial step plays an original, soft three-note "Summit Spark" chime, synthesized locally without new audio downloads. It uses the existing master volume/mute and is cancelled by pause, hiding, Game Over, restart or scene/vehicle changes. Skip and progress restoration do not award sounds; the final Pause/Resume lesson plays once after audio resumes. Vehicle engine profiles and their assets are unchanged.

Completing every instruction displays "Good Luck!" / "Your run begins now." once, with a 240ms fade-in, 950ms hold and 600ms fade-out. This responsive UI-only popup has no input blocker, pause, flash or camera change; the same run continues underneath. Skip/ordinary starts do not show it. Resize preserves the existing animation; Game Over or leaving the run clears it.

During active instructions only, upside-down terrain contact and the existing five-second stuck timeout rescue the same car to the nearest clear terrain footprint near its current X (at most 240 world pixels away). Its wheels/joints are restored at normal rest travel and unsafe motion/contact warm starts are cleared. A 1.2-second gameplay cooldown prevents duplicate rescues. Fuel, earned score, selected vehicle, current instruction, completed lessons and distance-zero behavior are preserved; no level restart, pause or result screen is involved. Airborne rotations are not interrupted. Normal challenge flip failure and stuck/Give Up behavior return immediately after instructions end. The separate tutorial empty-fuel restart remains unchanged.

Distance remains zero during instructions; legitimate bonus scores and saved highscores still count. While instructions are active, empty fuel automatically restarts the level instead of showing Game Over. Fresh vehicle/terrain/resource state is created, while completed lessons, the current unfinished lesson, partial action progress and already-earned bonuses are carried through a guarded scene-restart snapshot. Dismissed Tesla startup guidance stays dismissed. Manual Retry/Restart still starts a fresh guided run. Completion changes only the distance origin (not the terrain origin), refills fuel once, and continues the same car/session without resetting poses, velocity or bonuses. After completion, normal fuel-ending/Game Over rules and normal restarts apply.

Each new Tesla run shows its airborne-thruster description in the same responsive overlay used by the guide. Gas/Brake driving input dismisses it; menu taps, resizing and elapsed time do not. Other vehicles never show it. The description has no effect on powered thrust or controls.

Garage is a silent horizontal carousel. Tap side arrows, use Left/Right, swipe horizontally, or tap a partially visible adjacent card. Arrows disable at the ends (no wrap). Selection saves through the existing selection system without starting audio. Hover, focus, swipe, selection and display never start vehicle previews, for any vehicle. Garage entry/exit immediately disconnects any existing preview, including one still loading. Engine audio begins only when Play starts gameplay; normal engine profiles, pause/resume, mute, restart and switching behavior are unchanged. The centred card shows the correct model and FUEL/ENERGY theme; Enter/Play starts that selection. Existing vehicle definitions and save keys are unchanged.

## Web Lens packaging

The upload must contain these files at its root:

- `index.html`
- `onboarding.js`
- `live-guide.js`
- `preview.html` (optional local phone-preview interface)
- `phaser.min.js`
- `snap-api.js`
- `vehicle-audio.js` and the existing packaged `assets/audio/` manifests/codecs
- `assets/summit-gt-body.png`
- `assets/summit-gt-wheel.png`
- `assets/roadster-body.png`
- `assets/trail-scout-body.png`
- `assets/pink-racer-body.png`
- `assets/golden-hotrod-body.png`

Do not use PowerShell `Compress-Archive` for the final Lens package because it may store Windows backslashes in ZIP entry names. Run `node tools/pack.mjs` to create `summit-sprint-web-lens.zip` with specification-compliant forward slashes.

Current Snap limits: ZIP no larger than 8 MB and `index.html` no larger than 1 MB.

## Snap setup

Create a leaderboard with the ID `distance` in My Lenses. The game checks API support at runtime and remains playable if leaderboards or persistent storage are unavailable.

## Adding a vehicle

Clone the `summitGT` entry in `VEHICLES` inside `index.html`, change its physical and visual values, then pass the new entry to `VehicleFactory.create()`.

## Lightweight original art sources

Use original commissioned art or assets with an explicit commercial-use license. Good starting points include Kenney, OpenGameArt, and itch.io asset packs. Verify every asset's individual license, retain attribution records when required, remove unused frames, and export small WebP/PNG atlases. Do not use Hill Climb Racing names, logos, characters, vehicles, screenshots, audio, or extracted assets.
