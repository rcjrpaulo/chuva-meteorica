import { describe, expect, it } from 'vitest';
import { abrirJogo } from './apoio/abrirJogo.js';

describe('Página (index.html)', () => {
    it('carrega as bibliotecas antes dos cinco arquivos do jogo, nesta ordem', () => {
        const jogo = abrirJogo();

        expect(jogo.scripts).toEqual([
            'bootstrap4/js/jquery-3.3.1.slim.min.js',
            'bootstrap4/js/popper.min.js',
            'bootstrap4/js/bootstrap.min.js',
            'js/p5.min.js',
            'js/p5.dom.min.js',
            'js/ml5.min.js',
            'SetupDoJogo.js',
            'InteligenciaArtificialDoJogo.js',
            'Objetos.js',
            'Jogo.js',
            'FimDeJogo.js',
        ]);
    });
});
