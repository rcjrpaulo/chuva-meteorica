# Chuva Meteórica

Jogo de navegador controlado pela webcam, feito em 2019 como trabalho de faculdade por
Estevão Simões e Paulo Cardoso.

Você ensina o jogo com a sua própria imagem: grava exemplos de "mover para a esquerda", "não mover"
e "mover para a direita", treina, e depois desvia a nave dos meteoros mexendo o corpo na frente da
câmera.

## Como jogar

O navegador só libera a câmera em `localhost` ou em HTTPS, então sirva a pasta:

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000`, permita a câmera, grave alguns exemplos de cada movimento, clique em
treinar e jogue.

## Como foi feito

- [p5.js](https://p5js.org) 0.6.1 para o desenho e a câmera
- [ml5.js](https://ml5js.org) 0.x: `featureExtractor` do MobileNet com regressão, treinado no navegador
- Bootstrap 4

As bibliotecas ficam dentro do repositório (`js/`, `bootstrap4/`) e foram mantidas nas versões
originais de propósito: o ml5 1.x removeu o `featureExtractor`, então atualizar significaria
reescrever a parte de inteligência do jogo.
