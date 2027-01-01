// Opens the game the way the browser does: reads index.html, takes the <script> tags of the game in the
// order they appear and runs each one as a plain script (not a module) in the same page. This way the `let`,
// the classes and the functions of a file are visible to the others, just like in the browser.
//
// The libraries in js/ and bootstrap4/ are not loaded: a fake p5 and a fake ml5 take their place.
// Each openGame() is a new page, with everything reset.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';
import { vi } from 'vitest';
import { createFakeMl5 } from './fakeMl5.js';
import { installFakeP5 } from './fakeP5.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LIBRARY_FOLDERS = ['js/', 'bootstrap4/'];

// Compiles each file only once, with the address of the real file.
// That address is what makes the coverage count towards the game file.
const compiled = new Map();
function compile(file) {
  if (!compiled.has(file)) {
    const filePath = path.join(ROOT, file);
    const code = fs.readFileSync(filePath, 'utf8');
    compiled.set(file, new vm.Script(code, { filename: pathToFileURL(filePath).href }));
  }
  return compiled.get(file);
}

export function openGame() {
  const consoleMessages = [];
  const pageConsole = new VirtualConsole();
  pageConsole.on('log', (...parts) => consoleMessages.push(parts.length === 1 ? parts[0] : parts));

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const dom = new JSDOM(html, {
    url: 'http://localhost:8000/',
    runScripts: 'outside-only',
    virtualConsole: pageConsole,
  });
  const { window } = dom;
  const { document } = window;

  const p5 = installFakeP5(window);
  const { ml5, extractor, regressor } = createFakeMl5();
  window.ml5 = ml5;
  window.setInterval = vi.fn();

  const scripts = [...document.querySelectorAll('script[src]')].map(script => script.getAttribute('src'));
  const gameScripts = scripts.filter(src => !LIBRARY_FOLDERS.some(folder => src.startsWith(folder)));

  const page = dom.getInternalVMContext();
  for (const file of gameScripts) {
    compile(file).runInContext(page);
  }

  const game = {
    window,
    document,
    scripts,
    gameScripts,
    consoleMessages,
    drawings: p5.drawings,
    rolls: p5.rolls,
    camera: p5.camera,
    ml5,
    extractor,
    regressor,

    // Reads a variable or expression of the page, as in the browser console: read('ship.position').
    read(code) {
      return vm.runInContext(code, page);
    },

    // Changes the value of a variable of the page: set('currentPrediction', 1).
    set(name, value) {
      vm.runInContext(`(value) => { ${name} = value; }`, page)(value);
    },

    info() {
      return document.querySelector('#info').innerHTML;
    },

    isVisible(selector) {
      return document.querySelector(selector).style.display !== 'none';
    },

    button(label) {
      const found = [...document.querySelectorAll('button')].find(button => button.textContent === label);
      if (!found) {
        throw new Error(`Button "${label}" does not exist on the page`);
      }
      return found;
    },

    click(label) {
      game.button(label).click();
    },

    // p5 calls setup() once when the page loads.
    setup() {
      window.setup();
    },

    // p5 adds 1 to frameCount and calls draw() on each frame.
    frame() {
      window.frameCount += 1;
      window.draw();
    },

    frames(count) {
      for (let i = 0; i < count; i++) {
        game.frame();
      }
    },

    // p5 stores the key in `key` and calls keyPressed().
    press(pressedKey) {
      window.key = pressedKey;
      window.keyPressed();
    },

    // The neural network reports the training progress: one loss per batch and null when it ends.
    reportTraining(loss) {
      regressor.train.mock.lastCall[0](loss);
    },

    // The fake setInterval does not run by itself: the test makes the 200 ms "go by" by calling this.
    runInterval() {
      for (const [fn] of window.setInterval.mock.calls) {
        fn();
      }
    },

    // The neural network answers the last prediction question.
    answerPrediction(error, value) {
      regressor.predict.mock.lastCall[0](error, value);
    },
  };

  return game;
}

// Page loaded and setup() already called: training screen.
export function openInTraining() {
  const game = openGame();
  game.setup();
  return game;
}

// Training finished: match starting.
export function openInMatch() {
  const game = openInTraining();
  game.click('Começar');
  game.reportTraining(null);
  return game;
}
