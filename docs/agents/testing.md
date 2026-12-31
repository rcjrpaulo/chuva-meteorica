# Testes

`npm test` roda o Vitest e mede a cobertura dos arquivos de `jogo/`, com mínimo de 99% em linhas, funções, desvios e
instruções (`vitest.config.mjs`).

## Como funciona

`testes/apoio/abrirJogo.js` lê o `index.html` de verdade, pega os `<script>` do jogo na ordem da página e roda cada um
como script comum numa página do jsdom. No lugar do p5 e do ml5 entram `p5Falso.js` e `ml5Falso.js`. Cada chamada abre
uma página nova, com tudo zerado.

| Função | Para quê |
| --- | --- |
| `abrirJogo()` | Página carregada, antes do `setup()` |
| `abrirNoTreino()` | Depois do `setup()` |
| `abrirNaPartida()` | Treino terminado, partida começando |
| `jogo.quadro()`, `jogo.quadros(n)` | Passa quadros |
| `jogo.clicar(texto)`, `jogo.apertar(tecla)` | Ações da pessoa |
| `jogo.avisarTreino(perda)`, `jogo.responderPredicao(erro, valor)` | Respostas da rede; `null` encerra o treino |
| `jogo.ler(codigo)`, `jogo.definir(nome, valor)` | Lê ou muda variável da página |
| `jogo.sorteio.proximos = [...]` | Próximos sorteios, de 0 a 1; sem isso, sai sempre o meio do intervalo |
| `jogo.desenhos` | Tudo que foi mandado desenhar, em ordem |

## Convenções

- Um arquivo por assunto: `treino`, `jogo`, `fimDeJogo`, `objetos`, `pagina`.
- O título diz a regra em português, como no `README.md`.
- A **ordem e a quantidade de chamadas a `random`** são verificadas. Mudar a ordem dos sorteios muda o teste.
- Função do p5 que ainda não é simulada precisa entrar em `p5Falso.js`.

## O que os testes não veem

Câmera, MobileNet e desenho de verdade. Para isso, abra o jogo no Chrome. Sem webcam, as opções
`--use-fake-device-for-media-stream --use-fake-ui-for-media-stream` dão uma câmera de teste.
