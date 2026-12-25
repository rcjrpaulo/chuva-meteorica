import { describe, expect, it } from 'vitest';
import { abrirNaPartida, abrirNoTreino } from './apoio/abrirJogo.js';

describe('Nave', () => {
    it('nasce parada, no meio da tela', () => {
        const jogo = abrirNoTreino();

        const nave = jogo.ler('new Nave()');

        expect(nave.position).toBe(320);
        expect(nave.velocity).toBe(0);
        expect(nave.size).toBe(50);
        expect(nave.maxVelocity).toBe(8);
        expect(nave.friction).toBe(0.75);
        expect(nave.speed).toBe(5);
    });

    it('acelera para a direita quando o comando é positivo, até o máximo de 8 por quadro', () => {
        const jogo = abrirNoTreino();
        const nave = jogo.ler('new Nave()');
        jogo.definir('predicaoAtual', 1);

        nave.atualizar();
        expect(nave.position).toBe(320);
        expect(nave.velocity).toBe(3.75);

        nave.atualizar();
        expect(nave.position).toBe(323.75);
        expect(nave.velocity).toBe(6.5625);

        nave.atualizar();
        expect(nave.position).toBe(330.3125);
        expect(nave.velocity).toBe(8);

        nave.atualizar();
        expect(nave.position).toBe(338.3125);
        expect(nave.velocity).toBe(8);
    });

    it('acelera para a esquerda quando o comando é negativo, até o máximo de 8 por quadro', () => {
        const jogo = abrirNoTreino();
        const nave = jogo.ler('new Nave()');
        jogo.definir('predicaoAtual', -1);

        nave.atualizar();
        nave.atualizar();
        nave.atualizar();
        nave.atualizar();

        expect(nave.position).toBe(301.6875);
        expect(nave.velocity).toBe(-8);
    });

    it('com comando zero o atrito tira um quarto da velocidade a cada quadro', () => {
        const jogo = abrirNoTreino();
        const nave = jogo.ler('new Nave()');
        nave.velocity = 8;
        jogo.definir('predicaoAtual', 0);

        nave.atualizar();
        expect(nave.position).toBe(328);
        expect(nave.velocity).toBe(6);

        nave.atualizar();
        expect(nave.position).toBe(334);
        expect(nave.velocity).toBe(4.5);
    });

    it('comando fraco move devagar: a força é o comando vezes 5', () => {
        const jogo = abrirNoTreino();
        const nave = jogo.ler('new Nave()');
        jogo.definir('predicaoAtual', 0.2);

        nave.atualizar();

        expect(nave.velocity).toBe(0.75);
    });

    it('não sai da tela: para a 50 pontos de cada borda', () => {
        const jogo = abrirNoTreino();
        const nave = jogo.ler('new Nave()');

        nave.position = 588;
        nave.velocity = 8;
        nave.atualizar();
        expect(nave.position).toBe(590);

        nave.position = 52;
        nave.velocity = -8;
        nave.atualizar();
        expect(nave.position).toBe(50);
    });

    it('é desenhada perto do chão: corpo branco e janela azul', () => {
        const jogo = abrirNoTreino();
        const nave = jogo.ler('new Nave()');
        nave.position = 200;
        jogo.desenhos.length = 0;

        nave.exibir();

        expect(jogo.desenhos).toEqual([
            ['stroke', 20],
            ['strokeWeight', 4],
            ['fill', 255, 255, 255],
            ['ellipse', 200, 430, 50],
            ['noStroke'],
            ['fill', 130, 230, 255],
            ['stroke', 0, 0, 0],
            ['strokeWeight', 1],
            ['ellipse', 190, 420, 15],
        ]);
    });
});

