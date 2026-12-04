# Halloween gameplay theme — 2026-10-25

Historical scenery milestone. The complete interface has since been rebranded; see [current interface verification](HALLOWEEN-REBRAND.md).

Primary project: C:\GitHub\snapchat-web-lens

## Scope

Replaced only the gameplay background and visual terrain drawing in index.html, then rebuilt halloween-sprint-web-lens.zip from scratch. This report is a development document and is not deployed inside the ZIP.

Welcome, Garage, vehicles/artwork, HUD, readable text, overlays, tutorials, audio, pickups, controls, camera transforms/follow, fake-landscape presentation, scoring and saves are unchanged. All prior uncommitted source changes were preserved. No source asset, manifest, codec or packaging-script change was required. The other 54 packaged files are byte-identical to the previous production ZIP.

## Visual design and performance

- Dark navy-to-purple sky, drawn from one reusable 32 × 256 locally generated canvas gradient (32 KiB RGBA, not a downloaded/bundled image).
- Large pale cratered moon; dim constant-opacity stars; slowly drifting clouds/fog and gently flapping bat silhouettes. No flashing, lightning, pulses, tint flashes, or additive strobing.
- Three layers of crooked distant hills with 0.10 / 0.22 / 0.37 horizontal parallax. Background trees, graves and occasional haunted houses are seeded by world cell.
- Charcoal cracked surface over muted purple, charcoal and brown soil strata. A continuous pale-lavender rim follows the EXACT existing terrain samples, keeping steep edges and landings visible.
- Seeded pumpkins, skulls, crossed bones, dead branches/trees, grave markers, fences and steady dim lanterns in the soil/roadside margin. Pumpkins are squat muted-orange lobes; lanterns have a pole/hood and warm panes. Neither uses a red fuel-can shape, droplet, battery/bolt icon, sensor or interactive target.
- Whole decoration footprints are below the lowest road point across their span, leaving clearance from the driving path, including steep slopes. Decorations have NO physics bodies.
- Three props per existing 960-world-pixel chunk, drawn inside that chunk's Graphics buffer. Existing chunk pruning therefore removes them automatically. Re-entering a world chunk reproduces identical geometry.
- Only three reusable background objects: gradient image, moon Graphics and parallax Graphics. No sprite creation per animation frame or unbounded history of scenery cells. The gradient texture is shared across restarts.
- Idle cloud/bat drift redraws at up to 20 Hz; camera movement refreshes parallax immediately for smooth fast driving/flight. No physics or gameplay time is modified. Pause/Game Over stop cosmetic drift because the existing update guard remains unchanged.
- Seven tested viewport layouts used bounded background command buffers (under 30,000 numeric commands), with sky overscan covering fractional pixels/high DPR. The 100-forced-redraw desktop smoke benchmark averaged 0.173 ms per redraw. This is not a physical-phone FPS guarantee.

## Preservation and tests

A source reconstruction test inspected all 88 DriveScene methods. Only createBackdrop, drawBackdrop, drawTerrainGraphics and two visual lifecycle hooks differ: update advances the theme after the unchanged camera update; shutdown destroys its render objects. Removing the visual class and those hooks restores the previous HTML exactly (normalized line endings). In particular, terrainY, jumpHillY, createTerrainChunk, colliders, contact/traction/suspension, forces, fuel/scoring, camera calculations and every menu/UI method are unchanged.

All 33 actual Matter test routes across GTR Racer, Tesla Roadster, Trail Scout, Pink Racer and Golden Hot Rod matched the baseline EXACTLY: sampled positions, angles, velocities, generated terrain points, airborne frames, applied-thrust frames and end states. Routes covered flat acceleration, ordinary hills, steep rounded crest takeoff, cliff/landing, hard landing and reversing. Tesla also completed front-only, rear-only and balanced-thrust airborne routes. This comparison uses controlled fixtures; it does not claim the physics were retuned or improved.

The Halloween-specific suite passed 15 checks: deterministic/non-colliding/off-path props at ten world positions (including negative X and later hills); prune-and-revisit identity; seven aspect ratios/resizes (320×568, 375×667, 390×844, 430×932, 932×430, 1024×768, 1600×900); camera positions at ground/cliffs and up to -6000 world Y; constant world-only layers/camera settings; immediate moving-camera redraw; and 12 restarts followed by Garage return with one shared gradient and no object/listener accumulation. Screenshots of the opening, ramp, lower landing and high flight were visually inspected for coverage/readability.

The final ZIP was independently extracted and served over local HTTP, with caches disabled and external HTTP(S) requests blocked. All existing regression suites passed:

- 32 all-vehicle engine audio/lifecycle checks, including silent Garage and pause/resume/clean switching.
- 14 rotated native-touch pause/results routes (Retry, Restart, Home, Garage, tutorial).
- All five actual-Matter guided tutorial runs, including natural jumps/rotations, pickup collection and Tesla thruster lessons.
- 99 guarded tutorial empty-fuel resets, preserved progress, continuous instructions and one-time final refill.
- 26 GTR/Tesla fuel/flip/refueling/off-course failure-priority fixtures.
- All 19 WAV fallback files decoded; OGG gameplay loops also loaded. All audio bytes/formats are unchanged.
- Ten all-car front/back double-flip fixtures, unchanged rewards; five mobile/desktop viewport sizes and rotated GAS touch mapping.
- 26 intro lifecycle/accessibility cases: timing, orientation/resizing, held-touch/key/mouse release protection, safe areas, reduced motion and no repeated orientation blocking.

The final offline gameplay suite recorded 189 successful local responses, zero HTTP failures, zero external/preview-folder dependencies and no browser console errors. Actual Snapchat-host/device performance, listening, cloud persistence and leaderboards still require the real device environment; none was altered or represented as host-tested here.

## Production package

| Measure | Bytes |
| --- | ---: |
| Previous ZIP | 7516281 |
| Halloween ZIP | **7520358** |
| Theme's ZIP increase | 4077 |
| Headroom below 8 MiB (8 × 1024 × 1024) | 868250 |
| Headroom below decimal 8 MB | 479642 |
| Headroom below 7.5 MiB safety target | 343962 |

Final size: **7.171972 MiB**, safely below all three limits above. No large image assets were added. Existing DEFLATE level 9 and explicit 55-file allowlist remain unchanged. Assets remain at their original paths, with index.html directly at the archive root; no development tools, preview folders, reports, caches, old ZIPs or extra top-level wrapper are included. Every entry's CRC, decoded size and SHA-256 was checked, together with manifest paths for both audio formats.

ZIP SHA-256: 21c38714740e3c2abf57348c17d9ea458390ee8ce245dbceb78cc8cd7d6df667
