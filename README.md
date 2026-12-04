# Halloween Sprint — Snapchat Web Lens

## Web Lens-safe Phaser runtime

The game loads local `phaser.web-lens.min.js` (Phaser 3.90.0), with legacy capture detection, Video game objects/factories/creators, VideoFile loading, video capability detection, video events and video-only renderer texture methods removed. The full upstream MIT notice is embedded in the safe runtime. Audio playback, Canvas/WebGL rendering and Matter remain enabled.

The original `phaser.min.js` is retained only as a version-pinned development build input and is excluded from production. Rebuild with `node tools/build-web-lens-phaser.mjs`; the development builder requires Node's bundled Acorn parser and rejects a different upstream input hash. It removes actual syntax/modules and prunes their exclusive dependencies, rather than renaming APIs. Build metadata (`.build.json`) is development-only.

`tools/pack.mjs` scans every allowlisted production file for forbidden capture APIs and media-device access before writing an archive, and fails on any match. Preview and build tools are not deployed. Rebuild using `node tools/pack.mjs`.

An original endless physics driving game built with Phaser 3 and Matter.js, presented as fake landscape inside a portrait phone.

## Run locally

The server and packer resolve this project from their own script location, not
the terminal's current directory. To run the primary repository from any folder:

```powershell
node C:\GitHub\snapchat-web-lens\tools\serve.mjs
```

Open `http://127.0.0.1:4178/` (or `/preview.html`). The server prints its source
folder and disables caching so old artwork/theme files cannot hide updates.
Rebuild with `node C:\GitHub\snapchat-web-lens\tools\pack.mjs`; the default ZIP
is written to that same project. Optional `--output <zip-path>` changes only the
output location. Every packaged file is copied verbatim from primary runtime
source; images, theme code and audio manifests are never transformed for ZIP only.
The optimized body PNGs and Halloween renderer are the normal local-game assets.

Serve this folder over HTTP, then open `index.html` on a phone. An upright, physical-viewport intro immediately shows **HALLOWEEN SPRINT** and **TURN PHONE LEFT** while a local SVG phone rotates 90° counterclockwise. The normal sequence lasts about 3.5 seconds (fade in, turn, hold, fade out). The game loads behind it; a painted Welcome frame must be ready before the final fade so slow loading never reveals a blank canvas. Reduced-motion mode uses a static left-rotated icon. The intro plays once per page load, uses no save data, and never reappears on rotation, resizing, Home, Garage or Restart. There is no orientation warning or orientation-based pause/block after the intro.

Intro capture handlers and the Phaser input gates prevent menu interaction/audio startup while it is visible. Fingers, mouse buttons or keys held across its end must be released before a fresh gesture is accepted; release events cannot activate an underlying button. The intro itself is silent. The physical wrapper follows the visual viewport, including toolbar changes, safe areas and offsets. Opening HTML files directly may be blocked by browser file-security rules.

Open `preview.html` for a portrait phone preview with size presets, safe-area simulation, and a rotation control. Phaser always renders a landscape logical frame: width is the longer physical dimension and height is the shorter. The original landscape world and UI cameras both retain zero rotation; world zoom remains 0.39. Their combined canvas is rotated 90° clockwise by its wrapper. The complete landscape interface, including text, turns sideways with the world: forward travels down and gravity points left. The wrapper uses a centered uniform contain scale only when necessary, never a stretch, crop or reflection. On a portrait viewport the swapped dimensions fit exactly at 1×. Matter coordinates, gravity, geometry, vehicle stats, terrain generation and gameplay remain unchanged.

Every pointer is inverse-rotated into landscape logical coordinates before Phaser processes it. Mouse, touch, simultaneous pedals, Garage hit testing, swipes and tutorial highlights therefore share the same coordinate system as the rendered landscape UI. Safe-area insets are inverse-rotated too; physical top protects logical left. Visible-viewport offsets and letterbox bounds are included. High-DPI rendering sizes the landscape framebuffer, independently of the physical wrapper. Only the presentation synchronizer resizes Phaser; automatic parent-based resizing is disabled to avoid accidentally returning to a portrait canvas.

Pause retains the landscape right-hand sliding list: Resume, Restart, Garage, Home. Resume also works by pressing Pause again or tapping outside the panel. The paused world remains visible; controls and gameplay/resource timers are blocked until resumed.

## Controls

- Hold the original landscape left half to BRAKE/reverse and right half for GAS. After clockwise presentation these become the upper and lower portions of the phone, respectively; visible pedals rotate with those regions. All pointers are mapped back before hit testing. Airborne flip directions and desktop keyboard controls are unchanged. Both regions support simultaneous touch for Tesla's balanced thrust.
- A full rotation awards its flip bonus immediately, without waiting for landing.
- Only the Tesla Roadster supports powered flight: gas uses the front thruster, brake the rear, and both pedals provide balanced lift while airborne and powered.
- Reversing is allowed until the invisible rear course boundary.
- With fuel remaining, an optional Give Up button appears after five seconds below 1 m/s without meaningful forward progress (1 world metre). It clears when movement/progress resumes.
- With no fuel/energy, 1.5 seconds below 1 m/s with real terrain contact ends the run. Wheel spin and suspension/angular jitter do not prevent this; airborne time never advances it. Tiny speed noise from 1.0–1.1 m/s pauses the timer; speed above 1.1 resets it.
- A separate six-second zero-resource countdown runs silently in the background using active gameplay time and ends even a moving/airborne run if no pickup is collected. Pickup collection immediately resets both fuel-ending timers; Pause stops the countdown, but device orientation never does.
- Flip recovery, off-course detection and both empty-resource timers run independently. If several failures mature together, the order is Off Course, Car Flipped, then Out of Fuel/Energy. Only real classified roof contact advances flip recovery; ordinary bumper pivots do not. The earlier 1.5s low-speed ending can still finish before a newly started flip timer has matured.
- Game Over freezes the existing car in the visible gameplay scene. Retry starts a fresh run; Home and Garage have separate buttons.
- The crown shows the private total-score personal best (distance plus bonuses), restored and saved through Snapchat storage under `personalBestScoreV1`. It is never cleared at startup and survives Retry, Garage, vehicle changes and tutorial completion. Without Snapchat storage it remains in memory for the session only; browser local storage is not used for these records. The old best-distance value remains separate and untouched. Late storage responses merge by maximum rather than overwriting new records; writes are coalesced instead of sent every frame.
- Desktop test controls: A/Left and D/Right/Space.
- P / Esc toggles Pause. T while paused opens the tutorial Garage, just like the pause menu's Tutorial button.

