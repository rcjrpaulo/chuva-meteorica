import { describe, expect, it } from 'vitest';
import { abrirNaPartida } from './apoio/abrirJogo.js';

function contar(jogo, nome) {
    return jogo.desenhos.filter(([funcao]) => funcao === nome).length;
}

// Tira o meteoro do caminho: fica parado lá em cima, longe da nave.
function pararMeteoro(meteoro) {
    meteoro.position.x = 320;
    meteoro.position.y = -85;
    meteoro.velocity.x = 0;
    meteoro.velocity.y = 0;
}

// Coloca o meteoro em cima da nave, que fica com o centro em (320, 430).
function jogarNaNave(meteoro) {
    meteoro.position.x = 320;
    meteoro.position.y = 430;
    meteoro.velocity.x = 0;
    meteoro.velocity.y = 0;
}

// Deixa o meteoro a um quadro de sumir por baixo da tela, longe da nave.
function deixarPassar(meteoro) {
    meteoro.position.x = 60;
    meteoro.position.y = 480 + meteoro.size;
    meteoro.velocity.x = 0;
    meteoro.velocity.y = 1;
}

describe('Começo da partida (estado 1)', () => {
    it('placar zerado, nave no meio, um meteoro acima da tela e 100 estrelas', () => {
        const jogo = abrirNaPartida();

        expect(jogo.ler('gameState')).toBe(1);
        expect(jogo.ler('numDesvios')).toBe(0);
        expect(jogo.ler('nave.position')).toBe(320);
        expect(jogo.ler('meteoros.length')).toBe(1);
        expect(jogo.ler('meteoros[0].position.y')).toBe(-85);
        expect(jogo.ler('estrelas.length')).toBe(100);
        expect(jogo.info()).toBe('0 meteoros desviados. Maior pontuação: 0');
    });

    it('os botões de treino somem', () => {
        const jogo = abrirNaPartida();

        expect(jogo.estaVisivel('#buttons')).toBe(false);
        expect(jogo.estaVisivel('#train')).toBe(false);
    });
});

