# Universal tutorial wording

2026-10-22. Replaced tutorial instruction strings with the user's exact universal GAS/BRAKE/PAUSE copy, theme-correct gas-can/battery wording and Tesla thruster wording. Labels are SKIP, NEXT and FINISH. Removed the tutorial's touch-detection argument, lookup and copy branches; the separate landscape/orientation predicate is unchanged. Existing keyboard handlers and input interpretation are untouched.

`universal-tutorial-test.mjs` verifies all exact messages and labels in 40 combinations (five vehicles × desktop/touch × four viewports including portrait), no displayed keyboard hints, real desktop D/ArrowLeft input, and no console exceptions. Source comparisons verify that the controller/progression/input/cleanup methods and the entire game implementation are unchanged apart from guide injection/cache-version edits and displayed text.

`continuous-tutorial-test.mjs` passes 99 progress-preserving tutorial fuel restarts, immediate progression/final-refill/distance checks, and all five actual-physics guided runs including Tesla's thruster lessons. The rebuilt ZIP is checked against the tested source and every other runtime file/asset is identical to the primary repository.

This is desktop-browser automation with emulated touch/viewport sizes, not a physical-phone/Snapchat certification.
