# Summit Sprint — Snapchat Web Lens

An original, portrait-first endless physics driving game built with Phaser 3 and Matter.js.

## Run locally

Serve this folder over HTTP, then open it on a phone in portrait orientation. Opening `index.html` directly may be blocked by browser file-security rules.

## Controls

- Hold the left half of the screen to brake/reverse, or rotate counter-clockwise in the air.
- Hold the right half to accelerate, or rotate clockwise in the air.
- Land a complete front flip or backflip for 500 bonus points per rotation.
- Reversing is allowed until the invisible rear course boundary.
- If the car remains stationary for five seconds, an optional Give Up button appears.
- Desktop test controls: A/Left and D/Right/Space.

## Web Lens packaging

The upload must contain these files at its root:

- `index.html`
- `phaser.min.js`
- `snap-api.js`
- `assets/summit-gt-body.png`
- `assets/summit-gt-wheel.png`

Do not use PowerShell `Compress-Archive` for the final Lens package because it may store Windows backslashes in ZIP entry names. Run `node tools/pack.mjs` to create `summit-sprint-web-lens.zip` with specification-compliant forward slashes.

Current Snap limits: ZIP no larger than 8 MB and `index.html` no larger than 1 MB.

## Snap setup

Create a leaderboard with the ID `distance` in My Lenses. The game checks API support at runtime and remains playable if leaderboards or persistent storage are unavailable.

## Adding a vehicle

Clone the `summitGT` entry in `VEHICLES` inside `index.html`, change its physical and visual values, then pass the new entry to `VehicleFactory.create()`.

## Lightweight original art sources

Use original commissioned art or assets with an explicit commercial-use license. Good starting points include Kenney, OpenGameArt, and itch.io asset packs. Verify every asset's individual license, retain attribution records when required, remove unused frames, and export small WebP/PNG atlases. Do not use Hill Climb Racing names, logos, characters, vehicles, screenshots, audio, or extracted assets.
