// Two worlds: game/ has classic browser scripts, which share global variables; the rest are Node modules.
import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import globals from 'globals';

const readOnly = names => Object.fromEntries(names.map(name => [name, 'readonly']));
const writable = names => Object.fromEntries(names.map(name => [name, 'writable']));

// From p5 and ml5, only what the game uses. A new p5 function goes in here.
const libraries = readOnly([
  ...['VIDEO', 'CENTER', 'width', 'height', 'key', 'frameCount', 'ml5'],
  ...['createCanvas', 'createCapture', 'createButton', 'createVector', 'select'],
  ...['background', 'stroke', 'strokeWeight', 'noStroke', 'fill', 'ellipse', 'point', 'image'],
  ...['text', 'textAlign', 'textSize', 'translate', 'scale', 'random', 'constrain', 'sq'],
]);

// Declared in one file of game/ and used in another.
const shared = {
  ...readOnly(['changeState', 'trainNetwork', 'updatePrediction', 'gameLoop', 'gameOver']),
  ...readOnly(['Ship', 'Meteor', 'createStars', 'drawStars']),
  ...writable(['video', 'regressor', 'currentPrediction', 'dodgeCount', 'highScore', 'ship', 'meteors', 'stars']),
};

export default [
  // js/ and bootstrap4/ are third-party libraries.
  { ignores: ['js/**', 'bootstrap4/**', 'coverage/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...globals.node } },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      complexity: ['error', 15],
      'max-depth': ['error', 4],
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['game/**/*.js'],
    languageOptions: { sourceType: 'script', globals: { ...globals.browser, ...libraries, ...shared } },
    rules: {
      // What sits at the top of a file is used by the other files or by p5 (setup, draw, keyPressed).
      'no-unused-vars': ['error', { vars: 'local', argsIgnorePattern: '^_' }],
      // The file that declares a shared name is not redeclaring anything.
      'no-redeclare': ['error', { builtinGlobals: false }],
    },
  },
  {
    files: ['tests/**'],
    rules: { 'max-lines': 'off', 'max-lines-per-function': 'off' },
  },
  prettier,
];
