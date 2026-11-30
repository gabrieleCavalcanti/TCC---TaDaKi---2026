
import { describe, it, expect } from 'vitest';
import pessoaRoutes from '../../src/routes/pessoa.routes';

/**
 * Suíte de testes unitários para a camada de Rotas de Pessoa.
 *
 * Valida se o roteador específico de pessoas foi instanciado corretamente
 * e se os endpoints esperados estão devidamente registrados na pilha do Express Router.
 */
describe('Pessoa Routes', () => {

    /**
     * Testa a exportação do roteador específico de pessoas
     * ('/routes/pessoa.routes.ts').
     *
     * O Router do Express deve ser um middleware válido (tipo 'function').
     */
    it('deve exportar pessoaRoutes com sucesso', () => {
        // [ASSERT] Valida se o roteador de pessoas foi importado e definido
        expect(pessoaRoutes).toBeDefined();

        // [ASSERT] Valida se é uma função de middleware compatível com app.use() do Express
        expect(typeof pessoaRoutes).toBe('function');
    });

    /**
     * Testa se os endpoints de pessoas foram registrados corretamente.
     *
     * Inspeciona a propriedade interna 'stack' do Router para verificar
     * se os caminhos esperados estão registrados.
     */
    it('deve exportar pessoaRoutes com endpoints registrados', () => {
        // [ACT] Acessa a pilha interna de rotas (stack) do Express Router
        const stack = (pessoaRoutes as any).stack;

        // Mapeia todas as camadas que possuem definição de rota
        // e filtra apenas os caminhos válidos
        const paths = stack
            .map((layer: any) => layer.route?.path)
            .filter(Boolean);

        // [ASSERT] Verifica se os endpoints esperados estão registrados
        expect(paths).toContain('/pessoas');
    });
});
