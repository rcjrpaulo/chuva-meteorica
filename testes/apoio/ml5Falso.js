// ml5 de mentira: guarda o que o jogo pediu e deixa o teste responder no lugar da rede neural.
// Segue o ml5 0.x que está em js/ml5.min.js: train(aviso) chama aviso(perda) a cada lote e aviso(null)
// no fim; predict(resposta) chama resposta(undefined, numero) ou resposta(erro).
import { vi } from 'vitest';

export function criarMl5Falso() {
    const regressor = {
        addImage: vi.fn(),
        train: vi.fn(),
        predict: vi.fn(),
    };
    const extrator = {
        regression: vi.fn(() => regressor),
    };
    const ml5 = {
        featureExtractor: vi.fn(() => extrator),
    };

    return { ml5, extrator, regressor };
}
