
import { describe, it, expect } from 'vitest';
import postRoutes from '../../src/routes/post.routes';

/**
 * Suíte de testes unitários para a camada de Rotas de Posts.
 *
 * Valida se o roteador específico de posts foi instanciado corretamente
 * e se os endpoints esperados estão devidamente registrados na pilha do Express Router.
 */
describe('Post Routes', () => {

    /**
     * Testa a exportação do roteador específico de posts
     * ('/routes/post.routes.ts').
     *
     * O Router do Express deve ser um middleware válido (tipo 'function').
     */
    it('deve exportar postRoutes com sucesso', () => {
        // [ASSERT] Valida se o roteador de posts foi importado e definido
        expect(postRoutes).toBeDefined();

        // [ASSERT] Valida se é uma função de middleware compatível com app.use() do Express
        expect(typeof postRoutes).toBe('function');
    });

    /**
     * Testa se os endpoints de posts foram registrados corretamente.
     *
     * Inspeciona a propriedade interna 'stack' do Router para verificar
     * se os caminhos esperados estão registrados.
     */
    it('deve exportar postRoutes com endpoints registrados', () => {
        // [ACT] Acessa a pilha interna de rotas (stack) do Express Router
        const stack = (postRoutes as any).stack;

        // Mapeia todas as camadas que possuem definição de rota
        // e filtra apenas os caminhos válidos
        const paths = stack
            .map((layer: any) => layer.route?.path)
            .filter(Boolean);

        // [ASSERT] Verifica se os endpoints esperados estão registrados
        expect(paths).toContain('/posts/arquivados');
        expect(paths).toContain('/posts');
        expect(paths).toContain('/posts/desarquivar');
        expect(paths).toContain('/posts/id');
        expect(paths).toContain('/posts/categoria');
        expect(paths).toContain('/posts/organizacao');
    });
});
