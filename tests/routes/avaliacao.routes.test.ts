
import { describe, it, expect } from 'vitest';
import avaliacaoRoutes from '../../src/routes/avaliacao.routes';

/**
 * Suíte de testes unitários para a camada de Rotas de Avaliação.
 *
 * Valida se o roteador específico de avaliações foi instanciado corretamente
 * e se os endpoints esperados estão devidamente registrados na pilha do Express Router.
 */
describe('Avaliacao Routes', () => {

    /**
     * Testa a exportação do roteador específico de avaliações
     * ('/routes/avaliacao.routes.ts').
     *
     * O Router do Express deve ser um middleware válido (tipo 'function').
     */
    it('deve exportar avaliacaoRoutes com sucesso', () => {
        // [ASSERT] Valida se o roteador de avaliações foi importado e definido
        expect(avaliacaoRoutes).toBeDefined();

        // [ASSERT] Valida se é uma função de middleware compatível com app.use() do Express
        expect(typeof avaliacaoRoutes).toBe('function');
    });

    /**
     * Testa se os endpoints de avaliações foram registrados corretamente.
     *
     * Inspeciona a propriedade interna 'stack' do Router para verificar
     * se os caminhos esperados estão registrados.
     */
    it('deve exportar avaliacaoRoutes com endpoints registrados', () => {
        // [ACT] Acessa a pilha interna de rotas (stack) do Express Router
        const stack = (avaliacaoRoutes as any).stack;

        // Mapeia todas as camadas que possuem definição de rota
        // e filtra apenas os caminhos válidos
        const paths = stack
            .map((layer: any) => layer.route?.path)
            .filter(Boolean);

        // [ASSERT] Verifica se os endpoints esperados estão registrados
        expect(paths).toContain('/Avaliacao');
        expect(paths).toContain('/Avaliacao/:id_avaliacao');
    });
});