describe('Meteoro', () => {
    it('nasce acima da tela com tamanho, lugar e velocidade sorteados', () => {
        const jogo = abrirNoTreino();
        jogo.window.random.mockClear();

        const meteoro = jogo.ler('new Meteoro()');

        expect(jogo.window.random.mock.calls).toEqual([
            [50, 120],
            [42.5, 597.5],
            [-3, 3],
            [1, 3],
        ]);
        expect(meteoro.size).toBe(85);
        expect(meteoro.position.x).toBe(320);
        expect(meteoro.position.y).toBe(-85);
        expect(meteoro.velocity.x).toBe(0);
        expect(meteoro.velocity.y).toBe(2);
    });

    it('o menor meteoro tem 50 de tamanho e o mais lento desce 1 por quadro', () => {
        const jogo = abrirNoTreino();
        jogo.sorteio.proximos = [0, 0, 0, 0];

        const meteoro = jogo.ler('new Meteoro()');

        expect(meteoro.size).toBe(50);
        expect(meteoro.position.x).toBe(25);
        expect(meteoro.position.y).toBe(-50);
        expect(meteoro.velocity.x).toBe(-3);
        expect(meteoro.velocity.y).toBe(1);
    });

    it('o maior meteoro chega perto de 120 de tamanho e o mais rápido desce quase 3 por quadro', () => {
        const jogo = abrirNoTreino();
        jogo.sorteio.proximos = [1, 1, 1, 1];

        const meteoro = jogo.ler('new Meteoro()');

        expect(meteoro.size).toBe(120);
        expect(meteoro.position.x).toBe(580);
        expect(meteoro.position.y).toBe(-120);
        expect(meteoro.velocity.x).toBe(3);
        expect(meteoro.velocity.y).toBe(3);
    });

    it('anda a própria velocidade a cada quadro', () => {
        const jogo = abrirNaPartida();
        const meteoro = jogo.ler('new Meteoro()');
        meteoro.position.x = 300;
        meteoro.position.y = 100;
        meteoro.velocity.x = -2;
        meteoro.velocity.y = 3;

        meteoro.atualizar();

        expect(meteoro.position.x).toBe(298);
        expect(meteoro.position.y).toBe(103);
        expect(meteoro.velocity.x).toBe(-2);
        expect(meteoro.velocity.y).toBe(3);
    });

    it('bate na parede da esquerda e volta', () => {
        const jogo = abrirNaPartida();
        const meteoro = jogo.ler('new Meteoro()');
        meteoro.size = 100;
        meteoro.position.x = 51;
        meteoro.position.y = 100;
        meteoro.velocity.x = -3;

        meteoro.atualizar();

        expect(meteoro.position.x).toBe(48);
        expect(meteoro.velocity.x).toBe(3);
        expect(meteoro.velocity.y).toBe(2);
    });

    it('bate na parede da direita e volta', () => {
        const jogo = abrirNaPartida();
        const meteoro = jogo.ler('new Meteoro()');
        meteoro.size = 100;
        meteoro.position.x = 589;
        meteoro.position.y = 100;
        meteoro.velocity.x = 3;

        meteoro.atualizar();

        expect(meteoro.position.x).toBe(592);
        expect(meteoro.velocity.x).toBe(-3);
    });

    it('encostado na parede, sem passar dela, não muda de direção', () => {
        const jogo = abrirNaPartida();
        const meteoro = jogo.ler('new Meteoro()');
        meteoro.size = 100;
        meteoro.position.x = 53;
        meteoro.position.y = 100;
        meteoro.velocity.x = -3;

        meteoro.atualizar();

        expect(meteoro.position.x).toBe(50);
        expect(meteoro.velocity.x).toBe(-3);
    });

    it('é desenhado cinza, com borda grossa', () => {
        const jogo = abrirNoTreino();
        const meteoro = jogo.ler('new Meteoro()');
        meteoro.position.y = 90;
        jogo.desenhos.length = 0;

        meteoro.exibir();

        expect(jogo.desenhos).toEqual([
            ['fill', 180, 180, 180],
            ['stroke', 120, 120, 120],
            ['strokeWeight', 10],
            ['ellipse', 320, 90, 85],
        ]);
    });

    describe('quando some por baixo da tela (desvio)', () => {
        function meteoroQuaseSaindo(jogo) {
            const meteoro = jogo.ler('new Meteoro()');
            meteoro.size = 100;
            meteoro.position.x = 100;
            meteoro.position.y = 579;
            meteoro.velocity.x = 0;
            meteoro.velocity.y = 2;
            return meteoro;
        }

        it('só conta depois de sair inteiro: a posição precisa passar da altura da tela mais o tamanho dele', () => {
            const jogo = abrirNaPartida();
            const meteoro = meteoroQuaseSaindo(jogo);
            meteoro.position.y = 578;

            meteoro.atualizar();

            expect(meteoro.position.y).toBe(580);
            expect(jogo.ler('numDesvios')).toBe(0);
            expect(jogo.info()).toBe('0 meteoros desviados. Maior pontuação: 0');
        });

        it('vale 1 ponto e o placar aparece na tela', () => {
            const jogo = abrirNaPartida();
            const meteoro = meteoroQuaseSaindo(jogo);

            meteoro.atualizar();

            expect(jogo.ler('numDesvios')).toBe(1);
            expect(jogo.ler('maiorPontuacao')).toBe(1);
            expect(jogo.info()).toBe('1 meteoros desviados. Maior pontuação: 1');
        });

        it('o mesmo meteoro volta para cima da tela com novo tamanho, lugar e velocidade', () => {
            const jogo = abrirNaPartida();
            const meteoro = meteoroQuaseSaindo(jogo);
            jogo.sorteio.proximos = [0, 1, 0, 1];

            meteoro.atualizar();

            expect(meteoro.size).toBe(50);
            expect(meteoro.position.x).toBe(615);
            expect(meteoro.position.y).toBe(-50);
            expect(meteoro.velocity.x).toBe(-3);
            expect(meteoro.velocity.y).toBe(3);
        });

        it('a maior pontuação acompanha o placar quando ele passa dela', () => {
            const jogo = abrirNaPartida();
            jogo.definir('numDesvios', 4);
            jogo.definir('maiorPontuacao', 4);

            meteoroQuaseSaindo(jogo).atualizar();

            expect(jogo.ler('numDesvios')).toBe(5);
            expect(jogo.ler('maiorPontuacao')).toBe(5);
            expect(jogo.info()).toBe('5 meteoros desviados. Maior pontuação: 5');
        });

        it('a maior pontuação não muda enquanto o placar está abaixo dela', () => {
            const jogo = abrirNaPartida();
            jogo.definir('numDesvios', 1);
            jogo.definir('maiorPontuacao', 7);

            meteoroQuaseSaindo(jogo).atualizar();

            expect(jogo.ler('numDesvios')).toBe(2);
            expect(jogo.ler('maiorPontuacao')).toBe(7);
            expect(jogo.info()).toBe('2 meteoros desviados. Maior pontuação: 7');
        });

        it('até 9 desvios a velocidade nova continua entre -3 e 3 de lado e entre 1 e 3 para baixo', () => {
            const jogo = abrirNaPartida();
            jogo.definir('numDesvios', 8);
            const meteoro = meteoroQuaseSaindo(jogo);
            jogo.window.random.mockClear();

            meteoro.atualizar();

            expect(jogo.ler('numDesvios')).toBe(9);
            expect(jogo.window.random.mock.calls).toEqual([
                [50, 120],
                [42.5, 597.5],
                [-3, 3],
                [1, 3],
            ]);
        });

        it.each([
            [10, 4],
            [15, 4.5],
            [30, 6],
        ])('no desvio %i a velocidade máxima sobe para %f (3 mais um décimo do placar)', (desvios, maxima) => {
            const jogo = abrirNaPartida();
            jogo.definir('numDesvios', desvios - 1);
            const meteoro = meteoroQuaseSaindo(jogo);
            jogo.window.random.mockClear();
            jogo.sorteio.proximos = [0.5, 0.5, 0.5, 0.5, 1, 1];

            meteoro.atualizar();

            expect(jogo.ler('numDesvios')).toBe(desvios);
            expect(jogo.window.random.mock.calls).toEqual([
                [50, 120],
                [42.5, 597.5],
                [-3, 3],
                [1, 3],
                [-3, maxima],
                [1, maxima],
            ]);
            expect(meteoro.velocity.x).toBe(maxima);
            expect(meteoro.velocity.y).toBe(maxima);
        });
    });

    describe('batida na nave (colidiu)', () => {
        // A nave fica com o centro em (320, 430) e tem 50 de tamanho.
        function meteoroEm(jogo, x, y, tamanho) {
            const meteoro = jogo.ler('new Meteoro()');
            meteoro.size = tamanho;
            meteoro.position.x = x;
            meteoro.position.y = y;
            return meteoro;
        }

        it('bate quando os centros estão bem perto', () => {
            const jogo = abrirNaPartida();
            const nave = jogo.ler('nave');

            expect(meteoroEm(jogo, 320, 430, 100).colidiu(nave)).toBe(true);
            expect(meteoroEm(jogo, 320, 375, 100).colidiu(nave)).toBe(true);
            expect(meteoroEm(jogo, 375, 430, 100).colidiu(nave)).toBe(true);
            expect(meteoroEm(jogo, 265, 430, 100).colidiu(nave)).toBe(true);
        });

        it('não bate quando está longe', () => {
            const jogo = abrirNaPartida();
            const nave = jogo.ler('nave');

            expect(meteoroEm(jogo, 320, -100, 100).colidiu(nave)).toBe(false);
            expect(meteoroEm(jogo, 100, 430, 100).colidiu(nave)).toBe(false);
        });

        it('encostar de leve não conta: as bordas precisam se sobrepor um pouco', () => {
            const jogo = abrirNaPartida();
            const nave = jogo.ler('nave');

            // Raios 25 e 50: as bordas se tocam a 75 de distância, mas a batida só vale abaixo de ~55,9.
            expect(meteoroEm(jogo, 320, 355, 100).colidiu(nave)).toBe(false);
            expect(meteoroEm(jogo, 320, 374, 100).colidiu(nave)).toBe(false);
            expect(meteoroEm(jogo, 376, 430, 100).colidiu(nave)).toBe(false);
        });

        it('a conta é: distância² menor que (metade da nave)² + (metade do meteoro)²', () => {
            const jogo = abrirNaPartida();
            const nave = jogo.ler('nave');

            // 25² + 60² = 65²: a 65 de distância ainda não bate, a 64 bate.
            expect(meteoroEm(jogo, 320, 365, 120).colidiu(nave)).toBe(false);
            expect(meteoroEm(jogo, 320, 366, 120).colidiu(nave)).toBe(true);
            // Na diagonal: 39² + 52² = 65².
            expect(meteoroEm(jogo, 359, 378, 120).colidiu(nave)).toBe(false);
            expect(meteoroEm(jogo, 358, 378, 120).colidiu(nave)).toBe(true);
        });

        it('acompanha a nave: vale a posição dela na hora', () => {
            const jogo = abrirNaPartida();
            const nave = jogo.ler('nave');
            const meteoro = meteoroEm(jogo, 100, 430, 100);

            expect(meteoro.colidiu(nave)).toBe(false);
            nave.position = 110;
            expect(meteoro.colidiu(nave)).toBe(true);
        });
    });
});

