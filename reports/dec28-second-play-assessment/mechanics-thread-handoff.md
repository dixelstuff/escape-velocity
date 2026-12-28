# Mechanics handoff: DOCTOR → DARK on hole 993

Please review an unexpected successful connection on #993, PONDER → NURSE → MATTER, permanent ID `daily-2033-04-04`. The played route was PONDER → THINK → DOCTOR → DARK → MATTER, four strokes. The owner rated the hole 4 but specifically questioned DOCTOR → DARK.

The saved second-leg shot has:

- Actual ball word DOCTOR; played word DARK; flag MATTER.
- Raw DOCTOR–DARK contact: 0.2115087154561479.
- Required contact after existing adjustments: 0.20699901165288961 — a pass by 0.00450970380325829.
- DARK–MATTER destination: 0.29155165795236826, exceeding the flag threshold 0.27; the normal automatic finishing stroke follows.
- No live DOCTOR–DARK recognised-pair membership or incoming phrase allowance.
- Existing outgoing DARK–MATTER phrase allowance: 0.029735657454972777. Removing only this allowance would raise the required contact to 0.2367346691078624, making this shot miss.

The result reproduces exactly under the published engine and the saved rules. This is a question about whether the current contact behaviour feels right: does the strong onward DARK–MATTER link rescue an incoming DOCTOR–DARK connection that feels too weak? Please investigate this concrete case before proposing a broader change. No fix, new grade or deployment has been applied here.

Reproduction evidence:

- Published source: `/private/tmp/wg-dec28-top600-thirty`, commit `d6eb74ece385770126bd6eecaabcc4cf5b957654`.
- Export: `data/play-exports/word-golf-play-2026-12-28T08-57-52-404Z.json`.
- Journey: `33512320-a701-47c7-bdea-0d9a7722b278`.
- Event: origin `doctor`, word `dark`, stage 1, challenge attempt 3; the hit is stroke 3, followed by automatic stroke 4.
- [Exact pair/contact and saved event evidence](focused-evidence.json); [native replay](native-replay.json).
