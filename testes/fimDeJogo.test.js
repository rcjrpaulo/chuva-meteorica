import { describe, expect, it } from 'vitest';
import { abrirNaPartida, abrirNoTreino } from './apoio/abrirJogo.js';

// Faz o meteoro sumir por baixo da tela (1 ponto) sem encostar na nave.
function desviar(jogo) {
    const meteoro = jogo.ler('meteoros[0]');
    meteoro.position.x = 60;
    meteoro.position.y = 480 + meteoro.size;
    meteoro.velocity.x = 0;
    meteoro.velocity.y = 1;
    jogo.quadro();
}

// Coloca o meteoro em cima da nave: fim de jogo.
function bater(jogo) {
    const meteoro = jogo.ler('meteoros[0]');
    meteoro.position.x = jogo.ler('nave.position');
    meteoro.position.y = 430;
    meteoro.velocity.x = 0;
    meteoro.velocity.y = 0;
    jogo.quadro();
}

describe('Fim de jogo (estado 2)', () => {
    it('avisa na página como reiniciar', () => {
        const jogo = abrirNaPartida();

        bater(jogo);

        expect(jogo.ler('gameState')).toBe(2);
        expect(jogo.info()).toBe('Aperte a barra de espaço para reiniciar o jogo');
    });

    it('escreve "VOCÊ PERDEU" grande, branco com borda vermelha, no meio da tela', () => {
        const jogo = abrirNaPartida();
        bater(jogo);
        jogo.desenhos.length = 0;

        jogo.quadro();

        expect(jogo.desenhos[0]).toEqual(['background', 0]);
        expect(jogo.desenhos.slice(-5)).toEqual([
            ['textAlign', 'center'],
            ['textSize', 64],
            ['fill', 255],
            ['stroke', 255, 0, 0],
            ['text', 'VOCÊ PERDEU', 320, 240],
        ]);
    });

    it('as estrelas continuam caindo, mas a nave e os meteoros ficam parados', () => {
        const jogo = abrirNaPartida();
        jogo.definir('predicaoAtual', 1);
        jogo.quadros(3);
        bater(jogo);
        const estrela = jogo.ler('estrelas[0].position.y');
        const nave = jogo.ler('nave.position');
        const meteoro = jogo.ler('meteoros[0].position.y');

        jogo.quadros(10);

        expect(jogo.ler('estrelas[0].position.y')).toBe(estrela + 30);
        expect(jogo.ler('nave.position')).toBe(nave);
        expect(jogo.ler('meteoros[0].position.y')).toBe(meteoro);
        expect(jogo.ler('gameState')).toBe(2);
    });

    it('continua desenhando as estrelas, a nave e todos os meteoros', () => {
        const jogo = abrirNaPartida();
        jogo.ler('meteoros').push(jogo.ler('new Meteoro()'));
        bater(jogo);
        jogo.desenhos.length = 0;

        jogo.quadro();

        const contar = (nome) => jogo.desenhos.filter(([funcao]) => funcao === nome).length;
        expect(contar('point')).toBe(100);
        // Duas elipses da nave e uma de cada meteoro.
        expect(contar('ellipse')).toBe(4);
    });

    it('não conta ponto nem traz meteoro novo depois do fim', () => {
        const jogo = abrirNaPartida();
        bater(jogo);
        jogo.window.frameCount = 3599;

        jogo.quadro();

        expect(jogo.ler('meteoros.length')).toBe(1);
        expect(jogo.ler('numDesvios')).toBe(0);
    });
});

describe('Reinício com a barra de espaço', () => {
    it('começa outra partida: placar zerado, nave no meio e um meteoro só', () => {
        const jogo = abrirNaPartida();
        jogo.definir('predicaoAtual', 1);
        jogo.ler('meteoros').push(jogo.ler('new Meteoro()'));
        desviar(jogo);
        desviar(jogo);
        bater(jogo);
        expect(jogo.ler('nave.position')).toBeGreaterThan(320);

        jogo.apertar(' ');

        expect(jogo.ler('gameState')).toBe(1);
        expect(jogo.ler('numDesvios')).toBe(0);
        expect(jogo.ler('nave.position')).toBe(320);
        expect(jogo.ler('nave.velocity')).toBe(0);
        expect(jogo.ler('meteoros.length')).toBe(1);
        expect(jogo.ler('meteoros[0].position.y')).toBe(-85);
        expect(jogo.ler('estrelas.length')).toBe(100);
    });

    it('a maior pontuação fica guardada de uma partida para a outra', () => {
        const jogo = abrirNaPartida();
        desviar(jogo);
        desviar(jogo);
        desviar(jogo);
        bater(jogo);

        jogo.apertar(' ');
        expect(jogo.info()).toBe('0 meteoros desviados. Maior pontuação: 3');

        desviar(jogo);
        expect(jogo.info()).toBe('1 meteoros desviados. Maior pontuação: 3');

        desviar(jogo);
        desviar(jogo);
        desviar(jogo);
        expect(jogo.info()).toBe('4 meteoros desviados. Maior pontuação: 4');
    });

    it('a maior pontuação começa em zero a cada vez que a página é aberta', () => {
        const primeira = abrirNaPartida();
        desviar(primeira);
        expect(primeira.ler('maiorPontuacao')).toBe(1);

        const segunda = abrirNaPartida();

        expect(segunda.ler('maiorPontuacao')).toBe(0);
    });

    it('não volta para o treino e não liga outra leitura da câmera', () => {
        const jogo = abrirNaPartida();
        bater(jogo);

        jogo.apertar(' ');

        expect(jogo.estaVisivel('#buttons')).toBe(false);
        expect(jogo.estaVisivel('#train')).toBe(false);
        expect(jogo.regressor.train).toHaveBeenCalledTimes(1);
        expect(jogo.window.setInterval).toHaveBeenCalledTimes(1);
    });

    it('outra tecla não reinicia', () => {
        const jogo = abrirNaPartida();
        bater(jogo);

        jogo.apertar('a');
        jogo.apertar('Enter');

        expect(jogo.ler('gameState')).toBe(2);
    });

    it('durante a partida a barra de espaço não faz nada', () => {
        const jogo = abrirNaPartida();
        desviar(jogo);

        jogo.apertar(' ');

        expect(jogo.ler('gameState')).toBe(1);
        expect(jogo.ler('numDesvios')).toBe(1);
    });

    it('durante o treino a barra de espaço não faz nada', () => {
        const jogo = abrirNoTreino();

        jogo.apertar(' ');

        expect(jogo.ler('gameState')).toBe(0);
        expect(jogo.estaVisivel('#buttons')).toBe(true);
    });
});
