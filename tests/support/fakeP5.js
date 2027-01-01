// Fake p5.js, with only what the game uses.
// The drawing functions only record the calls. The math ones (random, constrain, sq, createVector)
// follow the rules of p5 0.6.1. The page ones (select, createButton...) change the real DOM of jsdom.
import { vi } from 'vitest';

const DRAWING_FUNCTIONS = [
  'background',
  'noStroke',
  'stroke',
  'strokeWeight',
  'fill',
  'ellipse',
  'point',
  'translate',
  'scale',
  'image',
  'textAlign',
  'textSize',
  'text',
];

class FakeElement {
  constructor(elt) {
    this.elt = elt;
  }

  child(child) {
    this.elt.appendChild(child.elt);
    return this;
  }

  parent(parent) {
    parent.elt.appendChild(this.elt);
    return this;
  }

  html(content) {
    this.elt.innerHTML = content;
    return this;
  }

  show() {
    this.elt.style.display = 'block';
    return this;
  }

  hide() {
    this.elt.style.display = 'none';
    return this;
  }

  addClass(className) {
    this.elt.className = this.elt.className ? this.elt.className + ' ' + className : className;
    return this;
  }

  mouseClicked(onClick) {
    this.elt.addEventListener('click', onClick);
    return this;
  }
}

class FakeVector {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }

  add(other) {
    this.x += other.x;
    this.y += other.y;
    return this;
  }
}

export function installFakeP5(window) {
  const { document } = window;

  // Each drawing call becomes a row here, in order: ['fill', 255], ['text', 'VOCÊ PERDEU', 320, 240]...
  const drawings = [];
  for (const name of DRAWING_FUNCTIONS) {
    window[name] = vi.fn((...args) => {
      drawings.push([name, ...args]);
    });
  }

  // random(): the test picks the next rolls (from 0 to 1). Without a pick, it is always the middle (0.5).
  const rolls = { next: [], fallback: 0.5 };
  window.random = vi.fn((min, max) => {
    const rolled = rolls.next.length > 0 ? rolls.next.shift() : rolls.fallback;
    if (min === undefined) {
      return rolled;
    }
    if (max === undefined) {
      return rolled * min;
    }
    return rolled * (max - min) + min;
  });

  window.constrain = (value, min, max) => Math.max(Math.min(value, max), min);
  window.sq = value => value * value;
  window.createVector = (x, y) => new FakeVector(x, y);

  window.VIDEO = 'video';
  window.CENTER = 'center';
  window.frameCount = 0;
  window.key = '';

  window.select = selector => {
    const elt = document.querySelector(selector);
    return elt ? new FakeElement(elt) : null;
  };

  const createElement = tag => {
    const elt = document.createElement(tag);
    document.body.appendChild(elt);
    return new FakeElement(elt);
  };

  window.createCanvas = vi.fn((width, height) => {
    window.width = width;
    window.height = height;
    return createElement('canvas');
  });

  // The fake camera only "loads" when the test calls camera.load().
  const camera = { element: null, load: null };
  window.createCapture = vi.fn((type, onLoad) => {
    camera.element = createElement(type);
    camera.load = onLoad;
    return camera.element;
  });

  window.createButton = vi.fn(label => createElement('button').html(label));

  return { drawings, rolls, camera };
}
