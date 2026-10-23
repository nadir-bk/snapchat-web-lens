# Golden Hot Rod sound preview

Open `soundboard.html` directly in a browser. Start with **Driving Demo**, a 12-second engine sequence that moves from rough idle through acceleration, low/mid cruise and a short throttle push, then brakes back to idle.

Exactly five sounds are included:

- `idle_loop`: 3-second seamless rough idle.
- `low_mid_loop`: 3-second seamless driving layer. This is the only moving engine loop; no separate high-speed audio is included.
- `acceleration`: 1.8-second rising throttle gesture.
- `brake`: 1.1-second descending engine-braking sound, without tire squeal.
- `driving_demo`: 12-second complete preview, for auditioning rather than continuous looping.

Each sound has a 48 kHz, 24-bit mono WAV preview and quality 0.8 Ogg Vorbis export in `audio/`. The soundboard includes independent Play/Stop and volume controls, a master slider, WAV/OGG selection and a file verification button. Embedded audio copies allow playback directly from the local HTML file without a server.

The supplied `frsmefinesse-v12-motor-engine-218824.mp3` was analyzed for its bass/low-mid balance and broad body resonance. The generated files are entirely original synthesis: eight-cylinder pressure-pulse harmonics, uneven bank timing, exhaust resonances and gated mechanical excitation. No reference waveform samples were extracted into the exports. The reference's filename describes a V12; the final sound interprets its dark tonal balance as the Golden Hot Rod's V8-style character. It does not identify or reproduce a specific manufacturer or model. Reference use was based on signal analysis; direct listening was unavailable in this session.

Sub-bass below about 52 Hz is attenuated and the upper spectrum is softened. Typical RMS is -20 dBFS for driving, -22 dBFS for idle/brake, and -19.5 dBFS for acceleration; peaks stay below clipping in both formats. Use master headroom when layering.

Future usage: crossfade idle and the single driving loop over 100–200 ms, with modest pitch variation. Acceleration and braking are short one-shots triggered on substantial input changes. Decode loops to audio buffers and repeat the entire buffer, without silence padding or per-cycle fades. The demo contains a changing performance and should not loop.

`manifest.json` and `manifest.csv` list filenames, durations, loop flags and suggested uses. `verification.json` records decoded frame counts, level checks and loop seam measurements. `browser-verification.json` records actual browser playback and control checks.

No existing game files or other vehicle previews were edited. The optional `build_preview.py` requires Python, NumPy, SoundFile and access to the original MP3; the finished soundboard does not require these authoring dependencies.
