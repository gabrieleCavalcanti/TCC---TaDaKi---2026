
import { describe, it, expect } from 'vitest';
import { Categoria } from '../../src/models/categoria.model';

/**
 * Suíte de testes unitários para a classe de domínio Categoria (Model).
 *
 * Testa regras de negócio encapsuladas na entidade, como validação do tamanho
 * da descrição, alteração de propriedades e métodos de fábrica (Factory Methods).
 */
describe('Categoria Model', () => {

  /**
   * Testes de criação via construtor tradicional e leitura de propriedades (Getters).
   */
  describe('Instanciação e Getters', () => {

    /**
     * Valida a construção com descrição e identificador.
     */
    it('deve criar uma instância válida de Categoria com todos os parâmetros', () => {
      // [ACT] Instancia a entidade Categoria passando descrição e ID
      const categoria = new Categoria('Eletrônicos', 1);

      // [ASSERT] Valida se os getters retornam as propriedades correspondentes
      expect(categoria.id_categoria).toBe(1);
      expect(categoria.descricao).toBe('Eletrônicos');
    });

    /**
     * Valida a criação sem identificador.
     */
    it('deve criar uma categoria sem ID quando não informado', () => {
      // [ACT] Instancia a entidade sem informar o ID
      const categoria = new Categoria('Informática');

      // [ASSERT] Valida se o ID é undefined e a descrição foi atribuída
      expect(categoria.id_categoria).toBeUndefined();
      expect(categoria.descricao).toBe('Informática');
    });
  });

  /**
   * Testes de validação aplicados pelo setter da propriedade 'descricao'.
   */
  describe('Validação de Descrição (Setter)', () => {

    /**
     * Valida se a descrição com espaços extras é aceita.
     * O setter utiliza trim() para validar, mas mantém os espaços armazenados.
     */
    it('deve aceitar descrição com espaços no início e no fim', () => {
      // [ACT] Instancia a categoria com espaços excedentes
      const categoria = new Categoria('  Roupas  ');

      // [ASSERT] Valida se o valor original foi mantido
      expect(categoria.descricao).toBe('  Roupas  ');
    });

    /**
     * Valida se o setter permite atualizar a descrição para um valor válido.
     */
    it('deve permitir alterar a descrição para um valor válido', () => {
      // [ARRANGE] Cria uma categoria inicial
      const categoria = new Categoria('Móveis');

      // [ACT] Altera a propriedade descricao via setter
      categoria.descricao = 'Móveis de Escritório';

      // [ASSERT] Valida se a nova descrição foi atribuída
      expect(categoria.descricao).toBe('Móveis de Escritório');
    });

    /**
     * Regra de negócio: a descrição não pode ter menos de 3 caracteres.
     */
    it('deve lançar erro se a descrição tiver menos de 3 caracteres', () => {
      // [ARRANGE] Cria uma categoria inicial
      const categoria = new Categoria('Roupas');

      // [ACT & ASSERT] Tenta atribuir uma descrição com 2 caracteres
      expect(() => {
        categoria.descricao = 'Ab';
      }).toThrowError(
        'O nome da categoria deve ter pelo menos 3 caracteres'
      );
    });

    /**
     * Regra de negócio: a descrição não pode ser vazia ou composta apenas por espaços.
     */
    it('deve lançar erro se a descrição for vazia ou composta só por espaços', () => {
      // [ARRANGE] Cria uma categoria inicial
      const categoria = new Categoria('Roupas');

      // [ACT & ASSERT] Valida descrição vazia
      expect(() => {
        categoria.descricao = '';
      }).toThrowError(
        'O nome da categoria deve ter pelo menos 3 caracteres'
      );

      // Valida descrição contendo apenas espaços
      expect(() => {
        categoria.descricao = '   ';
      }).toThrowError(
        'O nome da categoria deve ter pelo menos 3 caracteres'
      );
    });

    /**
     * Valida o valor limítrofe inferior:
     * exatamente 3 caracteres são aceitos.
     */
    it('deve aceitar descrição com exatamente 3 caracteres', () => {
      // [ARRANGE] Cria uma categoria inicial
      const categoria = new Categoria('Roupas');

      // [ACT] Altera para uma descrição com exatamente 3 caracteres
      categoria.descricao = 'ABC';

      // [ASSERT] Valida se a descrição foi atribuída corretamente
      expect(categoria.descricao).toBe('ABC');
    });

    /**
     * Valida se a descrição inválida não substitui o valor anterior.
     */
    it('deve manter a descrição anterior quando receber um valor inválido', () => {
      // [ARRANGE] Cria uma categoria com descrição válida
      const categoria = new Categoria('Roupas');

      // [ACT] Tenta atribuir uma descrição inválida
      expect(() => {
        categoria.descricao = 'AB';
      }).toThrowError(
        'O nome da categoria deve ter pelo menos 3 caracteres'
      );

      // [ASSERT] Verifica se o valor anterior foi preservado
      expect(categoria.descricao).toBe('Roupas');
    });
  });

  /**
   * Testes dos Factory Methods (Métodos estáticos de conveniência para criação).
   */
  describe('Factory Methods', () => {

    /**
     * Testa 'Categoria.criar':
     * fábrica específica para novas categorias, sem ID.
     */
    it('Categoria.criar deve criar uma nova categoria sem ID', () => {
      // [ACT] Executa o método fábrica estático de criação
      const categoria = Categoria.criar('Informática');

      // [ASSERT] Verifica se o ID é undefined e a descrição foi atribuída
      expect(categoria.id_categoria).toBeUndefined();
      expect(categoria.descricao).toBe('Informática');
    });

    /**
     * Testa 'Categoria.editar':
     * fábrica específica para categorias já cadastradas.
     */
    it('Categoria.editar deve criar uma categoria com ID e descrição', () => {
      // [ACT] Executa o método fábrica estático de edição
      const categoria = Categoria.editar(10, 'Games');

      // [ASSERT] Verifica se ID e descrição foram configurados corretamente
      expect(categoria.id_categoria).toBe(10);
      expect(categoria.descricao).toBe('Games');
    });

    /**
     * Regra de negócio: o ID deve ser válido e maior que zero.
     */
    it('Categoria.editar deve lançar erro quando o ID for inválido', () => {
      // [ACT & ASSERT] Valida ID igual a zero
      expect(() => {
        Categoria.editar(0, 'Games');
      }).toThrowError('id invalido para edição');

      // Valida ID negativo
      expect(() => {
        Categoria.editar(-1, 'Games');
      }).toThrowError('id invalido para edição');
    });
  });
});