## First drive and Garage

The main menu has Play and Tutorial. Both open Garage; choose a vehicle and press Play to begin the selected mode. Home/Esc in Garage returns to the main menu. Tutorials never open automatically, including for old in-progress tutorial saves.

Tutorial runs use the real vehicle and existing terrain, pickups, fuel, physics and audio. Instructions wait for actual acceleration, braking/reversing, pickup collection, both airborne rotation directions, and Pause/Resume. Tesla also teaches each airborne thruster and both together. Completed steps advance immediately with a brief text transition: they never pause physics, block held controls or wait for Next. Skip/K continues the same session immediately. The old tutorial save key is left untouched and is not used to auto-launch or resume tutorials.

Tutorial messages use one universal set of GAS, BRAKE and PAUSE instructions on every device. Labels are SKIP, NEXT and FINISH without keyboard hints. Tutorial text has no device-detection branch; desktop keyboard controls remain available and unchanged. Original landscape placement/highlights rotate with the complete frame; the Tesla notice shares the guide's single text slot.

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
- `personal-records.js`
- `phaser.web-lens.min.js`
- `snap-api.js`
- `vehicle-audio.js` and the existing packaged `assets/audio/` manifests/codecs
- `assets/summit-gt-body.png`
- `assets/summit-gt-wheel.png`
- `assets/roadster-body.png`
- `assets/trail-scout-body.png`
- `assets/pink-racer-body.png`
- `assets/golden-hotrod-body.png`

`preview.html` is a development-only iframe phone preview, excluded from the upload. The original `phaser.min.js` and all build/security tools are also excluded.

Do not use PowerShell `Compress-Archive` for the final Lens package because it may store Windows backslashes in ZIP entry names. Run `node tools/pack.mjs` to create `halloween-sprint-web-lens.zip` with specification-compliant forward slashes.

Current Snap limits: ZIP no larger than 8 MB and `index.html` no larger than 1 MB.

## Snap setup

The native-leaderboard build is locally verified; **live board setup still requires verification before activation**. It retains this project's bundled 0.1.0 SDK with the existing legacy `LEADERBOARD_ID = 'highscore'` and descending ordering, and never sends the `distance` board ID. See `LEADERBOARD-RESEARCH.md` for the external SDK/board-isolation caveat and `NATIVE-MENU-CORRECTIONS.md` for the current implementation/verification. No live board has been created, reset or tested by this local change.

Snapchat's native interface alone handles leaderboard consent, privacy and participation. There is no custom consent screen, sharing preference or permission state. The obsolete preference key is no longer read or written. The private personal-best crown remains saved and visible independently of leaderboard availability or rejection.

Each completed new personal best is queued at genuine Game Over, never midrun. `lastSubmittedBestV1` advances only after successful acknowledgement; `pendingLeaderboardBestV1` privately preserves failed completed records for retry on a later Game Over or API initialization. Viewing the native panel does not queue an unfinished personal record. In-flight locking and score markers prevent duplicate successful submissions. Retry/overlay rendering does not submit. No raw Snapchat usernames, account IDs or leaderboard entries are requested or stored. Optional native `bestScore` acknowledgements do not replace the private crown.

Home has exactly three equal-sized buttons in a centered vertical column: PLAY, TUTORIAL, and 🏆 LEADERBOARD. The last directly opens Snapchat's native panel via `leaderboards.show()`. Repeated taps while opening are ignored. Unsupported hosts keep the button disabled and leave Play/Tutorial available. Submission, storage and panel failures are handled quietly without blocking gameplay, audio or Game Over.

Local desktop testing uses the bundled API's stub: its acknowledgements/presentation are test data only, contain no real Snapchat players, and do not represent persistent Snapchat leaderboard results. Before release, confirm whether the existing Lens has real distance scores and resolve the SDK/migration decision. Then verify native panel opening and total-score submission on Snapchat on a phone after approval. Local tests cannot validate real accounts or prove that legacy IDs isolate boards on today's host.

## Adding a vehicle

Clone the `summitGT` entry in `VEHICLES` inside `index.html`, change its physical and visual values, then pass the new entry to `VehicleFactory.create()`.

## Lightweight original art sources

Use original commissioned art or assets with an explicit commercial-use license. Good starting points include Kenney, OpenGameArt, and itch.io asset packs. Verify every asset's individual license, retain attribution records when required, remove unused frames, and export small WebP/PNG atlases. Do not use Hill Climb Racing names, logos, characters, vehicles, screenshots, audio, or extracted assets.
