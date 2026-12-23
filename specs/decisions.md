# Decisions (append-only)

Newest at the bottom. Never edit an old entry; add a new one that supersedes it.

| Date | Decision | Why | Supersedes |
|---|---|---|---|
| YYYY-MM-DD | | | |
| 2026-12-10 | Art modules live in `stack/art/` (SDDM-stack style) and are copied into games with `scripts/art.mjs`; load order `.core`, modules, `.game`; first module `sprite-static`. Prototyped and tested in Kageken first | Swap rendering pipelines per game without changing game logic | |
| 2026-12-23 | PR checks and live deploys use separate queues in `deploy.yml` | They shared one, so opening a PR cancelled the deploy that was running. Tested in KiLLBOB first | |
| 2026-12-23 | The template repo skips its own deploy (`is_template` check in `deploy.yml`); games made from it still deploy | It has no Pages site, so every merge showed a failure | |
