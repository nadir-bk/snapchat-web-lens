# Silent Garage

2026-10-22; isolated headless Edge, actual local Web Audio and Phaser runtime, landscape touch emulation.

- Removed every Garage/menu call to `VehicleAudio.preview`. The similarly named local `preview()` drawing helper remains unchanged: it only draws vehicle artwork/wheels.
- Menu creation, Garage entry, Garage Home/Esc, Play departure and scene shutdown stop existing previews. `stopPreview` now disconnects the preview gate synchronously before normal session cleanup, cancelling loaded or pending demos. Gameplay-mode sessions are not affected by that method.
- Vehicle audio unlock remains in the trusted Garage Play handler. Gameplay creates the audio session as before. Runtime profile objects, asset paths, engine synthesis/mixing/pitch/loop/transient code and the entire Drive scene are unchanged. The Garage changes apply generically, without vehicle-name/profile exceptions.

`silent-garage-test.mjs` verifies:

- All five vehicles on a cold Garage: hover, selections, keyboard navigation and touch swipe create no context, session, audio request or preview-function call. Home and Tutorial Garage are silent as well.
- Each vehicle starts the correct gameplay session after actual trusted touch Play. Existing loop identity and finite pitch remain stable across idle, repeated throttle, braking, air and landing telemetry. Pause suspends audio; resume retains the same session; restart retires prior sources; Game Over and Garage switching leave no lingering session.
- Shared master mute remains zero through pause/resume and can be restored normally.
- Explicit legacy previews stop immediately on Garage entry and exit; a pending preview promise resolving after entry cannot start playback.
- No browser console errors. Static comparison verifies engine code/profile definitions are identical and there are no Garage preview-play calls.

These are browser automation tests, not a physical-phone/audio-device listening certification. Packaged source and unchanged asset bytes are verified against the primary repository before deployment.
