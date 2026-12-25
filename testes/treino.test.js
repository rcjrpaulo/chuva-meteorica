import { describe, expect, it } from 'vitest';
import { abrirJogo, abrirNaPartida, abrirNoTreino } from './apoio/abrirJogo.js';

const EXPLICACAO_DO_TREINO =
    'Fique na posição desejada em frente a camêra e clique no comando que quer que seja usado para tal posição.';

describe('Ao abrir a página (setup)', () => {
    it('antes do setup o jogo já está no estado de treino (0), sem pontuação', () => {
        const jogo = abrirJogo();

        expect(jogo.ler('gameState')).toBe(0);
        expect(jogo.ler('predicaoAtual')).toBe(0);
        expect(jogo.ler('maiorPontuacao')).toBe(0);
    });

    it('cria a tela de 640 x 480, preta, dentro de #canvas', () => {
        const jogo = abrirNoTreino();

        expect(jogo.window.createCanvas).toHaveBeenCalledWith(640, 480);
        expect(jogo.document.querySelector('#canvas canvas')).not.toBeNull();
        expect(jogo.desenhos.slice(0, 2)).toEqual([['background', 0], ['noStroke', 30]]);
    });

    it('liga a câmera e deixa o vídeo dela escondido', () => {
        const jogo = abrirNoTreino();

        expect(jogo.window.createCapture).toHaveBeenCalledWith('video', expect.any(Function));
        expect(jogo.camera.elemento.elt.tagName).toBe('VIDEO');
        expect(jogo.camera.elemento.elt.style.display).toBe('none');
    });

    it('prepara o MobileNet como regressão em cima do vídeo da câmera', () => {
        const jogo = abrirNoTreino();

        expect(jogo.ml5.featureExtractor).toHaveBeenCalledWith('MobileNet', expect.any(Function));
        expect(jogo.extrator.regression).toHaveBeenCalledWith(jogo.camera.elemento, expect.any(Function));
        expect(jogo.ler('regressor')).toBe(jogo.regressor);
    });

    it('avisa no console quando a câmera, o MobileNet e o modelo carregam', () => {
        const jogo = abrirNoTreino();
        expect(jogo.mensagensDoConsole).toEqual([]);

        jogo.camera.carregar();
        jogo.ml5.featureExtractor.mock.lastCall[1]();
        jogo.extrator.regression.mock.lastCall[1]();

        expect(jogo.mensagensDoConsole).toEqual(['Video carregou', 'MobileNet carregou', 'Modelo carregou']);
    });

    it('começa no treino: explicação na tela e botões à mostra', () => {
        const jogo = abrirNoTreino();

        expect(jogo.ler('gameState')).toBe(0);
        expect(jogo.info()).toBe(EXPLICACAO_DO_TREINO);
        expect(jogo.estaVisivel('#buttons')).toBe(true);
        expect(jogo.estaVisivel('#train')).toBe(true);
    });

    it('cria três botões de exemplo em #buttons e o "Começar" em #train', () => {
        const jogo = abrirNoTreino();

        const deExemplo = [...jogo.document.querySelectorAll('#buttons button')];
        expect(deExemplo.map((botao) => botao.textContent)).toEqual([
            'Mover para a esquerda',
            'Sem movimento',
            'Mover para a direita',
        ]);
        const deTreino = [...jogo.document.querySelectorAll('#train button')];
        expect(deTreino.map((botao) => botao.textContent)).toEqual(['Começar']);
        for (const botao of [...deExemplo, ...deTreino]) {
            expect(botao.className).toBe('btn btn-primary');
        }
    });
});

