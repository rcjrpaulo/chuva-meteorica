function gameOver() {
  background(0);

  desenharEstrelas();

  // Desenha nave
  nave.exibir();

  // Desenha meteoros
  meteoros.forEach(meteoro => {
    meteoro.exibir();
  });

  textAlign(CENTER);
  textSize(64);
  fill(255);
  stroke(255, 0, 0);
  text('VOCÊ PERDEU', width / 2, height / 2);
}
