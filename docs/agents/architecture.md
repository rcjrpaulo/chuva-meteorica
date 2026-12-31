# Arquitetura

O p5 em modo global chama três funções da página: `setup()` uma vez, `draw()` a cada quadro e `keyPressed()` a cada
tecla. Tudo parte delas.

```
setup() ── câmera, rede e botões ── mudaEstado(0)

draw() ─┬─ estado 0 ── treinarRede()   mostra a câmera
        ├─ estado 1 ── gameLoop()      partida
        └─ estado 2 ── gameOver()      fim de jogo

a cada 200 ms ── atualizarPredicao() ── predicaoAtual ── Nave.atualizar()
```

## Um papel por arquivo

| Arquivo em `jogo/` | Papel |
| --- | --- |
| `SetupDoJogo.js` | Variáveis do jogo, montagem da página, troca de estado (`mudaEstado`) e teclado |
| `InteligenciaArtificialDoJogo.js` | Entrada: imagem da câmera no treino e pergunta à rede durante a partida |
| `Objetos.js` | `Nave`, `Meteoro` e `Estrela`: cada um sabe se mover (`atualizar`) e se desenhar (`exibir`) |
| `Jogo.js` | O que acontece num quadro da partida: mover, desenhar, bater, trazer meteoro novo |
| `FimDeJogo.js` | A tela de fim |

## Estado

São scripts clássicos: `let`, classes e funções do topo de um arquivo ficam visíveis nos outros. O estado
(`gameState`, `predicaoAtual`, `numDesvios`, `nave`, `meteoros`...) é declarado **só** em `SetupDoJogo.js`.

- Troque de estado **só por `mudaEstado`**: ela também zera a partida, mostra ou esconde os botões e muda o aviso.
- A rede só escreve em `predicaoAtual`, e a nave só lê dali. Para controlar a nave de outro jeito (teclado, por
  exemplo), basta escrever o mesmo número, de -1 a 1.
- Se a rede der erro, `atualizarPredicao` mantém o último valor. Sem isso a posição viraria `NaN` e a nave sumiria.

## Onde colocar código novo

- Objeto que aparece na tela: classe em `Objetos.js`, com `exibir` e `atualizar`, criada em `mudaEstado` e chamada em
  `gameLoop`.
- Regra de um quadro da partida: `Jogo.js`. Regra de um objeto só: método dele, como `Meteoro.contarDesvio`.
- Estado novo: um número em `gameState`, um ramo em `draw` e um em `mudaEstado`.
- Arquivo novo: `<script>` no `index.html`, na ordem certa, e a lista em `testes/pagina.test.js`.

## Decisões

- **Sem módulos.** `import` pediria o p5 em modo de instância e mudaria todo o código, sem ganho para um jogo deste
  tamanho.
- **Bibliotecas dentro do repositório**, para o jogo de 2019 continuar abrindo igual. O modelo do MobileNet, porém, é
  baixado da internet pelo ml5.

## Referências

- [Organizing Code with Functions](https://p5js.org/tutorials/organizing-code-with-functions/), p5.js: função própria
  no lugar de bloco repetido
- [How to Optimize Your Sketches](https://p5js.org/tutorials/how-to-optimize-your-sketches/), p5.js: preparar no
  `setup`, deixar o `draw` leve
