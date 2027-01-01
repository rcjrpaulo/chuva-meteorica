// Fake ml5: keeps what the game asked for and lets the test answer in place of the neural network.
// It follows the ml5 0.x in js/ml5.min.js: train(callback) calls callback(loss) on each batch and callback(null)
// at the end; predict(callback) calls callback(undefined, number) or callback(error).
import { vi } from 'vitest';

export function createFakeMl5() {
  const regressor = {
    addImage: vi.fn(),
    train: vi.fn(),
    predict: vi.fn(),
  };
  const extractor = {
    regression: vi.fn(() => regressor),
  };
  const ml5 = {
    featureExtractor: vi.fn(() => extractor),
  };

  return { ml5, extractor, regressor };
}
