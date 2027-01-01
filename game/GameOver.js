function gameOver() {
  background(0);

  drawStars();

  // Draws the ship
  ship.display();

  // Draws the meteors
  meteors.forEach(meteor => {
    meteor.display();
  });

  textAlign(CENTER);
  textSize(64);
  fill(255);
  stroke(255, 0, 0);
  text('VOCÊ PERDEU', width / 2, height / 2);
}
