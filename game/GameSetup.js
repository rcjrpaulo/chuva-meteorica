// These `let` belong to the whole game: the other files read and change the values.
/* exported currentPrediction, highScore */

// game state variable: training 0, playing 1, game over 2
let gameState = 0;

// Webcam input and regression model
let video;
let regressor;
let currentPrediction = 0;

// Game variables
let dodgeCount;
let highScore = 0;
let ship, meteors, stars;

function setup() {
  const canvas = createCanvas(640, 480);
  background(0);
  noStroke(30);
  select('#canvas').child(canvas);

  // Camera
  video = createCapture(VIDEO, () => {
    console.log('Video loaded');
  });
  video.hide();

  // Loads the models
  const mobileNet = ml5.featureExtractor('MobileNet', () => {
    console.log('MobileNet loaded');
  });
  regressor = mobileNet.regression(video, () => {
    console.log('Model loaded');
  });

  // Buttons
  createExamplesButton('Mover para a esquerda', -1);
  createExamplesButton('Sem movimento', 0);
  createExamplesButton('Mover para a direita', 1);
  createTrainingButton();

  changeState(0);
}

// Each click records 10 examples of the camera image with the value of the movement.
function createExamplesButton(label, value) {
  const button = createButton(label);
  button.addClass('btn btn-primary');
  button.parent(select('#buttons'));
  button.mouseClicked(() => {
    for (let i = 0; i < 10; i++) regressor.addImage(value);
  });
}

function createTrainingButton() {
  const trainingButton = createButton('Começar');
  trainingButton.addClass('btn btn-primary');
  select('#train').child(trainingButton);
  trainingButton.mouseClicked(() => {
    select('#info').html('Carregando... Por favor, aguarde');
    regressor.train(loss => {
      if (loss === null) {
        console.log('Ready');
        setInterval(updatePrediction, 200);
        changeState(1);
      }
      console.log(loss);
    });
  });
}

function keyPressed() {
  if (key === ' ' && gameState === 2) {
    changeState(1);
  }
}

function draw() {
  if (gameState === 0) {
    trainNetwork();
  }
  if (gameState === 1) {
    gameLoop();
  }
  if (gameState === 2) {
    gameOver();
  }
}

function changeState(state) {
  gameState = state;

  if (state === 0) {
    const infoLabel =
      'Fique na posição desejada em frente a camêra e clique no comando que quer que seja' + ' usado para tal posição.';

    select('#info').html(infoLabel);
    select('#buttons').show();
    select('#train').show();
  } else {
    select('#buttons').hide();
    select('#train').hide();
  }

  if (state === 1) {
    dodgeCount = 0;
    ship = new Ship();
    meteors = [new Meteor()];
    createStars();
    select('#info').html('0 meteoros desviados. Maior pontuação: ' + highScore);
  }

  if (state === 2) {
    select('#info').html('Aperte a barra de espaço para reiniciar o jogo');
  }
}
