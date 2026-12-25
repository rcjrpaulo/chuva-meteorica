// p5.js de mentira, só com o que o jogo usa.
// As funções de desenho apenas anotam as chamadas. As de conta (random, constrain, sq, createVector)
// seguem a regra do p5 0.6.1. As de página (select, createButton...) mexem no DOM de verdade do jsdom.
import { vi } from 'vitest';

const FUNCOES_DE_DESENHO = [
    'background', 'noStroke', 'stroke', 'strokeWeight', 'fill', 'ellipse', 'point',
    'translate', 'scale', 'image', 'textAlign', 'textSize', 'text',
];

class ElementoFalso {
    constructor(elt) {
        this.elt = elt;
    }

    child(filho) {
        this.elt.appendChild(filho.elt);
        return this;
    }

    parent(pai) {
        pai.elt.appendChild(this.elt);
        return this;
    }

    html(conteudo) {
        this.elt.innerHTML = conteudo;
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

    addClass(classe) {
        this.elt.className = this.elt.className ? this.elt.className + ' ' + classe : classe;
        return this;
    }

    mouseClicked(aoClicar) {
        this.elt.addEventListener('click', aoClicar);
        return this;
    }
}

class VetorFalso {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }

    add(outro) {
        this.x += outro.x;
        this.y += outro.y;
        return this;
    }
}

export function instalarP5Falso(window) {
    const { document } = window;

    // Cada chamada de desenho vira uma linha aqui, na ordem: ['fill', 255], ['text', 'VOCÊ PERDEU', 320, 240]...
    const desenhos = [];
    for (const nome of FUNCOES_DE_DESENHO) {
        window[nome] = vi.fn((...argumentos) => {
            desenhos.push([nome, ...argumentos]);
        });
    }

    // random(): o teste escolhe os próximos sorteios (de 0 a 1). Sem escolha, sai sempre o meio (0.5).
    const sorteio = { proximos: [], padrao: 0.5 };
    window.random = vi.fn((minimo, maximo) => {
        const sorteado = sorteio.proximos.length > 0 ? sorteio.proximos.shift() : sorteio.padrao;
        if (minimo === undefined) {
            return sorteado;
        }
        if (maximo === undefined) {
            return sorteado * minimo;
        }
        return sorteado * (maximo - minimo) + minimo;
    });

    window.constrain = (valor, minimo, maximo) => Math.max(Math.min(valor, maximo), minimo);
    window.sq = (valor) => valor * valor;
    window.createVector = (x, y) => new VetorFalso(x, y);

    window.VIDEO = 'video';
    window.CENTER = 'center';
    window.frameCount = 0;
    window.key = '';

    window.select = (seletor) => {
        const elt = document.querySelector(seletor);
        return elt ? new ElementoFalso(elt) : null;
    };

    const criarElemento = (tag) => {
        const elt = document.createElement(tag);
        document.body.appendChild(elt);
        return new ElementoFalso(elt);
    };

    window.createCanvas = vi.fn((largura, altura) => {
        window.width = largura;
        window.height = altura;
        return criarElemento('canvas');
    });

    // A câmera de mentira só "carrega" quando o teste chama camera.carregar().
    const camera = { elemento: null, carregar: null };
    window.createCapture = vi.fn((tipo, aoCarregar) => {
        camera.elemento = criarElemento(tipo);
        camera.carregar = aoCarregar;
        return camera.elemento;
    });

    window.createButton = vi.fn((texto) => criarElemento('button').html(texto));

    return { desenhos, sorteio, camera };
}
