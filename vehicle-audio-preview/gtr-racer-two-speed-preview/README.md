# GTR Racer — low and low/mid driving layers

Open `soundboard.html` directly in a browser. This preview replaces the high-speed layer with a new, lower-speed engine loop while retaining the existing low/mid sound. The original preview pack is preserved separately.

The six sounds are `gtr_idle_loop`, `gtr_low_loop`, `gtr_low_mid_loop`, `gtr_acceleration`, `gtr_deceleration`, and `gtr_driving_demo`. Each is exported as 48 kHz 24-bit mono WAV and quality 0.8 Ogg Vorbis in `audio/`. No high-speed asset is included in this pack.

The new low loop uses a lower RPM and lighter engine load, with the same original twin-turbo V6 identity as the existing low/mid loop. Idle and the existing low/mid audio are preserved exactly. Acceleration, deceleration and the demo use the revised RPM range. There are no hard gear cuts, recordings, music, speech, track ambience or tire sounds.

Future integration: idle at rest, low for initial movement and gentle driving, low/mid for stronger load and faster driving. Use equal-power crossfades over 120–200 ms and modest pitch variation. Avoid adding a high-speed channel or playing duplicate copies of the low/mid loop. One-shots should have cooldown protection. The driving demo is for auditioning only.

All three loops are 3 seconds. Use loop start sample 0 and exclusive end sample 144000. The manifest contains durations, purposes, loop points and suggested gain settings. Loop levels share a -21 dBFS RMS target; recommended gains are idle 0.55, low 0.62 and low/mid 0.72 before a 0.65 master gain. Leave headroom while layering.

The preview includes Play/Stop, individual volume controls and a format selector. Embedded exports allow local-file playback without a server. `verification.json` records file and boundary checks; `browser-verification.json` records actual soundboard playback checks. The generator requires Python, NumPy and SoundFile, but finished playback does not.

No game files were edited or integrated.
