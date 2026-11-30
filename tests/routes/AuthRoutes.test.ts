
import { describe, it, expect } from 'vitest';
import authRoutes from '../../src/routes/AuthRoutes';

/**
 * Suíte de testes unitários para a camada de Rotas de Autenticação.
 *
 * Valida se o roteador específico de autenticação foi instanciado corretamente
 * e se os endpoints esperados estão devidamente registrados na pilha do Express Router.
 */
describe('Auth Routes', () => {

    /**
     * Testa a exportação do roteador específico de autenticação
     * ('/routes/AuthRoutes.ts').
     *
     * O Router do Express deve ser um middleware válido (tipo 'function').
     */
    it('deve exportar authRoutes com sucesso', () => {
        // [ASSERT] Valida se o roteador de autenticação foi importado e definido
        expect(authRoutes).toBeDefined();

        // [ASSERT] Valida se é uma função de middleware compatível com app.use() do Express
        expect(typeof authRoutes).toBe('function');
    });

    /**
     * Testa se os endpoints de autenticação foram registrados corretamente.
     *
     * Inspeciona a propriedade interna 'stack' do Router para verificar
     * se os caminhos esperados estão registrados.
     */
    it('deve exportar authRoutes com endpoints registrados', () => {
        // [ACT] Acessa a pilha interna de rotas (stack) do Express Router
        const stack = (authRoutes as any).stack;

        // Mapeia todas as camadas que possuem definição de rota
        // e filtra apenas os caminhos válidos
        const paths = stack
            .map((layer: any) => layer.route?.path)
            .filter(Boolean);

        // [ASSERT] Verifica se os endpoints esperados estão registrados
        expect(paths).toContain('/login');
        expect(paths).toContain('/refresh');
        expect(paths).toContain('/logout');
        expect(paths).toContain('/me');
        expect(paths).toContain('/rotaProtegida');
        expect(paths).toContain('/forgot-password');
        expect(paths).toContain('/reset-password');
        expect(paths).toContain('/google');
    });
});
