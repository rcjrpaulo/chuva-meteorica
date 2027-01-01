import { describe, expect, it } from 'vitest';
import { openInMatch } from './support/openGame.js';

function count(game, name) {
  return game.drawings.filter(([fn]) => fn === name).length;
}

// Takes the meteor out of the way: it stands still up there, far from the ship.
function parkMeteor(meteor) {
  meteor.position.x = 320;
  meteor.position.y = -85;
  meteor.velocity.x = 0;
  meteor.velocity.y = 0;
}

// Puts the meteor on top of the ship, whose center is at (320, 430).
function throwAtShip(meteor) {
  meteor.position.x = 320;
  meteor.position.y = 430;
  meteor.velocity.x = 0;
  meteor.velocity.y = 0;
}

// Leaves the meteor one frame away from leaving through the bottom of the screen, far from the ship.
function letPass(meteor) {
  meteor.position.x = 60;
  meteor.position.y = 480 + meteor.size;
  meteor.velocity.x = 0;
  meteor.velocity.y = 1;
}

describe('Start of the match (state 1)', () => {
  it('score at zero, ship in the middle, one meteor above the screen and 100 stars', () => {
    const game = openInMatch();

    expect(game.read('gameState')).toBe(1);
    expect(game.read('dodgeCount')).toBe(0);
    expect(game.read('ship.position')).toBe(320);
    expect(game.read('meteors.length')).toBe(1);
    expect(game.read('meteors[0].position.y')).toBe(-85);
    expect(game.read('stars.length')).toBe(100);
    expect(game.info()).toBe('0 meteoros desviados. Maior pontuação: 0');
  });

  it('the training buttons disappear', () => {
    const game = openInMatch();

    expect(game.isVisible('#buttons')).toBe(false);
    expect(game.isVisible('#train')).toBe(false);
  });
});

describe('Each frame of the match (gameLoop)', () => {
  it('clears the screen and draws the 100 stars, the ship and the meteor', () => {
    const game = openInMatch();
    game.drawings.length = 0;

    game.frame();

    expect(game.drawings[0]).toEqual(['background', 0]);
    expect(count(game, 'background')).toBe(1);
    expect(count(game, 'point')).toBe(100);
    // Two ellipses of the ship (body and window) and one of the meteor.
    expect(count(game, 'ellipse')).toBe(3);
    expect(game.window.image).not.toHaveBeenCalled();
    expect(game.window.text).not.toHaveBeenCalled();
  });

  it('moves the stars, the ship and the meteor', () => {
    const game = openInMatch();
    game.set('currentPrediction', 1);

    game.frame();
    game.frame();

    expect(game.read('stars[0].position.y')).toBe(246);
    expect(game.read('ship.position')).toBe(323.75);
    expect(game.read('meteors[0].position.y')).toBe(-81);
  });

  it('the ship goes to the side the camera tells it to', () => {
    const game = openInMatch();
    parkMeteor(game.read('meteors[0]'));

    game.runInterval();
    game.answerPrediction(undefined, -1);
    game.frames(10);
    const onTheLeft = game.read('ship.position');

    game.runInterval();
    game.answerPrediction(undefined, 1);
    game.frames(30);
    const onTheRight = game.read('ship.position');

    expect(onTheLeft).toBeLessThan(320);
    expect(onTheRight).toBeGreaterThan(320);
  });

  it('a meteor that goes past the bottom is worth a point and the match goes on', () => {
    const game = openInMatch();
    letPass(game.read('meteors[0]'));

    game.frame();

    expect(game.read('dodgeCount')).toBe(1);
    expect(game.info()).toBe('1 meteoros desviados. Maior pontuação: 1');
    expect(game.read('gameState')).toBe(1);
    expect(game.read('meteors.length')).toBe(1);
    expect(game.read('meteors[0].position.y')).toBe(-85);
  });

  it('without a crash the match goes on', () => {
    const game = openInMatch();
    parkMeteor(game.read('meteors[0]'));

    game.frames(50);

    expect(game.read('gameState')).toBe(1);
  });

  it('a meteor that hits the ship ends the match', () => {
    const game = openInMatch();
    throwAtShip(game.read('meteors[0]'));

    game.frame();

    expect(game.read('gameState')).toBe(2);
    expect(game.info()).toBe('Aperte a barra de espaço para reiniciar o jogo');
    expect(game.isVisible('#buttons')).toBe(false);
    expect(game.isVisible('#train')).toBe(false);
  });

  it('the game over screen already shows in the same frame as the crash', () => {
    const game = openInMatch();
    throwAtShip(game.read('meteors[0]'));

    game.frame();

    expect(game.window.text).toHaveBeenCalledWith('VOCÊ PERDEU', 320, 240);
  });

  it('with several meteors, one hit is enough', () => {
    const game = openInMatch();
    const meteors = game.read('meteors');
    meteors.push(game.read('new Meteor()'), game.read('new Meteor()'));
    parkMeteor(meteors[0]);
    throwAtShip(meteors[1]);
    letPass(meteors[2]);

    game.frame();

    expect(game.read('gameState')).toBe(2);
    // The frame of the crash finishes updating the other meteors: the third one still scores.
    expect(game.read('dodgeCount')).toBe(1);
  });

  it('standing in the middle, the first meteor (which falls straight) hits the ship', () => {
    const game = openInMatch();

    game.frames(232);
    expect(game.read('gameState')).toBe(1);

    game.frame();
    expect(game.read('gameState')).toBe(2);
    expect(game.read('meteors[0].position.y')).toBe(381);
    expect(game.read('dodgeCount')).toBe(0);
  });
});

describe('Difficulty: extra meteors', () => {
  it('a new meteor comes in every 3600 frames (about 1 minute)', () => {
    const game = openInMatch();
    parkMeteor(game.read('meteors[0]'));

    game.window.frameCount = 3598;
    game.frame();
    expect(game.read('meteors.length')).toBe(1);

    game.frame();
    expect(game.window.frameCount).toBe(3600);
    expect(game.read('meteors.length')).toBe(2);

    game.frame();
    expect(game.read('meteors.length')).toBe(2);

    game.window.frameCount = 7199;
    game.read('meteors').forEach(parkMeteor);
    game.frame();
    expect(game.read('meteors.length')).toBe(3);
  });

  it('none comes in before 3600 frames are complete, not even at smaller multiples', () => {
    const game = openInMatch();
    parkMeteor(game.read('meteors[0]'));

    for (const frame of [36, 360, 900, 1800, 2400]) {
      game.window.frameCount = frame - 1;
      game.frame();
    }

    expect(game.read('meteors.length')).toBe(1);
  });

  it('apart from that, each frame has a 1 in 10 thousand chance of bringing a new meteor', () => {
    const game = openInMatch();
    parkMeteor(game.read('meteors[0]'));

    game.rolls.next = [0.0001];
    game.frame();
    expect(game.read('meteors.length')).toBe(1);

    game.rolls.next = [0.00009];
    game.frame();
    expect(game.read('meteors.length')).toBe(2);
    expect(game.read('meteors[1].position.y')).toBe(-85);
  });

  it('the new meteor also scores and also takes the ship down', () => {
    const game = openInMatch();
    parkMeteor(game.read('meteors[0]'));
    game.window.frameCount = 3599;
    game.frame();
    const newMeteor = game.read('meteors[1]');

    letPass(newMeteor);
    game.frame();
    expect(game.read('dodgeCount')).toBe(1);

    throwAtShip(newMeteor);
    game.frame();
    expect(game.read('gameState')).toBe(2);
  });
});
