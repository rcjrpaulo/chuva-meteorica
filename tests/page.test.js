import { describe, expect, it } from 'vitest';
import { openGame } from './support/openGame.js';

describe('Page (index.html)', () => {
  it('loads the libraries before the five game files, in this order', () => {
    const game = openGame();

    expect(game.scripts).toEqual([
      'bootstrap4/js/jquery-3.3.1.slim.min.js',
      'bootstrap4/js/popper.min.js',
      'bootstrap4/js/bootstrap.min.js',
      'js/p5.min.js',
      'js/p5.dom.min.js',
      'js/ml5.min.js',
      'game/GameSetup.js',
      'game/GameAI.js',
      'game/Objects.js',
      'game/Game.js',
      'game/GameOver.js',
    ]);
  });

  it('declares the language, so that the screen reader speaks Portuguese', () => {
    const game = openGame();

    expect(game.document.documentElement.lang).toBe('pt-BR');
  });
});
