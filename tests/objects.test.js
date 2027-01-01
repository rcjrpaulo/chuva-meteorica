import { describe, expect, it } from 'vitest';
import { openInMatch, openInTraining } from './support/openGame.js';

describe('Ship', () => {
  it('starts still, in the middle of the screen', () => {
    const game = openInTraining();

    const ship = game.read('new Ship()');

    expect(ship.position).toBe(320);
    expect(ship.velocity).toBe(0);
    expect(ship.size).toBe(50);
    expect(ship.maxVelocity).toBe(8);
    expect(ship.friction).toBe(0.75);
    expect(ship.speed).toBe(5);
  });

  it('accelerates to the right when the command is positive, up to a maximum of 8 per frame', () => {
    const game = openInTraining();
    const ship = game.read('new Ship()');
    game.set('currentPrediction', 1);

    ship.update();
    expect(ship.position).toBe(320);
    expect(ship.velocity).toBe(3.75);

    ship.update();
    expect(ship.position).toBe(323.75);
    expect(ship.velocity).toBe(6.5625);

    ship.update();
    expect(ship.position).toBe(330.3125);
    expect(ship.velocity).toBe(8);

    ship.update();
    expect(ship.position).toBe(338.3125);
    expect(ship.velocity).toBe(8);
  });

  it('accelerates to the left when the command is negative, up to a maximum of 8 per frame', () => {
    const game = openInTraining();
    const ship = game.read('new Ship()');
    game.set('currentPrediction', -1);

    ship.update();
    ship.update();
    ship.update();
    ship.update();

    expect(ship.position).toBe(301.6875);
    expect(ship.velocity).toBe(-8);
  });

  it('with a zero command friction takes a quarter of the speed on each frame', () => {
    const game = openInTraining();
    const ship = game.read('new Ship()');
    ship.velocity = 8;
    game.set('currentPrediction', 0);

    ship.update();
    expect(ship.position).toBe(328);
    expect(ship.velocity).toBe(6);

    ship.update();
    expect(ship.position).toBe(334);
    expect(ship.velocity).toBe(4.5);
  });

  it('a weak command moves slowly: the force is the command times 5', () => {
    const game = openInTraining();
    const ship = game.read('new Ship()');
    game.set('currentPrediction', 0.2);

    ship.update();

    expect(ship.velocity).toBe(0.75);
  });

  it('does not leave the screen: it stops 50 points from each edge', () => {
    const game = openInTraining();
    const ship = game.read('new Ship()');

    ship.position = 588;
    ship.velocity = 8;
    ship.update();
    expect(ship.position).toBe(590);

    ship.position = 52;
    ship.velocity = -8;
    ship.update();
    expect(ship.position).toBe(50);
  });

  it('is drawn near the ground: white body and blue window', () => {
    const game = openInTraining();
    const ship = game.read('new Ship()');
    ship.position = 200;
    game.drawings.length = 0;

    ship.display();

    expect(game.drawings).toEqual([
      ['stroke', 20],
      ['strokeWeight', 4],
      ['fill', 255, 255, 255],
      ['ellipse', 200, 430, 50],
      ['noStroke'],
      ['fill', 130, 230, 255],
      ['stroke', 0, 0, 0],
      ['strokeWeight', 1],
      ['ellipse', 190, 420, 15],
    ]);
  });
});

