# Chuva Meteórica

[![CI](https://github.com/rcjrpaulo/chuva-meteorica/actions/workflows/ci.yml/badge.svg)](https://github.com/rcjrpaulo/chuva-meteorica/actions/workflows/ci.yml)

**Jogue no site: [rcjrpaulo.github.io/chuva-meteorica](https://rcjrpaulo.github.io/chuva-meteorica/)**

Jogo de navegador controlado pela webcam, feito em 2019 como trabalho de faculdade por
Estevão Simões e Paulo Cardoso.

Você ensina o jogo com a sua própria imagem: grava exemplos de "mover para a esquerda", "não mover"
e "mover para a direita", treina, e depois desvia a nave dos meteoros mexendo o corpo na frente da
câmera.

## Destaques técnicos

- **A rede é treinada no navegador de quem joga.** O MobileNet já treinado extrai as características da imagem e uma
  regressão aprende, com os seus exemplos, um número entre esquerda (-1) e direita (1). Nenhuma imagem sai do
  computador.
- **Sem build e sem instalação:** HTML, CSS e scripts comuns, servidos direto da branch principal pelo GitHub Pages.
- **Testes do jogo inteiro sem câmera nem internet:** os scripts reais rodam numa página simulada, com p5 e ml5 de
  mentira, e o sorteio é controlado. Dá para conferir placar, batida, atrito e dificuldade quadro a quadro.

## Telas

Prints do site no ar. Clique para abrir. A imagem verde é a câmera de teste do navegador, no lugar da webcam.

<a href="https://rcjrpaulo.github.io/chuva-meteorica/"><img src="docs/screenshots/game.png" alt="Nave desviando de um meteoro" width="800"></a>

| Treino |
| --- |
| <a href="https://rcjrpaulo.github.io/chuva-meteorica/"><img src="docs/screenshots/training.png" alt="Tela de treino, com a imagem da câmera e os botões de movimento" height="300"></a> |

## Como jogar

Abra o [site](https://rcjrpaulo.github.io/chuva-meteorica/) ou rode no seu computador. O navegador só libera a câmera em `localhost` ou em
HTTPS, então sirva a pasta:

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000`, permita a câmera, grave alguns exemplos de cada movimento, clique em
"Começar" e jogue.

## Regras

O jogo tem três estados (`gameState`, em `game/GameSetup.js`): treino (0), partida (1) e fim de
jogo (2).

### Treino

- A tela tem 640 por 480 e mostra a imagem da câmera espelhada (`trainNetwork`).
- Cada clique em "Mover para a esquerda", "Sem movimento" ou "Mover para a direita" grava 10
  exemplos da imagem da câmera com o valor -1, 0 ou 1 (`createExamplesButton`).
- "Começar" mostra "Carregando... Por favor, aguarde" e treina a rede. Quando o treino acaba, os
  botões somem e a partida começa.
- Sem nenhum exemplo gravado o treino não anda e o aviso de espera fica na tela (o erro só aparece
  no console do navegador). É só gravar os exemplos e clicar em "Começar" de novo.

### Partida

- Começa com o placar em zero, a nave parada no meio, um meteoro acima da tela e 100 estrelas
  (`changeState`).
- A cada 200 milissegundos o jogo pergunta à rede para que lado ir (`updatePrediction`). A
  resposta é um número: perto de -1 é esquerda, perto de 0 é parado, perto de 1 é direita. Se a
  rede der erro, continua valendo a última resposta.
- **Nave** (`Ship`, em `game/Objects.js`): a cada quadro ganha velocidade igual à resposta vezes 5 e
  perde um quarto por atrito. Anda no máximo 8 pontos por quadro e não sai da tela: para a 50
  pontos de cada borda.
- **Meteoro** (`Meteor`): nasce acima da tela com tamanho de 50 a 120, desce de 1 a 3 pontos por
  quadro e anda até 3 para um dos lados. Quando bate numa parede lateral, volta.
- **Pontos**: o meteoro que some inteiro por baixo da tela vale 1 ponto e volta para cima com novo
  tamanho, lugar e velocidade. O placar e a maior pontuação aparecem acima da tela. A maior
  pontuação vale enquanto a página estiver aberta; ao recarregar, volta a zero.
- **Batida** (`collidesWith`): acontece quando a distância entre o centro da nave e o do meteoro, ao
  quadrado, é menor que (metade da nave)² + (metade do meteoro)². Na prática os dois precisam se
  sobrepor um pouco: encostar de leve não conta. Bateu, acabou a partida (`gameLoop`, em
  `game/Game.js`).
- **Dificuldade**:
  - A partir do 10º desvio, a velocidade máxima do meteoro que volta passa a ser 3 mais um décimo
    do placar (4 com 10 pontos, 6 com 30), para baixo e para a direita. Para a esquerda o máximo
    continua 3.
  - Entra um meteoro a mais a cada 3600 quadros (cerca de 1 minuto, contando desde que a página
    abriu) e, fora isso, cada quadro tem 1 chance em 10 mil de trazer mais um (`gameLoop`).

### Fim de jogo

- Aparece "VOCÊ PERDEU" no meio da tela. As estrelas continuam caindo; a nave e os meteoros ficam
  parados (`gameOver`, em `game/GameOver.js`).
- A barra de espaço começa outra partida, sem passar pelo treino: placar em zero, nave no meio e
  um meteoro só. A maior pontuação continua guardada (`keyPressed`).
- Outras teclas não fazem nada, e a barra de espaço só vale no fim de jogo.

## Desenvolvimento

Precisa do Node 22 ou mais novo.

```bash
npm install
npm test               # testes e cobertura
npm run lint           # ESLint (lint:fix conserta o que der)
npm run format:check   # Prettier (format aplica)
```

Os testes ficam em `tests/` e usam Vitest e jsdom. Eles abrem o `index.html`, carregam os cinco
arquivos do jogo na mesma ordem do navegador e trocam o p5 e o ml5 por versões de mentira
(`tests/support/`), para não depender de câmera nem de internet.

O comando também mede a cobertura dos cinco arquivos do jogo e falha se ela ficar abaixo de 99%. O relatório fica em `coverage/index.html`.

O `package.json` existe só para os testes e as ferramentas. Para jogar não precisa instalar nada. A organização do
código, as regras do repositório e os guias para agentes de IA estão no [AGENTS.md](AGENTS.md).

## Como foi feito

- [p5.js](https://p5js.org) 0.6.1 para o desenho e a câmera
- [ml5.js](https://ml5js.org) 0.x: `featureExtractor` do MobileNet com regressão, treinado no navegador
- Bootstrap 4

As bibliotecas ficam dentro do repositório (`js/`, `bootstrap4/`) e foram mantidas nas versões
originais de propósito: o ml5 1.x removeu o `featureExtractor`, então atualizar significaria
reescrever a parte de inteligência do jogo.

## Licença

[MIT](LICENSE). As bibliotecas incluídas no repositório (Bootstrap, jQuery, Popper, p5 e ml5) seguem as licenças dos seus autores.
