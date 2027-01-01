import { describe, expect, it } from 'vitest';
import { openGame, openInMatch, openInTraining } from './support/openGame.js';

const TRAINING_EXPLANATION =
  'Fique na posição desejada em frente à câmera e clique no comando que quer que seja usado para tal posição.';

describe('When the page opens (setup)', () => {
  it('before setup the game is already in the training state (0), with no score', () => {
    const game = openGame();

    expect(game.read('gameState')).toBe(0);
    expect(game.read('currentPrediction')).toBe(0);
    expect(game.read('highScore')).toBe(0);
  });

  it('creates the 640 x 480 screen, black, inside #canvas', () => {
    const game = openInTraining();

    expect(game.window.createCanvas).toHaveBeenCalledWith(640, 480);
    expect(game.document.querySelector('#canvas canvas')).not.toBeNull();
    expect(game.drawings.slice(0, 2)).toEqual([
      ['background', 0],
      ['noStroke', 30],
    ]);
  });

  it('turns the camera on and keeps its video hidden', () => {
    const game = openInTraining();

    expect(game.window.createCapture).toHaveBeenCalledWith('video', expect.any(Function));
    expect(game.camera.element.elt.tagName).toBe('VIDEO');
    expect(game.camera.element.elt.style.display).toBe('none');
  });

  it('prepares MobileNet as a regression on top of the camera video', () => {
    const game = openInTraining();

    expect(game.ml5.featureExtractor).toHaveBeenCalledWith('MobileNet', expect.any(Function));
    expect(game.extractor.regression).toHaveBeenCalledWith(game.camera.element, expect.any(Function));
    expect(game.read('regressor')).toBe(game.regressor);
  });

  it('logs to the console when the camera, MobileNet and the model load', () => {
    const game = openInTraining();
    expect(game.consoleMessages).toEqual([]);

    game.camera.load();
    game.ml5.featureExtractor.mock.lastCall[1]();
    game.extractor.regression.mock.lastCall[1]();

    expect(game.consoleMessages).toEqual(['Video loaded', 'MobileNet loaded', 'Model loaded']);
  });

  it('starts in training: explanation on the screen and buttons showing', () => {
    const game = openInTraining();

    expect(game.read('gameState')).toBe(0);
    expect(game.info()).toBe(TRAINING_EXPLANATION);
    expect(game.isVisible('#buttons')).toBe(true);
    expect(game.isVisible('#train')).toBe(true);
  });

  it('creates three example buttons in #buttons and "Começar" in #train', () => {
    const game = openInTraining();

    const exampleButtons = [...game.document.querySelectorAll('#buttons button')];
    expect(exampleButtons.map(button => button.textContent)).toEqual([
      'Mover para a esquerda',
      'Sem movimento',
      'Mover para a direita',
    ]);
    const trainingButtons = [...game.document.querySelectorAll('#train button')];
    expect(trainingButtons.map(button => button.textContent)).toEqual(['Começar']);
    for (const button of [...exampleButtons, ...trainingButtons]) {
      expect(button.className).toBe('btn btn-primary');
    }
  });
});

describe('Training (state 0)', () => {
  it.each([
    ['Mover para a esquerda', -1],
    ['Sem movimento', 0],
    ['Mover para a direita', 1],
  ])('each click on "%s" records 10 camera examples with the value %i', (label, value) => {
    const game = openInTraining();

    game.click(label);

    expect(game.regressor.addImage).toHaveBeenCalledTimes(10);
    expect(game.regressor.addImage.mock.calls).toEqual(Array(10).fill([value]));

    game.click(label);

    expect(game.regressor.addImage).toHaveBeenCalledTimes(20);
  });

  it('shows the mirrored camera image on each frame, over the whole screen', () => {
    const game = openInTraining();
    game.drawings.length = 0;

    game.frame();

    expect(game.drawings).toEqual([
      ['translate', 640, 0],
      ['scale', -1, 1],
      ['image', game.camera.element, 0, 0, 640, 480],
    ]);
  });

  it('there is no match during training: no ship, no meteors and no stars', () => {
    const game = openInTraining();

    game.frames(5);

    expect(game.read('ship')).toBeUndefined();
    expect(game.read('meteors')).toBeUndefined();
    expect(game.read('stars')).toBeUndefined();
    expect(game.window.ellipse).not.toHaveBeenCalled();
    expect(game.window.text).not.toHaveBeenCalled();
  });

  it('"Começar" shows the waiting notice and tells the network to train', () => {
    const game = openInTraining();

    game.click('Começar');

    expect(game.info()).toBe('Carregando... Por favor, aguarde');
    expect(game.regressor.train).toHaveBeenCalledTimes(1);
    expect(game.read('gameState')).toBe(0);
  });

  it('while training runs, it only logs the loss to the console and stays in training', () => {
    const game = openInTraining();
    game.click('Começar');

    game.reportTraining('0.52000');
    game.reportTraining('0.31000');

    expect(game.consoleMessages).toEqual(['0.52000', '0.31000']);
    expect(game.read('gameState')).toBe(0);
    expect(game.isVisible('#buttons')).toBe(true);
    expect(game.window.setInterval).not.toHaveBeenCalled();
  });

  it('when training ends (null loss) the match starts and the camera is read every 200 ms', () => {
    const game = openInTraining();
    game.click('Começar');

    game.reportTraining(null);

    expect(game.consoleMessages).toEqual(['Ready', null]);
    expect(game.window.setInterval).toHaveBeenCalledTimes(1);
    expect(game.window.setInterval).toHaveBeenCalledWith(game.read('updatePrediction'), 200);
    expect(game.read('gameState')).toBe(1);
    expect(game.isVisible('#buttons')).toBe(false);
    expect(game.isVisible('#train')).toBe(false);
    expect(game.info()).toBe('0 meteoros desviados. Maior pontuação: 0');
  });
});

describe('Camera reading during the match (updatePrediction)', () => {
  it('asks the network which way to go on each interval', () => {
    const game = openInMatch();
    expect(game.regressor.predict).not.toHaveBeenCalled();

    game.runInterval();
    game.runInterval();

    expect(game.regressor.predict).toHaveBeenCalledTimes(2);
  });

  it('the answer of the network becomes the current command of the ship', () => {
    const game = openInMatch();

    game.runInterval();
    game.answerPrediction(undefined, -0.8);
    expect(game.read('currentPrediction')).toBe(-0.8);

    game.runInterval();
    game.answerPrediction(undefined, 0.3);
    expect(game.read('currentPrediction')).toBe(0.3);
    expect(game.consoleMessages).toEqual(['Ready', null]);
  });

  it('if the network fails, it logs to the console and keeps the last command', () => {
    const game = openInMatch();
    game.runInterval();
    game.answerPrediction(undefined, 0.6);

    game.runInterval();
    game.answerPrediction('camera off');

    expect(game.consoleMessages).toContain('Error: camera off');
    expect(game.read('currentPrediction')).toBe(0.6);
  });

  it('a network error does not break the ship: it stays on the screen and keeps obeying', () => {
    const game = openInMatch();
    game.read('meteors')[0].velocity.y = 0;
    game.runInterval();
    game.answerPrediction('camera off');

    game.frames(3);

    expect(game.read('ship.position')).toBe(320);
    expect(game.read('ship.velocity')).toBe(0);
  });
});
