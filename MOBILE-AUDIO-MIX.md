# Halloween Sprint — mobile audio mix

## Audit and changes

The old full-chain renders measured cruising engines around -33 to -35 dBFS RMS, idles around -37.5 dBFS, and peak overlaps around -18 dBFS. The mix was leaving substantial usable headroom.

All original audio assets, codecs, roles, source start times, loops, pitch curves, trigger conditions, cooldowns, envelopes and crossfades remain intact. Only levels, calibration and output routing changed. No new sound effects or regenerated assets.

Decoded buffers are measured once per cached profile. Loop target RMS is 0.20; transitions 0.28; thruster 0.11. Calibration is limited to 8x and a 0.90 normalized-buffer peak before per-role trims. Original manifest gains remain respected. Short attacks are then trimmed independently: Hot Rod 1.4x, Pumpkin Scout 2x, Tesla 1.45x; Tesla release 0.65x. These adjustments compensate existing envelopes/sample content, not trigger timing.

Output chain:

- Vehicle power/effects -> existing session fade/pause gate -> vehicle bus 1.8.
- Existing synthesized tutorial cue -> cue bus 2.5.
- Both buses -> user/master gain 1.0 (zero still mutes everything).
- Gentle compressor: threshold -14 dB, knee 10 dB, ratio 1.5:1, attack 15 ms, release 150 ms.
- Makeup gain 1.1.
- Peak limiter: threshold -2 dB, ratio 20:1, attack 1 ms, release 60 ms.
- 4x-oversampled safety ceiling: exactly linear below 0.74, smoothly bounded below 0.86 (about -1.31 dBFS). It is normally inactive, not a routine saturation effect.

The old arbitrary 0.25 one-shot cap is replaced by a unity input safety bound; normal supplied call levels remain unchanged. Final gain calibration and output protection manage actual headroom. GTR and Pink still share one profile/cache. Profile trims are GTR/Pink 1, Hot Rod 1.1, Pumpkin Scout 1.25, Tesla 1.5; Tesla idle relative level is 0.12.

## Measurements

Same full-chain 48 kHz offline sequence before/after, using real decoded originals and production source scheduling:

| Vehicle | Prior cruise RMS | New cruise RMS | Increase | Full-sequence sample/estimated intersample peak |
|---|---:|---:|---:|---:|
| GTR / Pink | -33.9 dBFS | -16.6 dBFS | 17.2 dB | -3.76 dBFS |
| Golden Hot Rod | -33.1 dBFS | -15.5 dBFS | 17.6 dB | -5.11 dBFS |
| Pumpkin Scout | -34.5 dBFS | -17.7 dBFS | 16.8 dB | -5.12 dBFS |
| Tesla Roadster | -35.0 dBFS | -17.5 dBFS | 17.5 dB | -4.68 dBFS |

New idle RMS is approximately -20 to -21 dBFS. Isolated short acceleration windows are approximately -24.5 to -24.8 dBFS across profiles; release windows approximately -19.8 to -21.4 dBFS; Tesla sustained thruster approximately -22.8 dBFS. These are windowed RMS measurements, not LUFS or a guarantee of identical subjective timbre/loudness.

The test sequence covers idle, gas attack, cruise, maximum-speed sound, braking, flight, Tesla thrust, tutorial-cue overlap, rapid alternating inputs, zero fuel and refueling. Full-chain synthetic overload at 44.1 and 48 kHz stayed below approximately -1.33 dBFS, including estimated intersample peaks, with finite samples and return to baseline level after the pulse. Normal sampled live compressor reduction was less than 0.2 dB; limiter reduction generally near zero and under 0.5 dB in the recorded cruising samples.

## Verification and package

- Primary source and separately extracted ZIP: 52 live mobile-sized Web Audio checks per copy; all cars, output levels/headroom, cues, repeated input polyphony, pause/resume, master mute, Game Over and silent Garage/switch cleanup.
- Both copies pass the existing offline audio, menus, tutorial, failure/recovery, rotation/input/resize regression suites without console errors, missing runtime requests or external dependencies.
- Full-chain OGG renders and forced-WAV fallback renders are within 0.5 dB in meaningful measured windows. Both codecs remain packaged unchanged.
- Static comparison confirms all session trigger/cooldown/pitch/crossfade/lifecycle logic unchanged, except output routing and the one-shot input cap. Index changes only its audio-script cache version. Every other packaged runtime file matches the preceding build.
- ZIP: 7,522,401 bytes (7.173921 MiB), 56 runtime files. All source/package/extracted hashes match. Capture-token security checks are all zero; the safe Phaser build is unchanged.
- SHA-256: `096f2f153c000488116e64155cd38a0601b9a1d9c3a8a30b5c7efa2f99abaff3`.

## Physical-phone check still required

Tests use real Web Audio in a desktop browser with mobile viewport/touch emulation, not physical Android/iOS speakers. Hardware volume percentage, Snapchat host processing and speaker loudness are not exposed to this environment. Comfort at 60% phone volume and cleanliness at 100% therefore still need an actual-device listening check. The implementation is substantially louder with measured headroom, but that specific subjective acceptance criterion is not claimed as verified.
