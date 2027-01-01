# Chuva Meteórica — guide for agents

Browser game controlled by the webcam, made in 2019 as a college assignment by **Estevão Simões and Paulo Cardoso**. The
player records examples of three movements, trains a network in the browser itself and dodges the meteors with the ship.
It is live at https://rcjrpaulo.github.io/chuva-meteorica/.

| File | When to read |
| --- | --- |
| `README.md` | Game rules, with the function that fulfills each one |
| `docs/agents/architecture.md` | Before creating or moving code in `game/` |
| `docs/agents/testing.md` | Before writing or changing a test |
| `docs/agents/skills/` | Guides to plan, implement, review, test and simplify |

## Language

Code, comments, tests, technical documentation and commits are in English; `README.md` is in Portuguese. Text that the player reads on the page stays in Portuguese.

## Absolute constraints

- **The game has no build.** GitHub Pages serves the root of `master`. `index.html` stays in the root and opens by just serving
  the folder. No bundler, TypeScript or `import` in the files of `game/`.
- **Do not update, format or edit `js/` and `bootstrap4/`.** They are third-party libraries. ml5 1.x removed
  `featureExtractor`, which is the basis of the control.
- **Keep the credits** of Estevão Simões and Paulo Cardoso.
- **The order of the `<script>` tags matters:** libraries first, then the five files of `game/`. `tests/page.test.js`
  checks it.
- **The camera images do not leave the browser.** Do not send or record them.
- Changed the number of a rule (speed, size, points)? `README.md` describes each one and changes with it.

## Stack

p5.js 0.6.1 (global mode) with p5.dom, ml5.js 0.x (MobileNet with regression) and Bootstrap 4, all versioned in the
repository. For the tools: Vitest, jsdom, ESLint, Prettier and Husky.

## Folder structure

```
index.html            page and order of the scripts
css/main.css          own style
game/                 game code, in classic scripts
js/, bootstrap4/      third-party libraries
tests/                tests; support/ has the fake p5 and ml5
```

## Commands

| Command | What it does |
| --- | --- |
| `python3 -m http.server 8000` | Serves the game at http://localhost:8000 (the camera only opens on localhost or HTTPS) |
| `npm test` (same as `npm run coverage`) | Tests, with a minimum coverage of 99% |
| `npm run lint` / `npm run lint:fix` | ESLint |
| `npm run format:check` / `npm run format` | Prettier |

## Lint, formatting and hooks

- `eslint.config.mjs` lists the p5 functions the game uses and the names one file of `game/` declares for the others.
  **Used a new p5 function or created a shared name? Add it to the list**, otherwise `no-undef` complains.
- Limits: 400 lines per file, 80 per function, complexity 15.
- Husky: `commit-msg` requires Conventional Commits, `pre-commit` runs lint-staged, `pre-push` runs lint and coverage.

## Git and publishing

- Main branch: `master`. **A merge into `master` publishes the site** within a few minutes, with or without a green CI: check
  before.
- Names, messages and commits in English, in the format `type(scope): description`.
- Pages runs the files through Jekyll: do not use double curly braces in a Markdown file.

## Security

There is no server, account or stored data. The camera only turns on with the permission of the browser. The high score is kept
in memory and is gone on reload.

## Definition of Done

- [ ] `npm run lint`, `npm run format:check` and `npm test` pass
- [ ] The game was opened by serving the folder: record examples, train, play, lose and restart with the space bar
- [ ] Changed a rule or moved a file? `README.md` follows
