class Ship {
  constructor() {
    this.position = width / 2;
    this.velocity = 0;
    this.maxVelocity = 8;
    this.friction = 0.75;
    this.size = 50;
    this.speed = 5;
  }

  display() {
    stroke(20);
    strokeWeight(4);
    fill(255, 255, 255);
    ellipse(this.position, height - this.size, this.size);
    noStroke();
    fill(130, 230, 255);
    stroke(0, 0, 0);
    strokeWeight(1);
    ellipse(this.position - this.size * 0.2, height - this.size * 1.2, this.size * 0.3);
    // fill(130, 230, 255);
    // ellipse(this.position - this.size * 0.2, height - this.size * 1.2, this.size * 0.2);
  }

  update() {
    this.position += this.velocity;
    this.position = constrain(this.position, this.size, width - this.size);
    this.velocity += currentPrediction * this.speed;
    this.velocity *= this.friction;
    this.velocity = constrain(this.velocity, -this.maxVelocity, this.maxVelocity);
  }
}

class Meteor {
  constructor() {
    this.spawn();
  }

  spawn() {
    this.size = random(50, 120);
    this.position = createVector(random(this.size / 2, width - this.size / 2), -this.size);
    this.velocity = createVector(random(-3, 3), random(1, 3));
  }

  display() {
    fill(180, 180, 180);
    stroke(120, 120, 120);
    strokeWeight(10);
    ellipse(this.position.x, this.position.y, this.size);
  }

  update() {
    this.position.add(this.velocity);
    if (this.position.x < this.size / 2 || this.position.x > width - this.size / 2) {
      this.velocity.x *= -1;
    }
    if (this.position.y > height + this.size) {
      this.countDodge();
      this.spawn();
      // Here the final maximum speed of the meteor grows as meteors are dodged
      if (dodgeCount > 9) {
        const maxSpeed = 3 + dodgeCount / 10;
        this.velocity = createVector(random(-3, maxSpeed), random(1, maxSpeed));
      }
    }
  }

  countDodge() {
    dodgeCount += 1;
    if (dodgeCount > highScore) {
      highScore = dodgeCount;
    }
    select('#info').html(dodgeCount + ' meteoros desviados. Maior pontuação: ' + highScore);
  }

  collidesWith(ship) {
    const d2 = sq(ship.position - this.position.x) + sq(height - ship.size - this.position.y);
    const threshold = sq(ship.size * 0.5) + sq(this.size * 0.5);
    return d2 < threshold;
  }
}

class Star {
  constructor() {
    this.position = createVector(random(width), random(height));
    this.velocity = random(1, 5);
    this.color = random(50, 255);
  }

  display() {
    stroke(this.color, this.color, 255);
    strokeWeight(1);
    point(this.position.x, this.position.y);
  }

  update() {
    this.position.y += this.velocity;
    if (this.position.y > height) {
      this.position = createVector(random(width), 0);
      this.velocity = random(1, 5);
      this.color = random(50, 255);
    }
  }
}

function createStars() {
  stars = [];
  for (let i = 0; i < 100; i++) {
    stars.push(new Star());
  }
}

function drawStars() {
  stars.forEach(star => {
    star.display();
    star.update();
  });
}
