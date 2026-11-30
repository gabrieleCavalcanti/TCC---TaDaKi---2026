
import { describe, it, expect } from 'vitest';
import likeRoutes from '../../src/routes/like.routes';

/**
 * Suíte de testes unitários para a camada de Rotas de Likes.
 *
 * Valida se o roteador específico de likes foi instanciado corretamente
 * e se os endpoints esperados estão devidamente registrados na pilha do Express Router.
 */
describe('Like Routes', () => {

    /**
     * Testa a exportação do roteador específico de likes
     * ('/routes/like.routes.ts').
     *
     * O Router do Express deve ser um middleware válido (tipo 'function').
     */
    it('deve exportar likeRoutes com sucesso', () => {
        // [ASSERT] Valida se o roteador de likes foi importado e definido
        expect(likeRoutes).toBeDefined();

        // [ASSERT] Valida se é uma função de middleware compatível com app.use() do Express
        expect(typeof likeRoutes).toBe('function');
    });

    /**
     * Testa se os endpoints de likes foram registrados corretamente.
     *
     * Inspeciona a propriedade interna 'stack' do Router para verificar
     * se os caminhos esperados estão registrados.
     */
    it('deve exportar likeRoutes com endpoints registrados', () => {
        // [ACT] Acessa a pilha interna de rotas (stack) do Express Router
        const stack = (likeRoutes as any).stack;

        // Mapeia todas as camadas que possuem definição de rota
        // e filtra apenas os caminhos válidos
        const paths = stack
            .map((layer: any) => layer.route?.path)
            .filter(Boolean);

        // [ASSERT] Verifica se os endpoints esperados estão registrados
        expect(paths).toContain('/likes/toggle');
        expect(paths).toContain('/likes/verificar');
        expect(paths).toContain('/likes/meus');
        expect(paths).toContain('/likes/post');
        expect(paths).toContain('/likes/contar');
    });
});
