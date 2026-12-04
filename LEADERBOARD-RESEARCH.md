# Leaderboard research — deployment held

The requested leaderboard implementation is present in primary index.html and has passed local tests with the bundled official 0.1.0 desktop stub. A rebuilt candidate ZIP exists in the external leaderboard-work test directory, but the primary production ZIP has deliberately NOT been replaced.

## Important current-documentation difference

Research requested by the user found that fresh official documentation now describes @snap/web-lens-api **0.1.2**, whereas the bundled project SDK is 0.1.0. Search-engine cached results initially showed the earlier named-board API; opening the live pages revealed the updated contract.

- The current API reference marks `leaderboardId` deprecated and says to omit it. A submission applies to the Lens's own leaderboard; descending is the default. Therefore a new string such as `highscore` must NOT be assumed to create an isolated new board or protect old distance scores.
- Leaderboard capability is exposed only for Lenses configured with the leaderboard module. Public Web Lens docs do not document a verified My Lenses click path for creating/enabling that module. Do not invent one or substitute Lens Studio/Spectacles instructions.
- The current leaderboard guide recommends submitting a completed score before showing the native panel so it has data. A new empty panel may reject; the implemented button handles rejection quietly.
- Official publishing docs say Web Lenses cannot run inside Snapchat before review approval. The browser stub is not proof of real native-panel or account behavior.

Sources (live pages researched 2026-10-25):

- https://developers.snap.com/web-lenses/api-reference#submitscoreparams
- https://developers.snap.com/web-lenses/leaderboards
- https://developers.snap.com/web-lenses/publishing
- https://developers.snap.com/web-lenses/faq

## Locally completed checks

- 24 targeted leaderboard checks passed in primary and extracted candidate: official desktop-stub acknowledgement, total score, duplicate end/resize/render protection, all five vehicles, Retry/Home, unsupported capability, late initialization, submission/panel failure, rapid touch/mouse taps, five viewport sizes, integer/privacy-only payloads and independent crown record.
- Both copies passed the offline audio/menu/tutorial/failure/input suites and 33 exact-baseline Matter routes.
- Candidate: 7,519,055 bytes, 55 files; all source/extracted hashes match; zero camera-capture tokens or media-device access references. Safe Phaser remains unchanged.
- None of these tests proves that an arbitrary board ID creates a separate leaderboard on current Snapchat.

## Required direction before release

Ask whether this Lens has already been approved/published and accumulated real distance scores. If it has, a migration/reset or separate Lens-level board needs confirmation from Snapchat; do not silently mix score units. If it has not, recommend updating the official local SDK to the current release and using the Lens-attached native board, subject to user approval of this change from the originally requested named-board design. Keep existing production ZIP unchanged until that decision is resolved.
