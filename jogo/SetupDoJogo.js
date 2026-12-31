// Estes `let` são do jogo inteiro: os outros arquivos leem e mudam os valores.
/* exported predicaoAtual, maiorPontuacao */

// variável game state: Treinando 0, No jogo 1, Fim do jogo 2
let gameState = 0;

// Input da Webcam e  modelo de regressao
let video;
let regressor;
let predicaoAtual = 0;

// Variáveis do jogo
let numDesvios;
let maiorPontuacao = 0;
let nave, meteoros, estrelas;

function setup() {
  const canvas = createCanvas(640, 480);
  background(0);
  noStroke(30);
  select('#canvas').child(canvas);

  // Camera
  video = createCapture(VIDEO, () => {
    console.log('Video carregou');
  });
  video.hide();

  // Carrega models
  const mobileNet = ml5.featureExtractor('MobileNet', () => {
    console.log('MobileNet carregou');
  });
  regressor = mobileNet.regression(video, () => {
    console.log('Modelo carregou');
  });

  // Botões
  criarBotaoDeExemplos('Mover para a esquerda', -1);
  criarBotaoDeExemplos('Sem movimento', 0);
  criarBotaoDeExemplos('Mover para a direita', 1);
  criarBotaoDeTreino();

  mudaEstado(0);
}

// Cada clique grava 10 exemplos da imagem da câmera com o valor do movimento.
function criarBotaoDeExemplos(texto, valor) {
  const botao = createButton(texto);
  botao.addClass('btn btn-primary');
  botao.parent(select('#buttons'));
  botao.mouseClicked(() => {
    for (let i = 0; i < 10; i++) regressor.addImage(valor);
  });
}

function criarBotaoDeTreino() {
  const botaoTreino = createButton('Começar');
  botaoTreino.addClass('btn btn-primary');
  select('#train').child(botaoTreino);
  botaoTreino.mouseClicked(() => {
    select('#info').html('Carregando... Por favor, aguarde');
    regressor.train(loss => {
      if (loss === null) {
        console.log('Pronto');
        setInterval(atualizarPredicao, 200);
        mudaEstado(1);
      }
      console.log(loss);
    });
  });
}

function keyPressed() {
  if (key === ' ' && gameState === 2) {
    mudaEstado(1);
  }
}

function draw() {
  if (gameState === 0) {
    treinarRede();
  }
  if (gameState === 1) {
    gameLoop();
  }
  if (gameState === 2) {
    gameOver();
  }
}

function mudaEstado(state) {
  gameState = state;

  if (state === 0) {
    const labelInformacao =
      'Fique na posição desejada em frente a camêra e clique no comando que quer que seja' + ' usado para tal posição.';

    select('#info').html(labelInformacao);
    select('#buttons').show();
    select('#train').show();
  } else {
    select('#buttons').hide();
    select('#train').hide();
  }

  if (state === 1) {
    numDesvios = 0;
    nave = new Nave();
    meteoros = [new Meteoro()];
    criarEstrelas();
    select('#info').html('0 meteoros desviados. Maior pontuação: ' + maiorPontuacao);
  }

  if (state === 2) {
    select('#info').html('Aperte a barra de espaço para reiniciar o jogo');
  }
}
