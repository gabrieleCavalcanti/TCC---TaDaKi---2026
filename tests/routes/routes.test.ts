import { describe, it, expect } from "vitest";
import router from "../../src/routes/routes";

/**
 * Suíte de testes unitários para a camada de Rotas do Express.
 *
 * Valida se o roteador principal da aplicação foi instanciado corretamente
 * e se os sub-roteadores foram devidamente registrados na pilha do Express Router.
 */
describe("Routes", () => {
  /**
   * Testa a exportação do roteador central da aplicação
   * ('/routes/routes.ts').
   *
   * O Router do Express deve ser um middleware válido (tipo 'function').
   */
  it("deve exportar a rota principal router", () => {
    // [ASSERT] Valida se o roteador central raiz foi importado e definido
    expect(router).toBeDefined();

    // [ASSERT] Valida se é uma função de middleware compatível com app.use() do Express
    expect(typeof router).toBe("function");
  });

  /**
   * Testa se os sub-roteadores da aplicação foram registrados corretamente.
   *
   * Inspeciona a propriedade interna 'stack' do Router para verificar
   * se os caminhos dos sub-roteadores estão registrados.
   */
  it("deve exportar router com sub-rotas registradas", () => {
    // [ACT] Acessa a pilha interna de rotas (stack) do Express Router
    const stack = (router as any).stack;

    // [ASSERT] Verifica se o roteador possui pelo menos uma camada registrada
    expect(stack.length).toBeGreaterThan(0);

    // routes.ts registra 11 sub-roteadores (auth, dashboard e 9 outros)
    expect(stack.length).toBe(11);

    // Verifica se cada camada é uma rota direta (layer.route)
    // ou um sub-roteador, que possui sua própria stack (layer.handle.stack).
    // Não depende de layer.regexp, que muda entre versões do Express.
    const paths = stack.every(
      (layer: any) => layer.route || layer.handle?.stack,
    );

    // [ASSERT] Garante que nenhuma camada inválida foi registrada
    expect(paths).toBe(true);
  });
});