describe('Estrela', () => {
    it('nasce em qualquer lugar da tela, com velocidade de 1 a 5 e brilho de 50 a 255', () => {
        const jogo = abrirNoTreino();
        jogo.window.random.mockClear();
        jogo.sorteio.proximos = [0.25, 0.75, 0, 1];

        const estrela = jogo.ler('new Estrela()');

        expect(jogo.window.random.mock.calls).toEqual([[640], [480], [1, 5], [50, 255]]);
        expect(estrela.position.x).toBe(160);
        expect(estrela.position.y).toBe(360);
        expect(estrela.velocity).toBe(1);
        expect(estrela.color).toBe(255);
    });

    it('cai reto, a própria velocidade a cada quadro', () => {
        const jogo = abrirNoTreino();
        const estrela = jogo.ler('new Estrela()');

        estrela.atualizar();
        estrela.atualizar();

        expect(estrela.position.x).toBe(320);
        expect(estrela.position.y).toBe(246);
        expect(estrela.velocity).toBe(3);
    });

    it('quando passa do chão volta para o topo com novo lugar, velocidade e brilho', () => {
        const jogo = abrirNoTreino();
        const estrela = jogo.ler('new Estrela()');
        estrela.position.y = 479;
        jogo.sorteio.proximos = [0.1, 1, 0];

        estrela.atualizar();

        expect(estrela.position.x).toBe(64);
        expect(estrela.position.y).toBe(0);
        expect(estrela.velocity).toBe(5);
        expect(estrela.color).toBe(50);
    });

    it('exatamente no chão ainda não volta', () => {
        const jogo = abrirNoTreino();
        const estrela = jogo.ler('new Estrela()');
        estrela.position.y = 477;

        estrela.atualizar();

        expect(estrela.position.y).toBe(480);
    });

    it('é desenhada como um ponto azulado', () => {
        const jogo = abrirNoTreino();
        const estrela = jogo.ler('new Estrela()');
        jogo.desenhos.length = 0;

        estrela.exibir();

        expect(jogo.desenhos).toEqual([
            ['stroke', 152.5, 152.5, 255],
            ['strokeWeight', 1],
            ['point', 320, 240],
        ]);
    });

    it('criarEstrelas faz um céu novo com 100 estrelas', () => {
        const jogo = abrirNoTreino();

        jogo.ler('criarEstrelas()');
        const primeiroCeu = jogo.ler('estrelas');
        jogo.ler('criarEstrelas()');
        const segundoCeu = jogo.ler('estrelas');

        expect(primeiroCeu.length).toBe(100);
        expect(segundoCeu.length).toBe(100);
        expect(segundoCeu).not.toBe(primeiroCeu);
        expect(segundoCeu.every((estrela) => estrela instanceof jogo.ler('Estrela'))).toBe(true);
    });
});