describe('Meteor', () => {
  it('spawns above the screen with random size, place and speed', () => {
    const game = openInTraining();
    game.window.random.mockClear();

    const meteor = game.read('new Meteor()');

    expect(game.window.random.mock.calls).toEqual([
      [50, 120],
      [42.5, 597.5],
      [-3, 3],
      [1, 3],
    ]);
    expect(meteor.size).toBe(85);
    expect(meteor.position.x).toBe(320);
    expect(meteor.position.y).toBe(-85);
    expect(meteor.velocity.x).toBe(0);
    expect(meteor.velocity.y).toBe(2);
  });

  it('the smallest meteor has a size of 50 and the slowest falls 1 per frame', () => {
    const game = openInTraining();
    game.rolls.next = [0, 0, 0, 0];

    const meteor = game.read('new Meteor()');

    expect(meteor.size).toBe(50);
    expect(meteor.position.x).toBe(25);
    expect(meteor.position.y).toBe(-50);
    expect(meteor.velocity.x).toBe(-3);
    expect(meteor.velocity.y).toBe(1);
  });

  it('the biggest meteor gets close to a size of 120 and the fastest falls almost 3 per frame', () => {
    const game = openInTraining();
    game.rolls.next = [1, 1, 1, 1];

    const meteor = game.read('new Meteor()');

    expect(meteor.size).toBe(120);
    expect(meteor.position.x).toBe(580);
    expect(meteor.position.y).toBe(-120);
    expect(meteor.velocity.x).toBe(3);
    expect(meteor.velocity.y).toBe(3);
  });

  it('moves by its own speed on each frame', () => {
    const game = openInMatch();
    const meteor = game.read('new Meteor()');
    meteor.position.x = 300;
    meteor.position.y = 100;
    meteor.velocity.x = -2;
    meteor.velocity.y = 3;

    meteor.update();

    expect(meteor.position.x).toBe(298);
    expect(meteor.position.y).toBe(103);
    expect(meteor.velocity.x).toBe(-2);
    expect(meteor.velocity.y).toBe(3);
  });

  it('hits the left wall and comes back', () => {
    const game = openInMatch();
    const meteor = game.read('new Meteor()');
    meteor.size = 100;
    meteor.position.x = 51;
    meteor.position.y = 100;
    meteor.velocity.x = -3;

    meteor.update();

    expect(meteor.position.x).toBe(48);
    expect(meteor.velocity.x).toBe(3);
    expect(meteor.velocity.y).toBe(2);
  });

  it('hits the right wall and comes back', () => {
    const game = openInMatch();
    const meteor = game.read('new Meteor()');
    meteor.size = 100;
    meteor.position.x = 589;
    meteor.position.y = 100;
    meteor.velocity.x = 3;

    meteor.update();

    expect(meteor.position.x).toBe(592);
    expect(meteor.velocity.x).toBe(-3);
  });

  it('touching the wall, without going past it, does not change direction', () => {
    const game = openInMatch();
    const meteor = game.read('new Meteor()');
    meteor.size = 100;
    meteor.position.x = 53;
    meteor.position.y = 100;
    meteor.velocity.x = -3;

    meteor.update();

    expect(meteor.position.x).toBe(50);
    expect(meteor.velocity.x).toBe(-3);
  });

  it('is drawn gray, with a thick outline', () => {
    const game = openInTraining();
    const meteor = game.read('new Meteor()');
    meteor.position.y = 90;
    game.drawings.length = 0;

    meteor.display();

    expect(game.drawings).toEqual([
      ['fill', 180, 180, 180],
      ['stroke', 120, 120, 120],
      ['strokeWeight', 10],
      ['ellipse', 320, 90, 85],
    ]);
  });

  describe('when it leaves through the bottom of the screen (dodge)', () => {
    function meteorAboutToLeave(game) {
      const meteor = game.read('new Meteor()');
      meteor.size = 100;
      meteor.position.x = 100;
      meteor.position.y = 579;
      meteor.velocity.x = 0;
      meteor.velocity.y = 2;
      return meteor;
    }

    it('only counts after leaving completely: the position has to go past the screen height plus its size', () => {
      const game = openInMatch();
      const meteor = meteorAboutToLeave(game);
      meteor.position.y = 578;

      meteor.update();

      expect(meteor.position.y).toBe(580);
      expect(game.read('dodgeCount')).toBe(0);
      expect(game.info()).toBe('0 meteoros desviados. Maior pontuação: 0');
    });

    it('is worth 1 point and the score shows on the screen', () => {
      const game = openInMatch();
      const meteor = meteorAboutToLeave(game);

      meteor.update();

      expect(game.read('dodgeCount')).toBe(1);
      expect(game.read('highScore')).toBe(1);
      expect(game.info()).toBe('1 meteoros desviados. Maior pontuação: 1');
    });

    it('the same meteor goes back above the screen with a new size, place and speed', () => {
      const game = openInMatch();
      const meteor = meteorAboutToLeave(game);
      game.rolls.next = [0, 1, 0, 1];

      meteor.update();

      expect(meteor.size).toBe(50);
      expect(meteor.position.x).toBe(615);
      expect(meteor.position.y).toBe(-50);
      expect(meteor.velocity.x).toBe(-3);
      expect(meteor.velocity.y).toBe(3);
    });

    it('the high score follows the score when the score goes past it', () => {
      const game = openInMatch();
      game.set('dodgeCount', 4);
      game.set('highScore', 4);

      meteorAboutToLeave(game).update();

      expect(game.read('dodgeCount')).toBe(5);
      expect(game.read('highScore')).toBe(5);
      expect(game.info()).toBe('5 meteoros desviados. Maior pontuação: 5');
    });

    it('the high score does not change while the score is below it', () => {
      const game = openInMatch();
      game.set('dodgeCount', 1);
      game.set('highScore', 7);

      meteorAboutToLeave(game).update();

      expect(game.read('dodgeCount')).toBe(2);
      expect(game.read('highScore')).toBe(7);
      expect(game.info()).toBe('2 meteoros desviados. Maior pontuação: 7');
    });

    it('up to 9 dodges the new speed stays between -3 and 3 sideways and between 1 and 3 downwards', () => {
      const game = openInMatch();
      game.set('dodgeCount', 8);
      const meteor = meteorAboutToLeave(game);
      game.window.random.mockClear();

      meteor.update();

      expect(game.read('dodgeCount')).toBe(9);
      expect(game.window.random.mock.calls).toEqual([
        [50, 120],
        [42.5, 597.5],
        [-3, 3],
        [1, 3],
      ]);
    });

    it.each([
      [10, 4],
      [15, 4.5],
      [30, 6],
    ])('on dodge %i the maximum speed goes up to %f (3 plus a tenth of the score)', (dodges, maxSpeed) => {
      const game = openInMatch();
      game.set('dodgeCount', dodges - 1);
      const meteor = meteorAboutToLeave(game);
      game.window.random.mockClear();
      game.rolls.next = [0.5, 0.5, 0.5, 0.5, 1, 1];

      meteor.update();

      expect(game.read('dodgeCount')).toBe(dodges);
      expect(game.window.random.mock.calls).toEqual([
        [50, 120],
        [42.5, 597.5],
        [-3, 3],
        [1, 3],
        [-3, maxSpeed],
        [1, maxSpeed],
      ]);
      expect(meteor.velocity.x).toBe(maxSpeed);
      expect(meteor.velocity.y).toBe(maxSpeed);
    });
  });

  describe('crash into the ship (collidesWith)', () => {
    // The center of the ship is at (320, 430) and its size is 50.
    function meteorAt(game, x, y, size) {
      const meteor = game.read('new Meteor()');
      meteor.size = size;
      meteor.position.x = x;
      meteor.position.y = y;
      return meteor;
    }

    it('hits when the centers are very close', () => {
      const game = openInMatch();
      const ship = game.read('ship');

      expect(meteorAt(game, 320, 430, 100).collidesWith(ship)).toBe(true);
      expect(meteorAt(game, 320, 375, 100).collidesWith(ship)).toBe(true);
      expect(meteorAt(game, 375, 430, 100).collidesWith(ship)).toBe(true);
      expect(meteorAt(game, 265, 430, 100).collidesWith(ship)).toBe(true);
    });

    it('does not hit when it is far away', () => {
      const game = openInMatch();
      const ship = game.read('ship');

      expect(meteorAt(game, 320, -100, 100).collidesWith(ship)).toBe(false);
      expect(meteorAt(game, 100, 430, 100).collidesWith(ship)).toBe(false);
    });

    it('a light touch does not count: the edges need to overlap a little', () => {
      const game = openInMatch();
      const ship = game.read('ship');

      // Radii 25 and 50: the edges touch at a distance of 75, but the crash only counts below ~55.9.
      expect(meteorAt(game, 320, 355, 100).collidesWith(ship)).toBe(false);
      expect(meteorAt(game, 320, 374, 100).collidesWith(ship)).toBe(false);
      expect(meteorAt(game, 376, 430, 100).collidesWith(ship)).toBe(false);
    });

    it('the formula is: distance² less than (half the ship)² + (half the meteor)²', () => {
      const game = openInMatch();
      const ship = game.read('ship');

      // 25² + 60² = 65²: at a distance of 65 it does not hit yet, at 64 it does.
      expect(meteorAt(game, 320, 365, 120).collidesWith(ship)).toBe(false);
      expect(meteorAt(game, 320, 366, 120).collidesWith(ship)).toBe(true);
      // On the diagonal: 39² + 52² = 65².
      expect(meteorAt(game, 359, 378, 120).collidesWith(ship)).toBe(false);
      expect(meteorAt(game, 358, 378, 120).collidesWith(ship)).toBe(true);
    });

    it('follows the ship: what counts is its position at that moment', () => {
      const game = openInMatch();
      const ship = game.read('ship');
      const meteor = meteorAt(game, 100, 430, 100);

      expect(meteor.collidesWith(ship)).toBe(false);
      ship.position = 110;
      expect(meteor.collidesWith(ship)).toBe(true);
    });
  });
});

