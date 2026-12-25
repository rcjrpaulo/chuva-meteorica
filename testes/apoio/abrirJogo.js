// Abre o jogo como o navegador faz: lê o index.html, pega os <script> do jogo na ordem em que
// aparecem e roda cada um como script comum (não módulo) na mesma página. Assim os `let`, as
// classes e as funções de um arquivo ficam visíveis para os outros, igual no navegador.
//
// As bibliotecas de js/ e bootstrap4/ não são carregadas: no lugar delas entram o p5 e o ml5 de
// mentira. Cada abrirJogo() é uma página nova, com tudo zerado.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';
import { vi } from 'vitest';
import { criarMl5Falso } from './ml5Falso.js';
import { instalarP5Falso } from './p5Falso.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PASTAS_DE_BIBLIOTECAS = ['js/', 'bootstrap4/'];

// Compila cada arquivo uma vez só, com o endereço do arquivo de verdade.
// É esse endereço que faz a cobertura ser contada no arquivo do jogo.
const compilados = new Map();
function compilar(arquivo) {
    if (!compilados.has(arquivo)) {
        const caminho = path.join(RAIZ, arquivo);
        const codigo = fs.readFileSync(caminho, 'utf8');
        compilados.set(arquivo, new vm.Script(codigo, { filename: pathToFileURL(caminho).href }));
    }
    return compilados.get(arquivo);
}

export function abrirJogo() {
    const mensagensDoConsole = [];
    const consoleDaPagina = new VirtualConsole();
    consoleDaPagina.on('log', (...partes) => mensagensDoConsole.push(partes.length === 1 ? partes[0] : partes));

    const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
    const dom = new JSDOM(html, {
        url: 'http://localhost:8000/',
        runScripts: 'outside-only',
        virtualConsole: consoleDaPagina,
    });
    const { window } = dom;
    const { document } = window;

    const p5 = instalarP5Falso(window);
    const { ml5, extrator, regressor } = criarMl5Falso();
    window.ml5 = ml5;
    window.setInterval = vi.fn();

    const scripts = [...document.querySelectorAll('script[src]')].map((script) => script.getAttribute('src'));
    const scriptsDoJogo = scripts.filter((src) => !PASTAS_DE_BIBLIOTECAS.some((pasta) => src.startsWith(pasta)));

    const pagina = dom.getInternalVMContext();
    for (const arquivo of scriptsDoJogo) {
        compilar(arquivo).runInContext(pagina);
    }

    const jogo = {
        window,
        document,
        scripts,
        scriptsDoJogo,
        mensagensDoConsole,
        desenhos: p5.desenhos,
        sorteio: p5.sorteio,
        camera: p5.camera,
        ml5,
        extrator,
        regressor,

        // Lê uma variável ou conta da página, como no console do navegador: ler('nave.position').
        ler(codigo) {
            return vm.runInContext(codigo, pagina);
        },

        // Troca o valor de uma variável da página: definir('predicaoAtual', 1).
        definir(nome, valor) {
            vm.runInContext(`(valor) => { ${nome} = valor; }`, pagina)(valor);
        },

        info() {
            return document.querySelector('#info').innerHTML;
        },

        estaVisivel(seletor) {
            return document.querySelector(seletor).style.display !== 'none';
        },

        botao(texto) {
            const achado = [...document.querySelectorAll('button')].find((botao) => botao.textContent === texto);
            if (!achado) {
                throw new Error(`Botão "${texto}" não existe na página`);
            }
            return achado;
        },

        clicar(texto) {
            jogo.botao(texto).click();
        },

        // O p5 chama setup() uma vez quando a página carrega.
        setup() {
            window.setup();
        },

        // O p5 soma 1 em frameCount e chama draw() a cada quadro.
        quadro() {
            window.frameCount += 1;
            window.draw();
        },

        quadros(quantidade) {
            for (let i = 0; i < quantidade; i++) {
                jogo.quadro();
            }
        },

        // O p5 guarda a tecla em `key` e chama keyPressed().
        apertar(tecla) {
            window.key = tecla;
            window.keyPressed();
        },

        // A rede neural avisa o andamento do treino: uma perda por lote e null quando termina.
        avisarTreino(perda) {
            regressor.train.mock.lastCall[0](perda);
        },

        // O setInterval de mentira não roda sozinho: o teste "passa" os 200 ms chamando isto.
        passarIntervalo() {
            for (const [funcao] of window.setInterval.mock.calls) {
                funcao();
            }
        },

        // A rede neural responde a última pergunta de predição.
        responderPredicao(erro, valor) {
            regressor.predict.mock.lastCall[0](erro, valor);
        },
    };

    return jogo;
}

// Página carregada e setup() já chamado: tela de treino.
export function abrirNoTreino() {
    const jogo = abrirJogo();
    jogo.setup();
    return jogo;
}

// Treino terminado: partida começando.
export function abrirNaPartida() {
    const jogo = abrirNoTreino();
    jogo.clicar('Começar');
    jogo.avisarTreino(null);
    return jogo;
}
