
import { describe, it, expect } from 'vitest';
import categoriaRoutes from '../../src/routes/categoria.routes';

/**
 * Suíte de testes unitários para a camada de Rotas de Categoria.
 *
 * Valida se o roteador específico de categorias foi instanciado corretamente
 * e se os endpoints esperados estão devidamente registrados na pilha do Express Router.
 */
describe('Categoria Routes', () => {

    /**
     * Testa a exportação do roteador específico de categorias
     * ('/routes/categoria.routes.ts').
     *
     * O Router do Express deve ser um middleware válido (tipo 'function').
     */
    it('deve exportar categoriaRoutes com sucesso', () => {
        // [ASSERT] Valida se o roteador de categorias foi importado e definido
        expect(categoriaRoutes).toBeDefined();

        // [ASSERT] Valida se é uma função de middleware compatível com app.use() do Express
        expect(typeof categoriaRoutes).toBe('function');
    });

    /**
     * Testa se os endpoints de categorias foram registrados corretamente.
     *
     * Inspeciona a propriedade interna 'stack' do Router para verificar
     * se os caminhos esperados estão registrados.
     */
    it('deve exportar categoriaRoutes com endpoints registrados', () => {
        // [ACT] Acessa a pilha interna de rotas (stack) do Express Router
        const stack = (categoriaRoutes as any).stack;

        // Mapeia todas as camadas que possuem definição de rota
        // e filtra apenas os caminhos válidos
        const paths = stack
            .map((layer: any) => layer.route?.path)
            .filter(Boolean);

        // [ASSERT] Verifica se os endpoints esperados estão registrados
        expect(paths).toContain('/categorias');
        expect(paths).toContain('/categorias/id');
        expect(paths).toContain('/categorias/buscar');
    });
});
