// Dois mundos: jogo/ são scripts clássicos do navegador, que dividem variáveis globais; o resto é módulo do Node.
import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import globals from 'globals';

const somenteLeitura = nomes => Object.fromEntries(nomes.map(nome => [nome, 'readonly']));
const estado = nomes => Object.fromEntries(nomes.map(nome => [nome, 'writable']));

// Do p5 e do ml5, só o que o jogo usa. Função nova do p5 entra aqui.
const bibliotecas = somenteLeitura([
  ...['VIDEO', 'CENTER', 'width', 'height', 'key', 'frameCount', 'ml5'],
  ...['createCanvas', 'createCapture', 'createButton', 'createVector', 'select'],
  ...['background', 'stroke', 'strokeWeight', 'noStroke', 'fill', 'ellipse', 'point', 'image'],
  ...['text', 'textAlign', 'textSize', 'translate', 'scale', 'random', 'constrain', 'sq'],
]);

// Declarados num arquivo de jogo/ e usados em outro.
const compartilhados = {
  ...somenteLeitura(['mudaEstado', 'treinarRede', 'atualizarPredicao', 'gameLoop', 'gameOver']),
  ...somenteLeitura(['Nave', 'Meteoro', 'criarEstrelas', 'desenharEstrelas']),
  ...estado(['video', 'regressor', 'predicaoAtual', 'numDesvios', 'maiorPontuacao', 'nave', 'meteoros', 'estrelas']),
};

export default [
  // js/ e bootstrap4/ são bibliotecas de terceiros.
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
    files: ['jogo/**/*.js'],
    languageOptions: { sourceType: 'script', globals: { ...globals.browser, ...bibliotecas, ...compartilhados } },
    rules: {
      // O que fica no topo do arquivo é usado pelos outros arquivos ou pelo p5 (setup, draw, keyPressed).
      'no-unused-vars': ['error', { vars: 'local', argsIgnorePattern: '^_' }],
      // O arquivo que declara um nome compartilhado não está redeclarando nada.
      'no-redeclare': ['error', { builtinGlobals: false }],
    },
  },
  {
    files: ['testes/**'],
    rules: { 'max-lines': 'off', 'max-lines-per-function': 'off' },
  },
  prettier,
];