describe('Star', () => {
  it('starts anywhere on the screen, with speed from 1 to 5 and brightness from 50 to 255', () => {
    const game = openInTraining();
    game.window.random.mockClear();
    game.rolls.next = [0.25, 0.75, 0, 1];

    const star = game.read('new Star()');

    expect(game.window.random.mock.calls).toEqual([[640], [480], [1, 5], [50, 255]]);
    expect(star.position.x).toBe(160);
    expect(star.position.y).toBe(360);
    expect(star.velocity).toBe(1);
    expect(star.color).toBe(255);
  });

  it('falls straight, by its own speed on each frame', () => {
    const game = openInTraining();
    const star = game.read('new Star()');

    star.update();
    star.update();

    expect(star.position.x).toBe(320);
    expect(star.position.y).toBe(246);
    expect(star.velocity).toBe(3);
  });

  it('when it goes past the ground it returns to the top with a new place, speed and brightness', () => {
    const game = openInTraining();
    const star = game.read('new Star()');
    star.position.y = 479;
    game.rolls.next = [0.1, 1, 0];

    star.update();

    expect(star.position.x).toBe(64);
    expect(star.position.y).toBe(0);
    expect(star.velocity).toBe(5);
    expect(star.color).toBe(50);
  });

  it('exactly on the ground it does not return yet', () => {
    const game = openInTraining();
    const star = game.read('new Star()');
    star.position.y = 477;

    star.update();

    expect(star.position.y).toBe(480);
  });

  it('is drawn as a bluish dot', () => {
    const game = openInTraining();
    const star = game.read('new Star()');
    game.drawings.length = 0;

    star.display();

    expect(game.drawings).toEqual([
      ['stroke', 152.5, 152.5, 255],
      ['strokeWeight', 1],
      ['point', 320, 240],
    ]);
  });

  it('createStars makes a new sky with 100 stars', () => {
    const game = openInTraining();

    game.read('createStars()');
    const firstSky = game.read('stars');
    game.read('createStars()');
    const secondSky = game.read('stars');

    expect(firstSky.length).toBe(100);
    expect(secondSky.length).toBe(100);
    expect(secondSky).not.toBe(firstSky);
    expect(secondSky.every(star => star instanceof game.read('Star'))).toBe(true);
  });
});
