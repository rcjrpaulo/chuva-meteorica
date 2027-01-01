# Tests

`npm test` runs Vitest and measures the coverage of the files in `game/`, with a minimum of 99% in lines, functions, branches
and statements (`vitest.config.mjs`).

## How it works

`tests/support/openGame.js` reads the real `index.html`, takes the `<script>` tags of the game in the order of the page and runs
each one as a plain script in a jsdom page. `fakeP5.js` and `fakeMl5.js` take the place of p5 and ml5. Each call opens a new
page, with everything reset.

| Function | What for |
| --- | --- |
| `openGame()` | Page loaded, before `setup()` |
| `openInTraining()` | After `setup()` |
| `openInMatch()` | Training finished, match starting |
| `game.frame()`, `game.frames(n)` | Advances frames |
| `game.click(label)`, `game.press(key)` | Actions of the player |
| `game.reportTraining(loss)`, `game.answerPrediction(error, value)` | Answers of the network; `null` ends the training |
| `game.read(code)`, `game.set(name, value)` | Reads or changes a variable of the page |
| `game.rolls.next = [...]` | Next random rolls, from 0 to 1; without it, it is always the middle of the range |
| `game.drawings` | Everything that was told to be drawn, in order |

## Conventions

- One file per subject: `training`, `game`, `gameOver`, `objects`, `page`.
- The title states in English a rule that `README.md` describes in Portuguese. The text of the page is checked in Portuguese.
- The **order and the number of calls to `random`** are checked. Changing the order of the rolls changes the test.
- A p5 function that is not simulated yet has to go into `fakeP5.js`.

## What the tests do not see

Camera, MobileNet and real drawing. For that, open the game in Chrome. Without a webcam, the options
`--use-fake-device-for-media-stream --use-fake-ui-for-media-stream` provide a test camera.
