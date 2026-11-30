
import { describe, it, expect } from 'vitest';
import enderecoRoutes from '../../src/routes/endereco.routes';

/**
 * Suíte de testes unitários para a camada de Rotas de Endereço.
 *
 * Valida se o roteador específico de endereços foi instanciado corretamente
 * e se os endpoints esperados estão devidamente registrados na pilha do Express Router.
 */
describe('Endereco Routes', () => {

    /**
     * Testa a exportação do roteador específico de endereços
     * ('/routes/endereco.routes.ts').
     *
     * O Router do Express deve ser um middleware válido (tipo 'function').
     */
    it('deve exportar enderecoRoutes com sucesso', () => {
        // [ASSERT] Valida se o roteador de endereços foi importado e definido
        expect(enderecoRoutes).toBeDefined();

        // [ASSERT] Valida se é uma função de middleware compatível com app.use() do Express
        expect(typeof enderecoRoutes).toBe('function');
    });

    /**
     * Testa se os endpoints de endereços foram registrados corretamente.
     *
     * Inspeciona a propriedade interna 'stack' do Router para verificar
     * se os caminhos esperados estão registrados.
     */
    it('deve exportar enderecoRoutes com endpoints registrados', () => {
        // [ACT] Acessa a pilha interna de rotas (stack) do Express Router
        const stack = (enderecoRoutes as any).stack;

        // Mapeia todas as camadas que possuem definição de rota
        // e filtra apenas os caminhos válidos
        const paths = stack
            .map((layer: any) => layer.route?.path)
            .filter(Boolean);

        // [ASSERT] Verifica se os endpoints esperados estão registrados
        expect(paths).toContain('/enderecos');
    });
});
