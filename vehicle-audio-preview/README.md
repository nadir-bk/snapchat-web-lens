# Vehicle audio preview

Open **soundboard.html** directly in a current browser. No server or game project is needed. Click Play to hear a sound, Stop to end it, and use each sound's Volume control plus the master slider. All 30 sounds can be played independently or layered. WAV and OGG are both available from the format selector and individual download links.

The soundboard embeds the exported audio bytes in `audio-data.js` so direct local-file playback works without browser file-fetch restrictions. These bytes are identical to the files in `audio/`. The standalone folder can be moved intact to another computer. The browser test and generator are optional authoring tools, not required for playback.

## Contents

- **GTR Racer:** 3 loops, acceleration, throttle release with subtle pressure vent, plus separate turbo spool and blow-off accents.
- **Tesla Roadster:** 3 motor loops, acceleration, regenerative deceleration and a blue-thruster loop.
- **Pink Racer, Golden Hot Rod:** 3 loops, acceleration and throttle release each.
- **Trail Scout:** use the authoritative `trail-scout-reference/` folder; its retired exports and embedded preview entries have been removed from this original set.
- **Shared:** tire skid, soft/hard landing, fuel/energy pickup, flip reward and Game Over.

All steady loops are 3 seconds. One-shots last 0.22–1.65 seconds. Audio is mono at 48 kHz; previews are 24-bit PCM WAV and compressed exports are Ogg Vorbis (quality 0.8). Mono sources are suitable for later spatial positioning.

## Originality and sound design

Every sample is synthesized from procedural oscillators, cylinder-pulse harmonics, circular filtered excitation and amplitude envelopes. No recordings, manufacturer audio, game samples, speech or music were used. Vehicle names describe the intended design character; these are original synthetic interpretations, not exact recordings of those vehicles.

The GTR uses a six-cylinder firing structure with intake resonance and a quiet turbo whistle. The Pink Racer uses a cleaner four-cylinder harmonic structure with higher intake resonance and higher RPM. The Golden Hot Rod has an uneven eight-cylinder bank pattern and loping modulation. The Roadster uses clean motor harmonics, inverter-like sheen, a falling regenerative sweep and a separate modulated thruster.

## Later usage recommendations

See `manifest.json` or `manifest.csv` for every filename, vehicle, purpose, duration, loop flag and suggested use. Each CSV row represents one exported file. The JSON groups WAV/OGG counterparts as a single sound.

For seamless playback, decode a loop into an audio buffer and repeat the entire buffer. Integer crank cycles, periodic modulation and circular processing produce continuous source loops. OGG files were decoded and checked for matching frame count and boundary continuity. Do not add silence, apply an end fade to each cycle, or repeatedly start individual HTML audio elements to simulate a loop. The soundboard uses Web Audio buffer looping.

The three engine loops are alternative RPM layers. Start with equal-power crossfades of 100–200 ms, modest pitch adjustment and gain tied to engine load. Acceleration one-shots provide a separate preview of a speed rise; avoid playing one constantly over all three loops. Use the separate blow-off only if the embedded throttle-release accent is not already playing. Tire skid is a short one-shot, not a sustained loop.

Levels use RMS targets rather than LUFS: most engine loops are around -20 dBFS, electric layers are quieter, and short effects range from -19 to -25 dBFS. Peaks are limited to -2 dBFS before compression, sub-bass below about 48 Hz is attenuated, and all compressed files are checked again for clipping. Use master headroom when layering; the preview starts at 65% master and 80% individual volume.

## Verification and regeneration

`verification.json` records decoded duration, frame count, RMS, peaks and loop seam measurements for every export. `browser-verification.json` records actual browser decoding, non-silent signal routing, Play/Stop, volume and loop-wrap checks. `soundboard-preview.png` shows the full soundboard.

To regenerate, use Python 3 with NumPy and SoundFile installed, run `generate_audio.py`, then `verify_audio.py` to rebuild the embedded preview and verification report. The fixed random seed makes synthesis repeatable. `.build-deps/` is a local encoder dependency used only for authoring. `browser-check.cjs` uses the installed workspace Playwright and Edge paths; adapt those paths if rerunning on another machine.

No existing game file has been edited or integrated with this preview.
