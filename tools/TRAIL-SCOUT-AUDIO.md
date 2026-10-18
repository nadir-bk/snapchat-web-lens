# Trail Scout reference-v2 integration

The sole source is vehicle-audio-preview/trail-scout-reference/. Its complete
file tree is preserved. The installed reference-v2 folder contains exactly the
unchanged source manifest and twelve original exports, retaining audio/ paths.
No audio was generated, re-encoded, normalized or combined with another set.

Gameplay loads only idle_loop, torque_drive_loop, loaded_climb_loop and
throttle_acceleration. Throttle-release playback and loading are disabled;
the unchanged source manifest and exports remain preserved. The manifest's purposes and loop
flags determine the reusable runtime mappings. The three loops remain persistent
and crossfade from read-only vehicle telemetry. Pitch, gain, fuel fade, pause,
orientation, browser visibility, Retry and shutdown handling are preserved.

Garage entry or tapping the Trail Scout card plays driving_demo once, with no
engine loops. Changing vehicles, leaving Garage, or pressing Play stops it.
The gameplay buffer cache never loads driving_demo. No skid or landing audio is
installed or mapped. Other vehicles keep their existing audio behavior.

All audio/script URLs carry reference-v2 identifiers. Packaging reads only the
installed manifest, includes both codecs and the demo, and excludes obsolete
assets. The original preview's retired Trail Scout exports, embedded bytes and
manifest entries were removed; its other 30 sounds remain unchanged.

## Verification

Run node tools/pack.mjs and node tools/trail-audio-audit.mjs. The audit checks all
13 installed and ZIP files by SHA-256, the authoritative folder's baseline hashes,
other vehicle audio hashes, other soundboard embedded bytes, and exact installed
and packaged file lists. Results: tools/trail-audio-audit.json.

Run node tools/serve.mjs, then node tools/trail-audio-check.mjs with Playwright
available (CODEX_NODE_MODULES can select the bundled dependency directory).
Results: tools/trail-audio-results.json. Tests use real decoded buffers in Edge,
touch/mobile emulation and a virtual audio output device. Physical phone/Snapchat
listening and subjective mix balance remain manual checks.
