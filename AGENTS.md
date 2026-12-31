# Chuva Meteórica — guia para agentes

Jogo de navegador controlado pela webcam, feito em 2019 como trabalho de faculdade por **Estevão Simões e Paulo
Cardoso**. A pessoa grava exemplos de três movimentos, treina uma rede no próprio navegador e desvia a nave dos meteoros.
Está no ar em https://rcjrpaulo.github.io/chuva-meteorica/.

| Arquivo | Quando ler |
| --- | --- |
| `README.md` | Regras do jogo com a função que cumpre cada uma |
| `docs/agents/architecture.md` | Antes de criar ou mover código em `jogo/` |
| `docs/agents/testing.md` | Antes de escrever ou mudar teste |
| `docs/agents/skills/` | Guias de planejar, implementar, revisar, testar e simplificar |

## Restrições absolutas

- **O jogo não tem build.** O GitHub Pages serve a raiz da `master`. `index.html` fica na raiz e abre só servindo a
  pasta. Nada de empacotador, TypeScript ou `import` nos arquivos de `jogo/`.
- **Não atualize, formate nem edite `js/` e `bootstrap4/`.** São bibliotecas de terceiros. O ml5 1.x removeu o
  `featureExtractor`, que é a base do controle.
- **Mantenha os créditos** de Estevão Simões e Paulo Cardoso.
- **A ordem dos `<script>` importa:** bibliotecas primeiro, depois os cinco arquivos de `jogo/`. `testes/pagina.test.js`
  confere.
- **As imagens da câmera não saem do navegador.** Não envie nem grave.
- Mudou número de regra (velocidade, tamanho, pontos)? O `README.md` descreve cada um e muda junto.

## Stack

p5.js 0.6.1 (modo global) com p5.dom, ml5.js 0.x (MobileNet com regressão) e Bootstrap 4, todos versionados no
repositório. Nas ferramentas: Vitest, jsdom, ESLint, Prettier e Husky.

## Estrutura de pastas

```
index.html            página e ordem dos scripts
css/main.css          estilo próprio
jogo/                 código do jogo, em scripts clássicos
js/, bootstrap4/      bibliotecas de terceiros
testes/               testes; apoio/ tem o p5 e o ml5 de mentira
```

## Comandos

| Comando | O que faz |
| --- | --- |
| `python3 -m http.server 8000` | Serve o jogo em http://localhost:8000 (a câmera só abre em localhost ou HTTPS) |
| `npm test` (igual a `npm run coverage`) | Testes, com cobertura mínima de 99% |
| `npm run lint` / `npm run lint:fix` | ESLint |
| `npm run format:check` / `npm run format` | Prettier |

## Lint, formatação e hooks

- `eslint.config.mjs` lista as funções do p5 que o jogo usa e os nomes que um arquivo de `jogo/` declara para os outros.
  **Usou função nova do p5 ou criou nome compartilhado? Acrescente na lista**, senão o `no-undef` acusa.
- Limites: 400 linhas por arquivo, 80 por função, complexidade 15.
- Husky: `commit-msg` exige Conventional Commits, `pre-commit` roda lint-staged, `pre-push` roda lint e cobertura.

## Git e publicação

- Branch principal: `master`. **Merge na `master` publica o site** em poucos minutos, com ou sem CI verde: confira antes.
- Nomes, mensagens e textos em português, como o código já é.
- O Pages passa os arquivos pelo Jekyll: não use chaves duplas em arquivo Markdown.

## Segurança

Não há servidor, conta nem dado gravado. A câmera só liga com a permissão do navegador. A maior pontuação fica na
memória e some ao recarregar.

## Definition of Done

- [ ] `npm run lint`, `npm run format:check` e `npm test` passam
- [ ] O jogo foi aberto servindo a pasta: gravar exemplos, treinar, jogar, perder e recomeçar com a barra de espaço
- [ ] Mudou regra ou arquivo de lugar? O `README.md` acompanha
