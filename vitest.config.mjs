import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        // Cada teste monta a própria página com o jsdom (testes/apoio/abrirJogo.js).
        environment: 'node',
        include: ['testes/**/*.test.js'],
        coverage: {
            provider: 'v8',
            // Só os cinco arquivos do jogo. As bibliotecas de js/ e bootstrap4/ ficam de fora.
            include: [
                'SetupDoJogo.js',
                'InteligenciaArtificialDoJogo.js',
                'Objetos.js',
                'Jogo.js',
                'FimDeJogo.js',
            ],
            // A tabela mostra os cinco arquivos mesmo quando todos estão em 100%.
            reporter: [['text', { skipFull: false }], 'html'],
            reportsDirectory: 'coverage',
            thresholds: {
                statements: 99,
                branches: 99,
                functions: 99,
                lines: 99,
            },
        },
    },
});
