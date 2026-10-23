# Tesla electric soundtrack preview

**Updated October 21: softer tone and dedicated idle.** The moving motor now stays in a lower, gentler pitch range (about 150–420 Hz), with rounded overtones and soft synthesized airflow. Fast vibrato, inverter buzz and the piercing thruster carrier have been removed. Motor levels are lower; the new **Idle Ready** is a separate quiet 3-second powered-ready hum at approximately -32 dBFS RMS, about 6 dB below normal driving. The driving demo includes this actual idle voice at the beginning and end. This is a designed game idle, not a claim that a stationary real Tesla makes this sound.

Open the soundboard again or refresh an existing tab to hear the revision. The embedded audio scripts use a new version tag to avoid stale cached sounds. Export names remain the same. Verification also checks that less than 1.5% of each export's energy lies above 1 kHz.

Open `soundboard.html` directly in a browser. Start with **Driving Demo**, a 12-second sequence of powered-ready hum, acceleration, cruising, optional fictional blue boost, and regenerative deceleration. This is a vehicle audio soundtrack without music.

Seven original sounds are included: three 3-second motor loops (idle/ready, low/mid and high speed), a separate 3-second blue-thruster loop, a 1.8-second acceleration, a 1.05-second regenerative-braking sound and the driving demo. Every sound has a 48 kHz 24-bit mono WAV preview and quality 0.8 Ogg Vorbis export in `audio/`.

These are original synthetic interpretations of an electric roadster, not recordings or exact reproductions of a real Tesla. No manufacturer recordings, game samples, speech or music were used. The blue-thruster layer is a fictional game effect. The earlier combustion-engine reference was not used for this electric sound set.

The soundboard has independent Play/Stop and volume controls plus master volume, format selection and a file-verification button. Embedded copies of the exported bytes allow direct local playback without a server. Keep master headroom when layering. The ready hum is intentionally quieter than the moving motor.

`manifest.json` and `manifest.csv` describe filenames, durations, loop flags and future usage. `verification.json` records decoded level and continuity checks; `browser-verification.json` records actual browser playback and controls checks. All loops repeat the whole decoded audio buffer. Avoid adding silence or per-cycle fades.

No game files have been edited or integrated. The authoring script requires Python, NumPy and SoundFile; it uses the encoder library in the parent preview folder, but that library is not required to play the results.