describe('Cada quadro da partida (gameLoop)', () => {
    it('limpa a tela e desenha as 100 estrelas, a nave e o meteoro', () => {
        const jogo = abrirNaPartida();
        jogo.desenhos.length = 0;

        jogo.quadro();

        expect(jogo.desenhos[0]).toEqual(['background', 0]);
        expect(contar(jogo, 'background')).toBe(1);
        expect(contar(jogo, 'point')).toBe(100);
        // Duas elipses da nave (corpo e janela) e uma do meteoro.
        expect(contar(jogo, 'ellipse')).toBe(3);
        expect(jogo.window.image).not.toHaveBeenCalled();
        expect(jogo.window.text).not.toHaveBeenCalled();
    });

    it('move as estrelas, a nave e o meteoro', () => {
        const jogo = abrirNaPartida();
        jogo.definir('predicaoAtual', 1);

        jogo.quadro();
        jogo.quadro();

        expect(jogo.ler('estrelas[0].position.y')).toBe(246);
        expect(jogo.ler('nave.position')).toBe(323.75);
        expect(jogo.ler('meteoros[0].position.y')).toBe(-81);
    });

    it('a nave vai para o lado que a câmera mandar', () => {
        const jogo = abrirNaPartida();
        pararMeteoro(jogo.ler('meteoros[0]'));

        jogo.passarIntervalo();
        jogo.responderPredicao(undefined, -1);
        jogo.quadros(10);
        const naEsquerda = jogo.ler('nave.position');

        jogo.passarIntervalo();
        jogo.responderPredicao(undefined, 1);
        jogo.quadros(30);
        const naDireita = jogo.ler('nave.position');

        expect(naEsquerda).toBeLessThan(320);
        expect(naDireita).toBeGreaterThan(320);
    });

    it('meteoro que passa por baixo vale ponto e a partida continua', () => {
        const jogo = abrirNaPartida();
        deixarPassar(jogo.ler('meteoros[0]'));

        jogo.quadro();

        expect(jogo.ler('numDesvios')).toBe(1);
        expect(jogo.info()).toBe('1 meteoros desviados. Maior pontuação: 1');
        expect(jogo.ler('gameState')).toBe(1);
        expect(jogo.ler('meteoros.length')).toBe(1);
        expect(jogo.ler('meteoros[0].position.y')).toBe(-85);
    });

    it('sem batida a partida continua', () => {
        const jogo = abrirNaPartida();
        pararMeteoro(jogo.ler('meteoros[0]'));

        jogo.quadros(50);

        expect(jogo.ler('gameState')).toBe(1);
    });

    it('meteoro que bate na nave acaba com a partida', () => {
        const jogo = abrirNaPartida();
        jogarNaNave(jogo.ler('meteoros[0]'));

        jogo.quadro();

        expect(jogo.ler('gameState')).toBe(2);
        expect(jogo.info()).toBe('Aperte a barra de espaço para reiniciar o jogo');
        expect(jogo.estaVisivel('#buttons')).toBe(false);
        expect(jogo.estaVisivel('#train')).toBe(false);
    });

    it('no mesmo quadro da batida a tela de fim de jogo já aparece', () => {
        const jogo = abrirNaPartida();
        jogarNaNave(jogo.ler('meteoros[0]'));

        jogo.quadro();

        expect(jogo.window.text).toHaveBeenCalledWith('VOCÊ PERDEU', 320, 240);
    });

    it('com vários meteoros, basta um bater', () => {
        const jogo = abrirNaPartida();
        const meteoros = jogo.ler('meteoros');
        meteoros.push(jogo.ler('new Meteoro()'), jogo.ler('new Meteoro()'));
        pararMeteoro(meteoros[0]);
        jogarNaNave(meteoros[1]);
        deixarPassar(meteoros[2]);

        jogo.quadro();

        expect(jogo.ler('gameState')).toBe(2);
        // O quadro da batida termina de atualizar os outros meteoros: o terceiro ainda conta ponto.
        expect(jogo.ler('numDesvios')).toBe(1);
    });

    it('parado no meio, o primeiro meteoro (que cai reto) acerta a nave', () => {
        const jogo = abrirNaPartida();

        jogo.quadros(232);
        expect(jogo.ler('gameState')).toBe(1);

        jogo.quadro();
        expect(jogo.ler('gameState')).toBe(2);
        expect(jogo.ler('meteoros[0].position.y')).toBe(381);
        expect(jogo.ler('numDesvios')).toBe(0);
    });
});

describe('Dificuldade: meteoros a mais', () => {
    it('entra um meteoro novo a cada 3600 quadros (cerca de 1 minuto)', () => {
        const jogo = abrirNaPartida();
        pararMeteoro(jogo.ler('meteoros[0]'));

        jogo.window.frameCount = 3598;
        jogo.quadro();
        expect(jogo.ler('meteoros.length')).toBe(1);

        jogo.quadro();
        expect(jogo.window.frameCount).toBe(3600);
        expect(jogo.ler('meteoros.length')).toBe(2);

        jogo.quadro();
        expect(jogo.ler('meteoros.length')).toBe(2);

        jogo.window.frameCount = 7199;
        jogo.ler('meteoros').forEach(pararMeteoro);
        jogo.quadro();
        expect(jogo.ler('meteoros.length')).toBe(3);
    });

    it('fora isso, cada quadro tem 1 chance em 10 mil de trazer um meteoro novo', () => {
        const jogo = abrirNaPartida();
        pararMeteoro(jogo.ler('meteoros[0]'));

        jogo.sorteio.proximos = [0.0001];
        jogo.quadro();
        expect(jogo.ler('meteoros.length')).toBe(1);

        jogo.sorteio.proximos = [0.00009];
        jogo.quadro();
        expect(jogo.ler('meteoros.length')).toBe(2);
        expect(jogo.ler('meteoros[1].position.y')).toBe(-85);
    });

    it('o meteoro novo também conta ponto e também derruba a nave', () => {
        const jogo = abrirNaPartida();
        pararMeteoro(jogo.ler('meteoros[0]'));
        jogo.window.frameCount = 3599;
        jogo.quadro();
        const novo = jogo.ler('meteoros[1]');

        deixarPassar(novo);
        jogo.quadro();
        expect(jogo.ler('numDesvios')).toBe(1);

        jogarNaNave(novo);
        jogo.quadro();
        expect(jogo.ler('gameState')).toBe(2);
    });
});
