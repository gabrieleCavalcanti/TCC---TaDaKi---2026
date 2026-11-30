import { describe, it, expect } from "vitest";
import { AreaAtuacao } from "../../src/models/areaAtuacao.model";

/**
 * Suíte de testes unitários para a classe de domínio AreaAtuacao (Model).
 *
 * Testa regras de negócio encapsuladas na entidade, como validação do tamanho
 * da descrição, valores padrão e métodos de fábrica (Factory Methods).
 */
describe("AreaAtuacao Model", () => {
  /**
   * Testes de criação via construtor tradicional e leitura de propriedades (Getters).
   */
  describe("Instanciação e Getters", () => {
    /**
     * Valida a construção completa com descrição e identificador.
     */
    it("deve criar uma instância válida de AreaAtuacao com todos os parâmetros", () => {
      // [ACT] Instancia a entidade AreaAtuacao passando descrição e ID
      const area = new AreaAtuacao("Tecnologia", 1);

      // [ASSERT] Valida se os getters retornam as propriedades correspondentes
      expect(area.IdAreaAtuacao).toBe(1);
      expect(area.Descricao).toBe("Tecnologia");
    });

    /**
     * Valida a criação sem identificador.
     * Uma nova área de atuação ainda não possui ID.
     */
    it("deve criar uma área de atuação sem ID quando não informado", () => {
      // [ACT] Instancia a entidade sem informar o ID
      const area = new AreaAtuacao("Administração");

      // [ASSERT] Valida se o ID é undefined e a descrição foi atribuída
      expect(area.IdAreaAtuacao).toBeUndefined();
      expect(area.Descricao).toBe("Administração");
    });
  });

  /**
   * Testes de validação aplicados pelo setter da propriedade 'descricao'.
   */
  describe("Validação de Descrição (Setter)", () => {
    /**
     * Valida se a descrição com espaços extras é aceita.
     * O método atual utiliza trim() somente para validar,
     * mas mantém os espaços no valor armazenado.
     */
    it("deve aceitar descrição com espaços no início e no fim", () => {
      // [ACT] Instancia a área de atuação com espaços excedentes
      const area = new AreaAtuacao("  Tecnologia  ");

      // [ASSERT] Valida que o valor original foi mantido
      expect(area.Descricao).toBe("  Tecnologia  ");
    });

    /**
     * Valida se o setter permite atualizar a descrição para um valor válido.
     */
    it("deve permitir alterar a descrição para um valor válido", () => {
      // [ARRANGE] Cria uma área de atuação inicial
      const area = new AreaAtuacao("Tecnologia");

      // [ACT] Altera a propriedade Descricao via setter
      area.descricao = "Administração";

      // [ASSERT] Valida se o novo valor foi atribuído
      expect(area.Descricao).toBe("Administração");
    });

    /**
     * Regra de negócio: a descrição não pode ter menos de 3 caracteres.
     */
    it("deve aceitar descrição com exatamente 3 caracteres", () => {
      // [ARRANGE] Define uma descrição com exatamente 3 caracteres
      const descricao3 = "TI3";

      // [ACT] Instancia com a descrição limite
      const area = new AreaAtuacao(descricao3);

      // [ASSERT] Valida se a descrição foi atribuída corretamente
      expect(area.Descricao).toBe(descricao3);
    });
    /**
     * Regra de negócio: a descrição não pode ultrapassar 45 caracteres.
     */
    it("deve lançar erro se a descrição tiver mais de 45 caracteres", () => {
      // [ARRANGE] Gera uma string de 46 caracteres
      const descricaoLonga = "a".repeat(46);

      // [ACT & ASSERT] Valida se ultrapassar 45 caracteres dispara o erro
      expect(() => new AreaAtuacao(descricaoLonga)).toThrowError(
        "A descrição deve ter no máximo 45 caracteres",
      );
    });

    /**
     * Valida o valor limítrofe superior (boundary test):
     * exatamente 45 caracteres devem ser aceitos.
     */
    it("deve aceitar descrição com exatamente 45 caracteres", () => {
      // [ARRANGE] Gera uma string com exatamente 45 caracteres
      const descricao45 = "a".repeat(45);

      // [ACT] Instancia com a descrição limite
      const area = new AreaAtuacao(descricao45);

      // [ASSERT] Valida se o objeto foi criado corretamente
      expect(area.Descricao).toBe(descricao45);
    });

    /**
     * Valida o valor limítrofe inferior:
     * exatamente 3 caracteres devem ser aceitos.
     */
    it("deve aceitar descrição com exatamente 3 caracteres", () => {
      // [ARRANGE] Define uma descrição com exatamente 3 caracteres
      const descricao3 = "TI3";

      // [ACT] Instancia com a descrição limite
      const area = new AreaAtuacao(descricao3);

      // [ASSERT] Valida se a descrição foi atribuída corretamente
      expect(area.Descricao).toBe(descricao3);
    });
    /**
     * Valida se o setter também aplica a regra de tamanho mínimo.
     */
    it("deve lançar erro ao alterar para uma descrição com menos de 3 caracteres", () => {
      // [ARRANGE] Cria uma área de atuação válida
      const area = new AreaAtuacao("Tecnologia");

      // [ACT & ASSERT] Tenta atribuir uma descrição inválida
      expect(() => {
        area.descricao = "TI";
      }).toThrowError("A descrição deve ter pelo menos 3 caracteres");
    });

    /**
     * Valida se o setter também aplica a regra de tamanho máximo.
     */
    it("deve lançar erro ao alterar para uma descrição com mais de 45 caracteres", () => {
      // [ARRANGE] Cria uma área de atuação válida
      const area = new AreaAtuacao("Tecnologia");

      // [ACT & ASSERT] Tenta atribuir uma descrição com 46 caracteres
      expect(() => {
        area.descricao = "a".repeat(46);
      }).toThrowError("A descrição deve ter no máximo 45 caracteres");
    });
  });

  /**
   * Testes dos Factory Methods (Métodos estáticos de conveniência para criação).
   */
  describe("Factory Methods", () => {
    /**
     * Testa 'AreaAtuacao.criar':
     * fábrica específica para novas áreas de atuação, sem ID.
     */
    it("AreaAtuacao.criar deve criar uma nova área de atuação sem ID", () => {
      // [ACT] Executa o método fábrica estático de criação
      const area = AreaAtuacao.criar("Tecnologia");

      // [ASSERT] Verifica se o ID é undefined e a descrição foi atribuída
      expect(area.IdAreaAtuacao).toBeUndefined();
      expect(area.Descricao).toBe("Tecnologia");
    });

    /**
     * Testa 'AreaAtuacao.editar':
     * fábrica específica para áreas de atuação já persistidas.
     */
    it("AreaAtuacao.editar deve criar uma área de atuação com ID", () => {
      // [ACT] Executa o método fábrica estático de edição
      const area = AreaAtuacao.editar("Administração", 10);

      // [ASSERT] Verifica se ID e descrição foram configurados corretamente
      expect(area.IdAreaAtuacao).toBe(10);
      expect(area.Descricao).toBe("Administração");
    });
  });
});
