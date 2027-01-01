import { describe, expect, it } from 'vitest';
import { openInMatch, openInTraining } from './support/openGame.js';

// Makes the meteor leave through the bottom of the screen (1 point) without touching the ship.
function dodge(game) {
  const meteor = game.read('meteors[0]');
  meteor.position.x = 60;
  meteor.position.y = 480 + meteor.size;
  meteor.velocity.x = 0;
  meteor.velocity.y = 1;
  game.frame();
}

// Puts the meteor on top of the ship: game over.
function crash(game) {
  const meteor = game.read('meteors[0]');
  meteor.position.x = game.read('ship.position');
  meteor.position.y = 430;
  meteor.velocity.x = 0;
  meteor.velocity.y = 0;
  game.frame();
}

describe('Game over (state 2)', () => {
  it('says on the page how to restart', () => {
    const game = openInMatch();

    crash(game);

    expect(game.read('gameState')).toBe(2);
    expect(game.info()).toBe('Aperte a barra de espaço para reiniciar o jogo');
  });

  it('writes a big "VOCÊ PERDEU", white with a red outline, in the middle of the screen', () => {
    const game = openInMatch();
    crash(game);
    game.drawings.length = 0;

    game.frame();

    expect(game.drawings[0]).toEqual(['background', 0]);
    expect(game.drawings.slice(-5)).toEqual([
      ['textAlign', 'center'],
      ['textSize', 64],
      ['fill', 255],
      ['stroke', 255, 0, 0],
      ['text', 'VOCÊ PERDEU', 320, 240],
    ]);
  });

  it('the stars keep falling, but the ship and the meteors stand still', () => {
    const game = openInMatch();
    game.set('currentPrediction', 1);
    game.frames(3);
    crash(game);
    const star = game.read('stars[0].position.y');
    const ship = game.read('ship.position');
    const meteor = game.read('meteors[0].position.y');

    game.frames(10);

    expect(game.read('stars[0].position.y')).toBe(star + 30);
    expect(game.read('ship.position')).toBe(ship);
    expect(game.read('meteors[0].position.y')).toBe(meteor);
    expect(game.read('gameState')).toBe(2);
  });

  it('keeps drawing the stars, the ship and every meteor', () => {
    const game = openInMatch();
    game.read('meteors').push(game.read('new Meteor()'));
    crash(game);
    game.drawings.length = 0;

    game.frame();

    const count = name => game.drawings.filter(([fn]) => fn === name).length;
    expect(count('point')).toBe(100);
    // Two ellipses of the ship and one of each meteor.
    expect(count('ellipse')).toBe(4);
  });

  it('does not score or bring a new meteor after the end', () => {
    const game = openInMatch();
    crash(game);
    game.window.frameCount = 3599;

    game.frame();

    expect(game.read('meteors.length')).toBe(1);
    expect(game.read('dodgeCount')).toBe(0);
  });
});

describe('Restart with the space bar', () => {
  it('starts another match: score at zero, ship in the middle and a single meteor', () => {
    const game = openInMatch();
    game.set('currentPrediction', 1);
    game.read('meteors').push(game.read('new Meteor()'));
    dodge(game);
    dodge(game);
    crash(game);
    expect(game.read('ship.position')).toBeGreaterThan(320);

    game.press(' ');

    expect(game.read('gameState')).toBe(1);
    expect(game.read('dodgeCount')).toBe(0);
    expect(game.read('ship.position')).toBe(320);
    expect(game.read('ship.velocity')).toBe(0);
    expect(game.read('meteors.length')).toBe(1);
    expect(game.read('meteors[0].position.y')).toBe(-85);
    expect(game.read('stars.length')).toBe(100);
  });

  it('the high score is kept from one match to the next', () => {
    const game = openInMatch();
    dodge(game);
    dodge(game);
    dodge(game);
    crash(game);

    game.press(' ');
    expect(game.info()).toBe('0 meteoros desviados. Maior pontuação: 3');

    dodge(game);
    expect(game.info()).toBe('1 meteoros desviados. Maior pontuação: 3');

    dodge(game);
    dodge(game);
    dodge(game);
    expect(game.info()).toBe('4 meteoros desviados. Maior pontuação: 4');
  });

  it('the high score starts at zero each time the page is opened', () => {
    const first = openInMatch();
    dodge(first);
    expect(first.read('highScore')).toBe(1);

    const second = openInMatch();

    expect(second.read('highScore')).toBe(0);
  });

  it('does not go back to training and does not start another camera reading', () => {
    const game = openInMatch();
    crash(game);

    game.press(' ');

    expect(game.isVisible('#buttons')).toBe(false);
    expect(game.isVisible('#train')).toBe(false);
    expect(game.regressor.train).toHaveBeenCalledTimes(1);
    expect(game.window.setInterval).toHaveBeenCalledTimes(1);
  });

  it('another key does not restart', () => {
    const game = openInMatch();
    crash(game);

    game.press('a');
    game.press('Enter');

    expect(game.read('gameState')).toBe(2);
  });

  it('during the match the space bar does nothing', () => {
    const game = openInMatch();
    dodge(game);

    game.press(' ');

    expect(game.read('gameState')).toBe(1);
    expect(game.read('dodgeCount')).toBe(1);
  });

  it('during training the space bar does nothing', () => {
    const game = openInTraining();

    game.press(' ');

    expect(game.read('gameState')).toBe(0);
    expect(game.isVisible('#buttons')).toBe(true);
  });
});
