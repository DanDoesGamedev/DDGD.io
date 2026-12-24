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
