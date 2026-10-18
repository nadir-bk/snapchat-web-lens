# Summit Sprint — Snapchat Web Lens

An original, landscape-first endless physics driving game built with Phaser 3 and Matter.js.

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
- The crown HUD records highest total score (distance plus bonuses), separately from best distance. Snapchat storage is mirrored/falls back to local storage under `summitSprint.highScore.v1`; the record survives Retry, vehicle changes and page reloads.
- Desktop test controls: A/Left and D/Right/Space.

## Web Lens packaging

The upload must contain these files at its root:

- `index.html`
- `preview.html` (optional local phone-preview interface)
- `phaser.min.js`
- `snap-api.js`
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
