
import { describe, it, expect } from 'vitest';
import router from '../../src/routes/dashboard.routes';

/**
 * Suíte de testes unitários para a camada de Rotas do Dashboard.
 *
 * Valida se o roteador específico do dashboard foi instanciado corretamente
 * e se o endpoint esperado está devidamente registrado na pilha do Express Router.
 */
describe('Dashboard Routes', () => {

    /**
     * Testa a exportação do roteador específico do dashboard
     * ('/routes/dashboard.routes.ts').
     *
     * O Router do Express deve ser um middleware válido (tipo 'function').
     */
    it('deve exportar router com sucesso', () => {
        // [ASSERT] Valida se o roteador do dashboard foi importado e definido
        expect(router).toBeDefined();

        // [ASSERT] Valida se é uma função de middleware compatível com app.use() do Express
        expect(typeof router).toBe('function');
    });

    /**
     * Testa se o endpoint do dashboard foi registrado corretamente.
     *
     * Inspeciona a propriedade interna 'stack' do Router para verificar
     * se o caminho esperado está registrado.
     */
    it('deve exportar router com endpoints registrados', () => {
        // [ACT] Acessa a pilha interna de rotas (stack) do Express Router
        const stack = (router as any).stack;

        // Mapeia todas as camadas que possuem definição de rota
        // e filtra apenas os caminhos válidos
        const paths = stack
            .map((layer: any) => layer.route?.path)
            .filter(Boolean);

        // [ASSERT] Verifica se o endpoint esperado está registrado
        expect(paths).toContain('/dashboard/organizacao');
    });
});
