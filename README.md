# DDGD.io template

Template for browser games on [dandoesgamedev.github.io](https://dandoesgamedev.github.io/).
Each game gets its own repo, its own page at `https://dandoesgamedev.github.io/<repo>/`, and a card on the hub automatically.

## New game checklist

1. **Use this template** → owner **DanDoesGamedev**, name e.g. `giant-lob.io`, **Public**.
2. **Settings → Pages → Source: GitHub Actions** (one-time; the workflow can't switch this on itself).
3. Edit `ddgd.json` (title, tag, detail). Set `"status": "live"` when it's ready to show.
4. Replace `REPO` in `index.html`'s Open Graph tags; add a 1200×630 `og.jpg`.
5. Set the look: tokens at the top of `style.css`. Write the words in `data/text.json`, the people in `data/credits.json` and `CREDITS.md`, and choose the [licence](#licence).
6. Replace the example game at the bottom of `game.js`; keep the screens around it. Tick off [`specs/standards.md`](specs/standards.md).
7. Fill in `specs/design.md` (copy of the design template) and open issues from the **Epic** and **Feature** templates.
8. Push to `main`. The **Check and deploy** workflow publishes the page.
9. The hub lists the game on its next hourly **Sync games** run (or run it by hand in the hub repo's Actions tab).

## How the hub finds games

The hub scans every **public, non-archived, non-template** DanDoesGamedev repo for a `ddgd.json` at the root.

| `status` | On the hub |
|---|---|
| `live` | Card shown |
| `wip` | Card shown, tagged *in development* |
| `hidden` | Not shown |

## `ddgd.json`

| Field | Required | Meaning |
|---|---|---|
| `title` | yes | Card title |
| `tag` | yes | Short line under the card, e.g. `Walker puzzle · browser` |
| `detail` | yes | One sentence, max 140 characters |
| `status` | yes | `live`, `wip` or `hidden` |
| `version` | yes | e.g. `"1.0"` (no leading v). Shown as tiny `Title v1.0` text bottom-right while playing. Two numbers for alpha (`wip`) and beta (`live`); **`live` requires `1.0` or above**. Three numbers from `1.0.0` for a full release. The hub and badge show alpha and beta with `0.` in front (`1.3` as `0.1.3`) |
| `order` | no | Lower numbers come first (default 100) |
| `url` | no | Play link if not this repo's Pages URL (e.g. itch.io) |

## Version badge

`index.html` loads `/ddgd-version.js` from the hub. It reads `title` and `version` from this game's `ddgd.json` and shows them in very small text at the bottom right. Bump `version` when you ship a notable update.

Each version also gets a git tag, `alpha-v0.0.2`, `beta-v0.1.3` or `release-v1.0.0`, on the commit that set it. A full release starts at `1.0.0`, not from the beta number. The `tag` job in `deploy.yml` does this after a merge to `main`, so nobody has to remember.

If it covers something of yours:

- **Fixed element in the corner**: `:root { --ddgd-version-bottom: 40px; }`
- **Bottom bar that changes height**: add `data-ddgd-bottom-bar` to it; the badge stays above it

## Layout

| Path | What |
|---|---|
| `index.html` | Page shell; loads the hub pause menu (Resume / Settings / Return to title / Quit) |
| `game.js` | Entry point: wires the screens together, then a small example game to replace |
| `style.css` | The game's look. Tokens at the top drive every screen, the canvas and the pause menu |
| `shell/` | The parts every game needs (see *What a new game starts with*) |
| `specs/standards.md` | What every game must have, and where the template does it |
| `CREDITS.md`, `LICENSE` | Who made what, and the licence each game chooses |
| `specs/design.md` | Design plan: loop, rules, data schemas, MVP, roadmap (template to fill in) |
| `specs/decisions.md` | Append-only decisions log |
| `.github/ISSUE_TEMPLATE/` | **Epic** (one per game) and **Feature** (one thing per issue) |
| `data/` | Content as JSON (cards, units, levels) and `tunables.json` for feel constants |
| `scripts/validate-manifest.mjs` | Manifest check, run in CI |
| `scripts/check-data.mjs` | Words, settings, controls, library and credits check, run in CI |
| `stack/art/` | Optional art modules (see below). Not deployed |
| `scripts/art.mjs`, `scripts/validate-art.mjs` | Copy art modules into the game; check `art/art.json` |
| `.github/workflows/deploy.yml` | Check on PRs; check and deploy on `main` |

## What a new game starts with

Title, intro, first-time help, play, pause, outro, results, settings, library and credits all work from the first commit. To change what they show, edit the data:

| To change | Edit | Code |
|---|---|---|
| Any word on screen, or a translation | `data/text.json` | `shell/text.js`: `t('hud.found', { n, total })` |
| A setting (tabs: Sound, Display, Game, Controls, Accessibility, Extras) | `data/settings.json` | `shell/settings.js`: `get('captions')` |
| Default keys; players can remap them | `data/controls.json` | `shell/input.js`: `axis()`, `on('debug', fn)` |
| Difficulty | `data/difficulty.json`, only the tunables it changes | `game.js` |
| Library entries | `data/library.json` | `shell/library.js`: `meet('star')` |
| Credits | `data/credits.json` | `game.js` |
| Feel, live in play | Debug menu: a slider for every number in `data/tunables.json`, then *Copy tunables* | `shell/debug.js` |

- **Debug menu:** Settings > Extras > Debug mode, or `?debug` in the address. Then the `` ` `` key or the Debug button.
- **Sound:** every effect is a row in `data/sounds.json`, played with `play('id')` from `shell/sound.js`, so it shows in the sound test with its own level. Music and loops connect to `bus('music')` or `bus('ambience')`.
- **Your settings:** Export and Import in Settings > Extras (`shell/backup.js`). Progress is not included.
- **Saved data:** only through `shell/store.js`. Every game shares one origin, so its keys carry the game's name.
- **To try it locally:** `python3 -m http.server`. The pause menu comes from the hub, so it only appears once deployed.

## Licence

Every game has a licence, chosen for that game. There is no default: until one is chosen, `LICENSE` says all rights reserved, and `check-data.mjs` fails if the game is set to `live`. Write the choice in `LICENSE`, `licence` in `data/credits.json`, and `specs/decisions.md`.

| If you want | Use |
|---|---|
| Free to play, but not to share or redistribute; may be sold later | All rights reserved, with a line that says anyone may play it on its official page |
| Others may share and change it with credit, but not sell it | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |

**Before selling a game**, check that every asset in `CREDITS.md` allows commercial use.

## Interface conventions

Every DDGD game answers the same gestures, so players only learn them once. **Cairnhex** has all but the library working in Godot: `src/ui/hold_ring.gd`, `tips.gd`, `info_panel.gd` and `src/input/dir_input.gd` in its repo.

| Do this | Mouse | Touch |
|---|---|---|
| Inspect something in the game world | right-click | long press |
| Hovertext on an icon or readout | hover or click | tap |
| Its full popup | right-click, double-click or long press | long press or double tap |

- **Long press** always shows a gauge: a ring drawn in code, outline only, smaller than what it is on. It starts translucent and brightens as it fills.
  - Default 400 ms, from `long_press_ms` in `data/tunables.json`, with a dev option.
  - Released early, it drains at twice the speed it filled. Moving into a swipe cancels it.
  - Once full, it acts and is gone at once: no draining.
- **Left click is for playing** (move, use, attack), so it never needs a double-click.
- **Hovertext and popups are for display elements** (stats, icons, conditions, bars).
- **On a button, hovertext is for the mouse only:** a short tip and its key. Never on tap or long press, because the same press would work the button. So nothing a touch player needs may be only in there.
- **Button text never changes to show state** and never carries a key. Selected is a colour, new is a red dot, "press again to confirm" turns the button red.
- **Games where you select units:** left click selects, then orders. Right-click on empty ground lets go.
- **Info panel:** shows whatever is selected, the player by default on desktop. `i` opens the details, `X` closes it.
- **Library:** games with content to discover have a menu of everything met so far, in tabs by area (enemies, items and so on). Entries unlock as the player meets them. Until then: a grey outline, `???` and one teaser line. Stats read high, medium or low.

## Art modules (optional)

Rendering is swappable: pick a module and the game code stays the same. Modules are **copied** into the game (no build step); the game may edit its copy.

```bash
node scripts/art.mjs add sprite-static   # copies stack/art/.core + the module into art/modules/, lists it in art/art.json
node scripts/art.mjs update              # adds new files only; changed files are reported and kept
node scripts/validate-art.mjs            # modules installed, files exist, match rules resolve
```

`sprite-static`: one image per sprite, motion faked by squash/stretch/bob/tilt, plus particles. Details, layout and the module contract: [`stack/art/README.md`](stack/art/README.md). Load order is `.core`, then modules, then the game's own `art/modules/.game/` overrides.

## Gameplay screenshots

The hub carousel shows 2-3 gameplay frames per live game, crossfading while its card is focused. They are captured by the hub's **Capture gameplay shots** workflow from the deployed game, using the `shots` block in `ddgd.json`. It re-captures whenever this repo gets a new commit (about 10 minutes later, once Pages has deployed).

```json
"shots": {
  "steps":   [ { "click": "#btnPlay" }, { "text": "Level 1" }, { "wait": 3000 } ],
  "count":   3,
  "every":   2500,
  "between": [ { "down": "KeyD" } ],
  "clip":    "canvas"
}
```

| Field | Meaning |
|---|---|
| `steps` | Run once after load to get into gameplay: `click` (CSS selector), `text` (click visible text), `wait` (ms), `down` / `up` / `press` (key), `mouse` ([x, y]) |
| `count` | Frames to save (default 3) |
| `every` | Ms between frames (default 2500) |
| `between` | Steps run between frames, e.g. move the player |
| `clip` | Capture only this element (usually `canvas`) instead of the whole page |

**Too heavy to capture?** The capture machine has no graphics card, so a WebGL game can run at a frame a second there. Ship the pictures instead (JPEG, 1280×720, from the real game): `"shots": { "files": ["assets/shots/1.jpg", "assets/shots/2.jpg"] }`. No other field is needed.

Without a `shots` block a live game falls back to a single `assets/games/<slug>.jpg` on the hub, or a plain colour.
