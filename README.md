# Chuva Meteórica

[![CI](https://github.com/rcjrpaulo/chuva-meteorica/actions/workflows/ci.yml/badge.svg)](https://github.com/rcjrpaulo/chuva-meteorica/actions/workflows/ci.yml)

**Play it on the site: [rcjrpaulo.github.io/chuva-meteorica](https://rcjrpaulo.github.io/chuva-meteorica/)**

Browser game controlled by the webcam, made in 2019 as a college assignment by
Estevão Simões and Paulo Cardoso. The name means "meteor shower" and the page is in Brazilian Portuguese.

You teach the game with your own image: you record examples of "move to the left", "do not move"
and "move to the right", train it, and then dodge the meteors with the ship by moving your body in front of the
camera.

## Technical highlights

- **The network is trained in the browser of whoever plays.** The pre-trained MobileNet extracts the features of the image and a
  regression learns, from your examples, a number between left (-1) and right (1). No image leaves the
  computer.
- **No build and no installation:** plain HTML, CSS and scripts, served straight from the main branch by GitHub Pages.
- **Tests of the whole game without a camera or internet:** the real scripts run in a simulated page, with a fake p5 and a
  fake ml5, and randomness is controlled. Score, crash, friction and difficulty can be checked frame by frame.

## Screens

Screenshots of the live site. Click to open it. The green image is the test camera of the browser, in place of the webcam.

<a href="https://rcjrpaulo.github.io/chuva-meteorica/"><img src="docs/screenshots/game.png" alt="Ship dodging a meteor" width="800"></a>

| Training |
| --- |
| <a href="https://rcjrpaulo.github.io/chuva-meteorica/"><img src="docs/screenshots/training.png" alt="Training screen, with the camera image and the movement buttons" height="300"></a> |

## How to play

Open the [site](https://rcjrpaulo.github.io/chuva-meteorica/) or run it on your computer. The browser only allows the camera on `localhost` or over
HTTPS, so serve the folder:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`, allow the camera, record some examples of each movement, click
"Começar" (start) and play.

## Rules

The game has three states (`gameState`, in `game/GameSetup.js`): training (0), match (1) and game
over (2).

### Training

- The screen is 640 by 480 and shows the mirrored camera image (`trainNetwork`).
- Each click on "Mover para a esquerda" (move left), "Sem movimento" (no movement) or "Mover para a direita" (move right)
  records 10 examples of the camera image with the value -1, 0 or 1 (`createExamplesButton`).
- "Começar" shows "Carregando... Por favor, aguarde" (loading, please wait) and trains the network. When the training ends, the
  buttons disappear and the match starts.
- Without any recorded example the training does not move on and the waiting notice stays on the screen (the error only shows
  in the browser console). Just record the examples and click "Começar" again.

### Match

- It starts with the score at zero, the ship still in the middle, one meteor above the screen and 100 stars
  (`changeState`).
- Every 200 milliseconds the game asks the network which way to go (`updatePrediction`). The
  answer is a number: close to -1 is left, close to 0 is still, close to 1 is right. If the
  network fails, the last answer remains valid.
- **Ship** (`Ship`, in `game/Objects.js`): on each frame it gains speed equal to the answer times 5 and
  loses a quarter through friction. It moves at most 8 points per frame and does not leave the screen: it stops 50
  points from each edge.
- **Meteor** (`Meteor`): it spawns above the screen with a size from 50 to 120, falls 1 to 3 points per
  frame and moves up to 3 to one of the sides. When it hits a side wall, it comes back.
- **Points**: a meteor that leaves completely through the bottom of the screen is worth 1 point and goes back to the top with a new
  size, place and speed. The score and the high score show above the screen. The high
  score lasts while the page is open; on reload, it goes back to zero.
- **Crash** (`collidesWith`): it happens when the distance between the center of the ship and that of the meteor,
  squared, is less than (half the ship)² + (half the meteor)². In practice the two need to
  overlap a little: a light touch does not count. After a crash, the match is over (`gameLoop`, in
  `game/Game.js`).
- **Difficulty**:
  - From the 10th dodge on, the maximum speed of the meteor that comes back becomes 3 plus a tenth
    of the score (4 with 10 points, 6 with 30), downwards and to the right. To the left the maximum
    is still 3.
  - One extra meteor comes in every 3600 frames (about 1 minute, counting from when the page
    was opened) and, apart from that, each frame has a 1 in 10 thousand chance of bringing one more (`gameLoop`).

### Game over

- "VOCÊ PERDEU" (you lost) shows in the middle of the screen. The stars keep falling; the ship and the meteors stand
  still (`gameOver`, in `game/GameOver.js`).
- The space bar starts another match, without going through training: score at zero, ship in the middle and
  a single meteor. The high score is kept (`keyPressed`).
- Other keys do nothing, and the space bar only works at game over.

## Development

It needs Node 22 or newer.

```bash
npm install
npm test               # tests and coverage
npm run lint           # ESLint (lint:fix fixes what it can)
npm run format:check   # Prettier (format applies it)
```

The tests are in `tests/` and use Vitest and jsdom. They open `index.html`, load the five
game files in the same order as the browser and replace p5 and ml5 with fake versions
(`tests/support/`), so that they do not depend on a camera or the internet.

The command also measures the coverage of the five game files and fails if it is below 99%. The report is in `coverage/index.html`.

`package.json` exists only for the tests and the tools. To play, there is nothing to install. The organization of the
code, the rules of the repository and the guides for AI agents are in [AGENTS.md](AGENTS.md).

## How it was made

- [p5.js](https://p5js.org) 0.6.1 for the drawing and the camera
- [ml5.js](https://ml5js.org) 0.x: MobileNet `featureExtractor` with regression, trained in the browser
- Bootstrap 4

The libraries are kept inside the repository (`js/`, `bootstrap4/`) and were left in their original
versions on purpose: ml5 1.x removed `featureExtractor`, so updating would mean
rewriting the intelligence part of the game.
