# One-time launch intro verification

The intro replaces the runtime orientation notice and all orientation-based blocking. Earlier portrait/fake-landscape reports describe historical orientation gates; they no longer apply.

## Behavior

- Local CSS and inline SVG render immediately, before game dependencies load, outside the rotated canvas. The physical-viewport title is `HALLOWEEN SPRINT`; the instruction is `TURN PHONE LEFT`.
- Content fades in over 400 ms. The phone begins turning left after 550 ms, rotates smoothly through −90° over 1500 ms, and holds. The final 500 ms fade starts after the three-second minimum and a painted Welcome frame is ready. Normal total duration is approximately 3.5 seconds. An unusually slow game load holds the intro rather than exposing a blank buffer.
- Reduced motion shows a static, already-left-rotated phone, followed by the same final fade.
- Intro input capture and Phaser gates prevent menu/keyboard interaction or audio startup. Held touch, mouse and key release sequences are consumed before a fresh gesture is accepted. Gates/listeners are removed after completion/release.
- Playback is per page load, not saved in storage. Resize, orientation, Restart, Home, Garage and Tutorial never replay it. There is no orientation-driven physics/audio pause after completion.
- Existing fake-landscape rotation, inverse touch mapping, camera scale, vehicle/terrain physics, tutorial wording/flow, sounds and save keys are preserved. Cache versions and preview documentation are updated.

## Passed checks

- **26 intro checks:** immediate upright DOM presentation; exact title/instruction; old notice absent; silent game loading; blocked early clicks/Enter; smooth left rotation/hold/fade; approximately 3.5-second duration; no replay on resizing/orientation/restart; live gameplay/fuel in physical landscape; held touch + key, held mouse, no release click-through or inherited pedals; fresh input afterward; reduced motion; small portrait safe areas; fresh playback on page reload; no console/audio exceptions.
- Portrait dimensions exercised: 320×568, 375×667, 390×844 and 430×932; physical landscape transitions also checked. Intro screenshots inspected visually.
- **99 tutorial fuel restarts** preserved completed/current steps, bonuses, listener counts and fresh level state. All **five actual-physics guided runs** completed through natural pickups/jumps/rotation and Tesla thrust steps; continuous progression, distance handoff and one-time refill passed.
- **14 rotated pause/results touch routes** passed after intro completion.
- **32 audio checks** passed across all five vehicles: silent Garage, trusted post-intro Play unlock, supplied loops, drive/brake telemetry, pause/resume, clean session teardown, and shared GTR/Pink profile. Asynchronous audio state changes are awaited rather than assuming a fixed resume latency.
- **26 failure-priority cases** and **five high-score storage tests** passed.
- Source-preservation checks confirm physics/math/configuration, original landscape layout/projection, rendering, inverse-pointer transform, terrain, tutorial wording/progression and audio are unchanged except removal of orientation guards. Inline and module syntax checks passed.
- Historical intro checks above predate package optimization. The current Halloween production package has **55 entries**, all verified against primary source, and is **7,522,071 bytes (7.174 MiB)**. See [current interface verification](../HALLOWEEN-REBRAND.md).

Verification used an isolated Chromium/Edge browser with actual Phaser, Matter and Web Audio. Native input and reduced-motion emulation were used. Physical-device/Snapchat-host checks remain recommended. Full scripts/results, screenshots and pre-edit backups are retained in this task's `launch-intro-work` folder.
