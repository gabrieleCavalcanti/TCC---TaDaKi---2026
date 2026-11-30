
import { describe, it, expect } from 'vitest';
import areaAtuacaoRoutes from '../../src/routes/areaAtuacao.routes';

/**
 * Suíte de testes unitários para a camada de Rotas de Área de Atuação.
 *
 * Valida se o roteador específico de áreas de atuação foi instanciado corretamente
 * e se os endpoints esperados estão devidamente registrados na pilha do Express Router.
 */
describe('AreaAtuacao Routes', () => {

    /**
     * Testa a exportação do roteador específico de áreas de atuação
     * ('/routes/areaAtuacao.routes.ts').
     *
     * O Router do Express deve ser um middleware válido (tipo 'function').
     */
    it('deve exportar areaAtuacaoRoutes com sucesso', () => {
        // [ASSERT] Valida se o roteador de áreas de atuação foi importado e definido
        expect(areaAtuacaoRoutes).toBeDefined();

        // [ASSERT] Valida se é uma função de middleware compatível com app.use() do Express
        expect(typeof areaAtuacaoRoutes).toBe('function');
    });

    /**
     * Testa se os endpoints de áreas de atuação foram registrados corretamente.
     *
     * Inspeciona a propriedade interna 'stack' do Router para verificar
     * se os caminhos esperados estão registrados.
     */
    it('deve exportar areaAtuacaoRoutes com endpoints registrados', () => {
        // [ACT] Acessa a pilha interna de rotas (stack) do Express Router
        const stack = (areaAtuacaoRoutes as any).stack;

        // Mapeia todas as camadas que possuem definição de rota
        // e filtra apenas os caminhos válidos
        const paths = stack
            .map((layer: any) => layer.route?.path)
            .filter(Boolean);

        // [ASSERT] Verifica se os endpoints esperados estão registrados
        expect(paths).toContain('/AreaAtuacao');
        expect(paths).toContain('/BuscarArea');
        expect(paths).toContain('/AreaAtuacao/:id_area_atuacao');
    });
});
