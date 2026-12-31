# Testing Process — Block Buddies

**Primary device:** son's Honor tablet · Android Chrome · **landscape** · launched from the **home-screen icon** (installed PWA from GitHub Pages).
**Secondary:** parent's phone, portrait, occasional.

Priority order when something conflicts: tablet landscape > tablet portrait > phone.

## Layer 1 — Automated (every change, ~1 min)
- `npm test` — game logic, server, UI integrity.
- Layout check (headless Chrome) at the **real tablet viewport** (landscape, then portrait) and the phone (375×667):
  - Key elements are visible and *not covered*: GOAL, total, tray blocks, Next Puzzle, mode buttons (checked with `document.elementFromPoint` at each center).
  - Nothing off-screen, no page scroll.
  - Touch targets ≥ 56px on tablet, ≥ 44px on phone.
- Tablet viewport: _TBD — read from the device (see "Measuring the tablet")._

## Layer 2 — Agent playtest (each new feature, ~5 min)
Scripted run through Quests (add, overshoot, subtract, 5-puzzle All Done), Shapes, Free Build at the tablet viewport. Review screenshots, not just pass/fail.

## Layer 3 — Parent device check (before son gets an update, ~5 min)
On the Honor tablet, from the home-screen icon:
- [ ] New version loaded (close and reopen the app; service worker updated)
- [ ] Works in airplane mode
- [ ] Sound and spoken prompts play; mute works
- [ ] Tap AND drag a block onto the tower
- [ ] Rotate to portrait and back: nothing clipped or covered
- [ ] Finish one puzzle, then tap Next Puzzle on the win banner

## Layer 4 — Kid playtest (every few updates, ~10 min) — the real test
- Hand it over with only: "Want to try my game?" Don't explain or help unless he's upset.
- Sit beside/behind him and note: where he **pauses**, asks "**what do I do?**", **taps something that doesn't respond**, **laughs**, **quits**.
- Afterwards ask: *What was the best part? What was boring or hard? What silly thing should I add?*
- Record a few lines in the log below. These notes outrank any AI opinion.

## Measuring the tablet
Open the installed app on the tablet → 🔒 Grown-Ups → note the "Screen" readout (CSS width × height and pixel ratio) in both orientations, then fill in Layer 1.

## Playtest log
| Date | Version | Who | What we saw | Action |
|---|---|---|---|---|
| 2026-12-31 | 68440f1 | Agent (headless) | Phone: top bar covers GOAL panel; win-banner Next unclickable. Tablet 1024×768 OK. Difficulty tap resets puzzle. | Measure real tablet; fix phone header |
