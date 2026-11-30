
import { describe, it, expect } from 'vitest';
import favoritoRoutes from '../../src/routes/favorito.routes';

/**
 * Suíte de testes unitários para a camada de Rotas de Favoritos.
 *
 * Valida se o roteador específico de favoritos foi instanciado corretamente
 * e se os endpoints esperados estão devidamente registrados na pilha do Express Router.
 */
describe('Favorito Routes', () => {

    /**
     * Testa a exportação do roteador específico de favoritos
     * ('/routes/favorito.routes.ts').
     *
     * O Router do Express deve ser um middleware válido (tipo 'function').
     */
    it('deve exportar favoritoRoutes com sucesso', () => {
        // [ASSERT] Valida se o roteador de favoritos foi importado e definido
        expect(favoritoRoutes).toBeDefined();

        // [ASSERT] Valida se é uma função de middleware compatível com app.use() do Express
        expect(typeof favoritoRoutes).toBe('function');
    });

    /**
     * Testa se os endpoints de favoritos foram registrados corretamente.
     *
     * Inspeciona a propriedade interna 'stack' do Router para verificar
     * se os caminhos esperados estão registrados.
     */
    it('deve exportar favoritoRoutes com endpoints registrados', () => {
        // [ACT] Acessa a pilha interna de rotas (stack) do Express Router
        const stack = (favoritoRoutes as any).stack;

        // Mapeia todas as camadas que possuem definição de rota
        // e filtra apenas os caminhos válidos
        const paths = stack
            .map((layer: any) => layer.route?.path)
            .filter(Boolean);

        // [ASSERT] Verifica se os endpoints esperados estão registrados
        expect(paths).toContain('/Favoritos');
        expect(paths).toContain('/Favoritos/:id_favorito');
    });
});
