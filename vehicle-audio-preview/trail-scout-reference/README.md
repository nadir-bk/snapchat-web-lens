# Trail Scout reference preview

Open `soundboard.html` directly in your browser. Start with **Driving Demo**: a 12-second original engine sequence that moves from idle through low-speed torque and a loaded climb, then releases back into idle. This is an engine soundtrack, without music.

Included are three 3-second seamless loops (idle, torque drive and loaded climb), a 1.7-second acceleration, a 0.95-second throttle release and the driving demo. Every sound has a 48 kHz, 24-bit mono WAV preview and a quality 0.8 Ogg Vorbis export in `audio/`. Each sound has independent Play/Stop and volume controls, with a master level and a WAV/OGG selector. The soundboard embeds the audio bytes to work without a local server.

The user-provided `videoplayback.mp4` was analyzed for broad low-frequency characteristics. The resulting sounds use entirely original synthesized combustion pulses, resonances and gated mechanical excitation. No recording samples were copied into these files. This is a rugged synthetic Jeep interpretation, not an identification or exact reproduction of the vehicle in the reference. Direct listening to the reference was unavailable in this session; this design follows its measured low-frequency emphasis.

The Trail Scout tone emphasizes low-mid exhaust body, slow torque pulses and restrained rasp. Sub-bass below about 48 Hz is attenuated. Loops are phase-periodic and circularly filtered. Loop RMS is approximately -20 dBFS, release approximately -22 dBFS, with peak headroom checked again after compression. Use whole decoded audio buffers for seamless looping.

`manifest.json` and `manifest.csv` list filenames, durations, loop flags and suggested later use. `verification.json` records decoded file checks and loop boundary measurements. `browser-verification.json` records soundboard playback checks. These previews are separate from the previous sound set. No existing game file was edited or integrated.

Authoring: `build_preview.py` requires NumPy and SoundFile. It uses the parent folder's temporary reference analysis WAV and encoder library; neither is needed to play the finished previews.
