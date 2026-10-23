# GTR Racer — original GT race-car audio

Open `soundboard.html` directly in a browser. Start with **GTR Driving Demo**, then audition each engine layer independently. All sounds are original procedural synthesis; no manufacturer recording, downloaded sample or prior reference audio was used.

The creative direction is an aggressive modern twin-turbo racing V6 inspired by the requested Ford GT character, with deep steady idle, strong intake/exhaust body, smooth upper revs and a restrained turbo tone. This is an original interpretation rather than a recording or exact reproduction of a specific engine. It contains no music, voices, track ambience, horns or tire sounds. The demo uses continuous RPM sweeps rather than hard shifts or exaggerated gear cuts.

## Files

| Stem | Duration | Type | Purpose |
|---|---:|---|---|
| gtr_idle_loop | 3.00 s | Seamless loop | Deep, steady performance idle |
| gtr_low_mid_loop | 3.00 s | Seamless loop | Loaded driving and acceleration bed |
| gtr_high_speed_loop | 3.00 s | Seamless loop | Smooth, intense sustained racing revs |
| gtr_acceleration | 1.65 s | One-shot | Immediate throttle surge |
| gtr_deceleration | 1.10 s | One-shot | Throttle release, subtle pressure vent and engine braking |
| gtr_driving_demo | 12.00 s | Preview only | Idle, acceleration, cruise, high revs, release and idle |

Each stem has a 48 kHz, 24-bit mono WAV preview and a quality 0.8 Ogg Vorbis export inside `audio/`. Mono sources allow future spatial positioning. The soundboard embeds identical copies of these exports for direct local-file playback without a server, with independent Play/Stop, volume controls, format selection and file verification.

## Looping and levels

`manifest.json` and `manifest.csv` identify every file's purpose, duration, loop points and recommended volume. All loops start at sample 0 and end at exclusive sample 144000 (3 seconds at 48 kHz). One-shots have null loop points. The source synthesis uses an integer number of crank cycles, periodic modulation and circular filtering. A circular phase rotation is chosen to preserve continuity through lossy encoding. Repeat the whole decoded buffer; do not insert silence, fade each repetition or restart individual audio elements to simulate loops.

The three steady loops share a -21 dBFS RMS target and the same engine model, with load and RPM changing across layers. The waveform shaping is deliberately mild. Sub-bass is attenuated below approximately 55 Hz and treble is softly limited. Peaks have a -2 dBFS source ceiling and compressed files are checked again for headroom. RMS targets are not LUFS loudness values.

Recommended linear gains (before a 0.65 master gain) are idle 0.55, low/mid 0.72, high 0.68, acceleration 0.65, deceleration 0.55 and demo 0.75. These are suggested integration starting values, not game changes. Use equal-power RPM crossfades over 120–200 ms, modest pitch changes, and headroom while layering. The deceleration pressure vent is intentionally subtle. The demo is for auditioning only and should not loop.

## Verification and scope

`verification.json` records decoded frame counts, level checks and loop-boundary measurements for every export. `browser-verification.json` records actual browser decoding, signal playback, Play/Stop, volume, repeated-loop and narrow-layout checks. These checks are objective playback checks, not a claim of a listening review or exact real-engine fidelity.

No game files or other vehicle previews were edited or integrated. The optional generator needs Python, NumPy and SoundFile; playback of the completed preview does not require those authoring dependencies.
