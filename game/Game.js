function gameLoop() {
  background(0);

  drawStars();

  // Draws and updates the ship
  ship.display();
  ship.update();

  // Draws and updates each meteor
  meteors.forEach(meteor => {
    meteor.display();
    meteor.update();
    if (meteor.collidesWith(ship)) {
      changeState(2);
      return;
    }
  });

  if (random() < 0.0001 || frameCount % 3600 === 0) {
    meteors.push(new Meteor());
  }
}
