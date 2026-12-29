# Standards

What every DDGD game has. The Snowmen is the reference for quality (Dan, 2026-12-26). A game may leave one out only if Dan says so, with the reason in [`decisions.md`](decisions.md).

**Checked** = `scripts/check-data.mjs` fails without it. Everything else is checked by playing.

## Must have

| Standard | What it means | In the template | Checked |
|---|---|---|---|
| Settings | Tabs. Volume per kind of sound with a percentage, a sound test (every sound by name, a play button and its own level), export and import of settings, difficulty, display, controls. Same screen from the title and the pause menu; things that would change a score are locked during play | `data/settings.json` | yes |
| Accessibility | Text size, high contrast, reduced motion and flashing (follows the device at first), captions. Never colour alone. Everything works by keyboard, with a visible focus | Accessibility tab, `say()` in `game.js` | settings only |
| Remappable controls | A taken key swaps places. Escape is reserved. On-screen text shows the player's own keys | `data/controls.json` | yes |
| Intro and outro | Skippable from the first second. Once seen, they can be replayed from Settings > Extras | `story` in `data/text.json` | no |
| Credits and licence | In the game and in the repo. Each game chooses its own licence before it goes live. Everything from someone else has its author, licence and link | `data/credits.json`, `CREDITS.md`, `LICENSE` | they exist, and a live game has chosen |
| Debug menu | Off by default, reachable by key and by touch. Can win, unlock, spawn and tune. A run that used it sets no score | `shell/debug.js` | the setting exists |
| Own look | One theme for every screen, the pause menu included | Tokens in `style.css` | no |
| Plain title screen | The game's name and the buttons. No subtitle, slogan or mood line | `#title` in `index.html` | yes |
| Data in JSON | Content, feel, sounds and difficulty are rows in `data/` that can be changed without code. `_about` in a file explains it; keys starting with `_` are notes | `data/` | yes |
| Words in JSON | Every word, so the game can be translated and read aloud | `data/text.json` | yes |
| Library | Tabs. Not met yet: outline, `???`, one teaser line. Met: picture, description, stats as high, medium or low, and how it changes with the number of players. Has the best scores. A short message says when an entry is new | `data/library.json` | yes |
| Phone | Playable by touch at 390×844, unless Dan says otherwise | Drag to move | no |
| More players | Decided on purpose in `specs/design.md`: how it works, or why not | Section 4 there | no |

## How it should feel

- **Every action answers.** Something moves, sounds or sparks within a tenth of a second. Menus arrive fast (under 0.2 s) and never make the player wait.
- **Small effects, many of them.** Rare and important things are the loudest, frequent ones the quietest. Repeated sounds vary a little in pitch and never pile up.
- **Danger is shown before it lands.**
- **Effects never change the result.** Drawing and particles use their own randomness, not the game's.
- **Teach when it first matters:** one idea at a time, once, and it can be read again later.
- **Show the change, not only the number:** better in green, worse in red, both with a sign.
- **Hold still while the player reads.** Cards and menus that need a decision pause a game that can be paused.

## How it is built

- **One definition.** Something shared (a condition, a trait, a sound) is one row that others point to. Its description uses the same words everywhere, with numbers filled in from the data.
- **Drawn once, stamped many times.** Pre-draw what repeats; redraw the interface only when it changes.
- **Hand-made levels say so in their data**, so a generator never overwrites them. Generated ones are the same every time for the same seed.
- **Tests build every card and entry**, so one that no longer fits is found before a player sees it.
- **Playtest notes become one PR per pass**, with every change written in `specs/`.

## Left out on purpose

From The Snowmen, but not for every game: Godot, art drawn only in code, itch.io publishing, the paper card look, and its two decision files (games here have one, `decisions.md`).