describe('Treino (estado 0)', () => {
    it.each([
        ['Mover para a esquerda', -1],
        ['Sem movimento', 0],
        ['Mover para a direita', 1],
    ])('cada clique em "%s" grava 10 exemplos da câmera com o valor %i', (texto, valor) => {
        const jogo = abrirNoTreino();

        jogo.clicar(texto);

        expect(jogo.regressor.addImage).toHaveBeenCalledTimes(10);
        expect(jogo.regressor.addImage.mock.calls).toEqual(Array(10).fill([valor]));

        jogo.clicar(texto);

        expect(jogo.regressor.addImage).toHaveBeenCalledTimes(20);
    });

    it('a cada quadro mostra a imagem da câmera espelhada, na tela toda', () => {
        const jogo = abrirNoTreino();
        jogo.desenhos.length = 0;

        jogo.quadro();

        expect(jogo.desenhos).toEqual([
            ['translate', 640, 0],
            ['scale', -1, 1],
            ['image', jogo.camera.elemento, 0, 0, 640, 480],
        ]);
    });

    it('durante o treino não existe partida: sem nave, sem meteoros e sem estrelas', () => {
        const jogo = abrirNoTreino();

        jogo.quadros(5);

        expect(jogo.ler('nave')).toBeUndefined();
        expect(jogo.ler('meteoros')).toBeUndefined();
        expect(jogo.ler('estrelas')).toBeUndefined();
        expect(jogo.window.ellipse).not.toHaveBeenCalled();
        expect(jogo.window.text).not.toHaveBeenCalled();
    });

    it('"Começar" mostra o aviso de espera e manda a rede treinar', () => {
        const jogo = abrirNoTreino();

        jogo.clicar('Começar');

        expect(jogo.info()).toBe('Carregando... Por favor, aguarde');
        expect(jogo.regressor.train).toHaveBeenCalledTimes(1);
        expect(jogo.ler('gameState')).toBe(0);
    });

    it('enquanto o treino anda, só anota a perda no console e continua no treino', () => {
        const jogo = abrirNoTreino();
        jogo.clicar('Começar');

        jogo.avisarTreino('0.52000');
        jogo.avisarTreino('0.31000');

        expect(jogo.mensagensDoConsole).toEqual(['0.52000', '0.31000']);
        expect(jogo.ler('gameState')).toBe(0);
        expect(jogo.estaVisivel('#buttons')).toBe(true);
        expect(jogo.window.setInterval).not.toHaveBeenCalled();
    });

    it('quando o treino acaba (perda null) a partida começa e a câmera passa a ser lida a cada 200 ms', () => {
        const jogo = abrirNoTreino();
        jogo.clicar('Começar');

        jogo.avisarTreino(null);

        expect(jogo.mensagensDoConsole).toEqual(['Pronto', null]);
        expect(jogo.window.setInterval).toHaveBeenCalledTimes(1);
        expect(jogo.window.setInterval).toHaveBeenCalledWith(jogo.ler('atualizarPredicao'), 200);
        expect(jogo.ler('gameState')).toBe(1);
        expect(jogo.estaVisivel('#buttons')).toBe(false);
        expect(jogo.estaVisivel('#train')).toBe(false);
        expect(jogo.info()).toBe('0 meteoros desviados. Maior pontuação: 0');
    });
});

describe('Leitura da câmera durante a partida (atualizarPredicao)', () => {
    it('a cada intervalo pergunta à rede para que lado ir', () => {
        const jogo = abrirNaPartida();
        expect(jogo.regressor.predict).not.toHaveBeenCalled();

        jogo.passarIntervalo();
        jogo.passarIntervalo();

        expect(jogo.regressor.predict).toHaveBeenCalledTimes(2);
    });

    it('a resposta da rede vira o comando atual da nave', () => {
        const jogo = abrirNaPartida();

        jogo.passarIntervalo();
        jogo.responderPredicao(undefined, -0.8);
        expect(jogo.ler('predicaoAtual')).toBe(-0.8);

        jogo.passarIntervalo();
        jogo.responderPredicao(undefined, 0.3);
        expect(jogo.ler('predicaoAtual')).toBe(0.3);
        expect(jogo.mensagensDoConsole).toEqual(['Pronto', null]);
    });

    it('se a rede der erro, anota no console e mantém o último comando', () => {
        const jogo = abrirNaPartida();
        jogo.passarIntervalo();
        jogo.responderPredicao(undefined, 0.6);

        jogo.passarIntervalo();
        jogo.responderPredicao('câmera desligada');

        expect(jogo.mensagensDoConsole).toContain('Error: câmera desligada');
        expect(jogo.ler('predicaoAtual')).toBe(0.6);
    });

    it('um erro da rede não estraga a nave: ela continua na tela e obedecendo', () => {
        const jogo = abrirNaPartida();
        jogo.ler('meteoros')[0].velocity.y = 0;
        jogo.passarIntervalo();
        jogo.responderPredicao('câmera desligada');

        jogo.quadros(3);

        expect(jogo.ler('nave.position')).toBe(320);
        expect(jogo.ler('nave.velocity')).toBe(0);
    });
});
