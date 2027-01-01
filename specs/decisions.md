# Decisions (append-only)

Newest at the bottom. Never edit an old entry; add a new one that supersedes it.

| Date | Decision | Why | Supersedes |
|---|---|---|---|
| YYYY-MM-DD | | | |
| 2026-12-10 | Art modules live in `stack/art/` (SDDM-stack style) and are copied into games with `scripts/art.mjs`; load order `.core`, modules, `.game`; first module `sprite-static`. Prototyped and tested in Kageken first | Swap rendering pipelines per game without changing game logic | |
| 2026-12-23 | PR checks and live deploys use separate queues in `deploy.yml` | They shared one, so opening a PR cancelled the deploy that was running. Tested in KiLLBOB first | |
| 2026-12-23 | The template repo skips its own deploy (`is_template` check in `deploy.yml`); games made from it still deploy | It has no Pages site, so every merge showed a failure | |
| 2026-12-23 | Every version gets a git tag (`v1.3`) from a `tag` job in `deploy.yml`, on the commit that set it in `ddgd.json`; it also fills in missing past ones. Skipped in the template repo | Versions had nothing in git to go back to. Tested on a scratch copy of The Tunnels | |
| 2026-12-23 | Shared interface conventions: long-press ring, hovertext and popups on display icons, info panel, library with tabs | Dan's call; first built in Cairnhex, so players learn the gestures once | |
| 2026-12-24 | With a mouse, right-click inspects and left click plays; the long-press ring is gone at once when it activates | Dan's call after playing Cairnhex: double-clicking to move was annoying | Click to inspect in the 2026-12-23 conventions |
| 2026-12-26 | The Snowmen's conventions become the template's: words as data, one definition per shared thing, docs change with the code, library teasers, debug runs set no score, credits and licence in the game. List: `standards.md` | Dan: The Snowmen is the current standard | |
| 2026-12-26 | The template ships working screens in `shell/` (settings, remapping, accessibility, library, credits, intro and outro, debug) with a small example game | Dan asked for the standards to be present in the template, not only written down. Covers parts of #2, #4, #5, #7, #9 and #11 | |
| 2026-12-26 | Keys can be remapped; a taken key swaps places; Escape is reserved | Dan's list, and how The Snowmen does it | The "none" recommendation in #15 |
| 2026-12-26 | A button may have hovertext for the mouse: a tip and its key. Still never on tap or long press | Every button in The Snowmen has one | "Never on a button" in the 2026-12-23 conventions |
| 2026-12-26 | New games start as CC BY-NC 4.0 | Same as The Snowmen; change `LICENSE` and `data/credits.json` per game | |
| 2026-12-26 | Title screens have no subtitle or tagline, only the name and the buttons. `check-data.mjs` fails on any other text there | Dan: does not like the AI-style tagline | |
| 2026-12-26 | Every game has a licence and chooses its own; no default. Until then `LICENSE` says all rights reserved, and a `live` game fails the check | Dan: having a licence is the convention, not using the same one as The Snowmen | New games start as CC BY-NC 4.0 |
| 2026-12-29 | Tags are `alpha-v0.X.X`, `beta-v0.X.X` or `release-vX.X.X`; a full release restarts at `1.0.0`. The tag job replaces old `vX.X` tags | Dan: stage must be visible and full release does not inherit prerelease numbers | Plain `v1.3` tags (2026-12-23) |
| 2026-12-29 | Every game has a sound test (every sound by name, play button, own level on top of its group's) and can export and import its settings as a file. Effects are rows in `data/sounds.json` | Dan asked for both in the template | per-game only, as first built in The Tunnels |
| 2026-12-31 | AI never completes an open issue labelled `ai-await-testing`, `ai-needs-decision`, `ai-pending-question` or `ai-suspended` unless it is also labelled `ai-approved`, and never adds `ai-approved` | Dan: the labels hold work back until he allows it | |
| 2027-01-01 | The `decision` and `approved` labels are gone. A choice is an `ai-needs-decision` issue, and `ai-approved` lets it start | Dan: one set of labels | `decision` and `approved` |
