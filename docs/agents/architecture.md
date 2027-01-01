# Architecture

p5 in global mode calls three functions of the page: `setup()` once, `draw()` on each frame and `keyPressed()` on each key.
Everything starts from them.

```
setup() ── camera, network and buttons ── changeState(0)

draw() ─┬─ state 0 ── trainNetwork()   shows the camera
        ├─ state 1 ── gameLoop()       match
        └─ state 2 ── gameOver()       game over

every 200 ms ── updatePrediction() ── currentPrediction ── Ship.update()
```

## One role per file

| File in `game/` | Role |
| --- | --- |
| `GameSetup.js` | Game variables, page setup, state changes (`changeState`) and keyboard |
| `GameAI.js` | Input: camera image during training and question to the network during the match |
| `Objects.js` | `Ship`, `Meteor` and `Star`: each one knows how to move (`update`) and how to draw itself (`display`) |
| `Game.js` | What happens in one frame of the match: move, draw, crash, bring a new meteor |
| `GameOver.js` | The game over screen |

## State

They are classic scripts: `let`, classes and functions at the top of a file are visible in the others. The state
(`gameState`, `currentPrediction`, `dodgeCount`, `ship`, `meteors`...) is declared **only** in `GameSetup.js`.

- Change the state **only through `changeState`**: it also resets the match, shows or hides the buttons and changes the notice.
- The network only writes to `currentPrediction`, and the ship only reads from it. To control the ship in another way (keyboard,
  for example), just write the same number, from -1 to 1.
- If the network fails, `updatePrediction` keeps the last value. Without that the position would become `NaN` and the ship would
  disappear.

## Where to put new code

- An object that shows on the screen: class in `Objects.js`, with `display` and `update`, created in `changeState` and called in
  `gameLoop`.
- A rule of one frame of the match: `Game.js`. A rule of a single object: a method of it, like `Meteor.countDodge`.
- A new state: a number in `gameState`, a branch in `draw` and one in `changeState`.
- A new file: `<script>` in `index.html`, in the right order, and the list in `tests/page.test.js`.

## Decisions

- **No modules.** `import` would require p5 in instance mode and change all the code, with no gain for a game of this size.
- **Libraries inside the repository**, so that the 2019 game keeps opening the same way. The MobileNet model, however, is
  downloaded from the internet by ml5.

## References

- [Organizing Code with Functions](https://p5js.org/tutorials/organizing-code-with-functions/), p5.js: a function of its own
  instead of a repeated block
- [How to Optimize Your Sketches](https://p5js.org/tutorials/how-to-optimize-your-sketches/), p5.js: prepare in `setup`, keep
  `draw` light
