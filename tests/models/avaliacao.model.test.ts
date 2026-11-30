
import { describe, it, expect } from 'vitest';
import { Avaliacao } from '../../src/models/avaliacao.model';

/**
 * Suíte de testes unitários para a classe de domínio Avaliacao (Model).
 *
 * Testa regras de negócio encapsuladas na entidade, como validação do tamanho
 * do comentário e título, valores das propriedades e métodos de fábrica.
 */
describe('Avaliacao Model', () => {

  /**
   * Testes de criação via construtor tradicional e leitura de propriedades (Getters).
   */
  describe('Instanciação e Getters', () => {

    /**
     * Valida a construção completa com todos os parâmetros preenchidos.
     */
    it('deve criar uma instância válida de Avaliacao com todos os parâmetros', () => {
      // [ARRANGE] Define uma data para a avaliação
      const data = new Date('2026-11-21');

      // [ACT] Instancia a entidade Avaliacao com todos os parâmetros
      const avaliacao = new Avaliacao(
        'Excelente atendimento',
        'Ótimo serviço',
        5,
        1,
        2,
        false,
        10,
        data
      );

      // [ASSERT] Valida se os getters retornam as propriedades correspondentes
      expect(avaliacao.IdAvaliacao).toBe(10);
      expect(avaliacao.Data).toBe(data);
      expect(avaliacao.Comentario).toBe('Excelente atendimento');
      expect(avaliacao.Titulo).toBe('Ótimo serviço');
      expect(avaliacao.Anonimo).toBe(false);
      expect(avaliacao.Csat).toBe(5);
      expect(avaliacao.IdCliente).toBe(1);
      expect(avaliacao.IdOrganizacao).toBe(2);
    });

    /**
     * Valida a criação de uma nova avaliação sem ID e sem data.
     */
    it('deve criar uma avaliação sem ID e data quando não informados', () => {
      // [ACT] Instancia a entidade sem informar ID e data
      const avaliacao = new Avaliacao(
        'Atendimento muito bom',
        'Bom serviço',
        4,
        1,
        2,
        true
      );

      // [ASSERT] Valida os valores opcionais e demais propriedades
      expect(avaliacao.IdAvaliacao).toBeUndefined();
      expect(avaliacao.Data).toBeUndefined();
      expect(avaliacao.Anonimo).toBe(true);
      expect(avaliacao.Csat).toBe(4);
      expect(avaliacao.IdCliente).toBe(1);
      expect(avaliacao.IdOrganizacao).toBe(2);
    });
  });

  /**
   * Testes de validação aplicados ao comentário.
   */
  describe('Validação de Comentário (Setter)', () => {

    /**
     * Valida se a descrição com espaços extras é aceita.
     * O método utiliza trim() para validar, mas mantém os espaços armazenados.
     */
    it('deve aceitar comentário com espaços no início e no fim', () => {
      // [ACT] Instancia uma avaliação com espaços excedentes
      const avaliacao = new Avaliacao(
        '  Excelente atendimento  ',
        'Ótimo serviço',
        5,
        1,
        2,
        false
      );

      // [ASSERT] Valida se o valor original foi mantido
      expect(avaliacao.Comentario).toBe('  Excelente atendimento  ');
    });

    /**
     * Valida se o setter permite atualizar o comentário para um valor válido.
     */
    it('deve permitir alterar o comentário para um valor válido', () => {
      // [ARRANGE] Cria uma avaliação inicial
      const avaliacao = new Avaliacao(
        'Excelente atendimento',
        'Ótimo serviço',
        5,
        1,
        2,
        false
      );

      // [ACT] Altera o comentário via setter
      avaliacao.comentario = 'Atendimento muito bom';

      // [ASSERT] Valida se o novo comentário foi atribuído
      expect(avaliacao.Comentario).toBe('Atendimento muito bom');
    });

    /**
     * Regra de negócio: o comentário deve possuir pelo menos 10 caracteres.
     */
    it('deve lançar erro se o comentário tiver menos de 10 caracteres', () => {
      // [ACT & ASSERT] Tenta instanciar com comentário menor que 10 caracteres
      expect(() => new Avaliacao(
        'Muito bom',
        'Ótimo serviço',
        5,
        1,
        2,
        false
      )).toThrowError(
        'O comentário deve ter pelo menos 10 caracteres'
      );
    });

    /**
     * Regra de negócio: o comentário não pode ser vazio ou composto apenas por espaços.
     */
    it('deve lançar erro se o comentário for vazio ou composto só por espaços', () => {
      // [ACT & ASSERT] Valida comentário vazio
      expect(() => new Avaliacao(
        '',
        'Ótimo serviço',
        5,
        1,
        2,
        false
      )).toThrowError(
        'O comentário deve ter pelo menos 10 caracteres'
      );

      // Valida comentário contendo apenas espaços
      expect(() => new Avaliacao(
        '          ',
        'Ótimo serviço',
        5,
        1,
        2,
        false
      )).toThrowError(
        'O comentário deve ter pelo menos 10 caracteres'
      );
    });

    /**
     * Regra de negócio: o comentário não pode ultrapassar 45 caracteres,
     * conforme a implementação atual do Model.
     */
    it('deve lançar erro se o comentário tiver mais de 45 caracteres', () => {
      // [ARRANGE] Gera uma string de 46 caracteres
      const comentarioLongo = 'a'.repeat(46);

      // [ACT & ASSERT] Valida se ultrapassar 45 caracteres dispara o erro
      expect(() => new Avaliacao(
        comentarioLongo,
        'Ótimo serviço',
        5,
        1,
        2,
        false
      )).toThrowError(
        'O comentário deve ter no máximo 100 caracteres'
      );
    });

    /**
     * Valida o valor limítrofe inferior: 10 caracteres exatos são aceitos.
     */
    it('deve aceitar comentário com exatamente 10 caracteres', () => {
      // [ARRANGE] Define um comentário com exatamente 10 caracteres
      const comentario10 = 'Muito bom!';

      // [ACT] Instancia com o comentário limite
      const avaliacao = new Avaliacao(
        comentario10,
        'Ótimo serviço',
        5,
        1,
        2,
        false
      );

      // [ASSERT] Valida se o comentário foi atribuído corretamente
      expect(avaliacao.Comentario).toBe(comentario10);
    });

    /**
     * Valida o valor limítrofe superior: 45 caracteres exatos são aceitos.
     */
    it('deve aceitar comentário com exatamente 45 caracteres', () => {
      // [ARRANGE] Gera uma string com exatamente 45 caracteres
      const comentario45 = 'a'.repeat(45);

      // [ACT] Instancia com o comentário limite
      const avaliacao = new Avaliacao(
        comentario45,
        'Ótimo serviço',
        5,
        1,
        2,
        false
      );

      // [ASSERT] Valida se o comentário foi atribuído corretamente
      expect(avaliacao.Comentario).toBe(comentario45);
    });

    /**
     * Valida se o setter também aplica a regra de tamanho mínimo.
     */
    it('deve lançar erro ao alterar para um comentário com menos de 10 caracteres', () => {
      // [ARRANGE] Cria uma avaliação válida
      const avaliacao = new Avaliacao(
        'Excelente atendimento',
        'Ótimo serviço',
        5,
        1,
        2,
        false
      );

      // [ACT & ASSERT] Tenta atribuir um comentário inválido
      expect(() => {
        avaliacao.comentario = 'Muito bom';
      }).toThrowError(
        'O comentário deve ter pelo menos 10 caracteres'
      );
    });

    /**
     * Valida se o setter também aplica a regra de tamanho máximo.
     */
    it('deve lançar erro ao alterar para um comentário com mais de 45 caracteres', () => {
      // [ARRANGE] Cria uma avaliação válida
      const avaliacao = new Avaliacao(
        'Excelente atendimento',
        'Ótimo serviço',
        5,
        1,
        2,
        false
      );

      // [ACT & ASSERT] Tenta atribuir um comentário com 46 caracteres
      expect(() => {
        avaliacao.comentario = 'a'.repeat(46);
      }).toThrowError(
        'O comentário deve ter no máximo 100 caracteres'
      );
    });
  });

  /**
   * Testes de validação aplicados ao título.
   */
  describe('Validação de Título (Setter)', () => {

    /**
     * Valida se o setter permite atualizar o título para um valor válido.
     */
    it('deve permitir alterar o título para um valor válido', () => {
      // [ARRANGE] Cria uma avaliação inicial
      const avaliacao = new Avaliacao(
        'Excelente atendimento',
        'Ótimo serviço',
        5,
        1,
        2,
        false
      );

      // [ACT] Altera o título via setter
      avaliacao.titulo = 'Bom serviço';

      // [ASSERT] Valida se o novo título foi atribuído
      expect(avaliacao.Titulo).toBe('Bom serviço');
    });

    /**
     * Regra de negócio: o título deve possuir pelo menos 5 caracteres.
     */
    it('deve lançar erro se o título tiver menos de 5 caracteres', () => {
      // [ACT & ASSERT] Tenta instanciar com título menor que 5 caracteres
      expect(() => new Avaliacao(
        'Excelente atendimento',
        'Bom',
        5,
        1,
        2,
        false
      )).toThrowError(
        'O título deve ter pelo menos 5 caracteres'
      );
    });

    /**
     * Regra de negócio: o título não pode ser vazio ou composto apenas por espaços.
     */
    it('deve lançar erro se o título for vazio ou composto só por espaços', () => {
      // [ACT & ASSERT] Valida título vazio
      expect(() => new Avaliacao(
        'Excelente atendimento',
        '',
        5,
        1,
        2,
        false
      )).toThrowError(
        'O título deve ter pelo menos 5 caracteres'
      );

      // Valida título contendo apenas espaços
      expect(() => new Avaliacao(
        'Excelente atendimento',
        '     ',
        5,
        1,
        2,
        false
      )).toThrowError(
        'O título deve ter pelo menos 5 caracteres'
      );
    });

    /**
     * Regra de negócio: o título não pode ultrapassar 25 caracteres.
     */
    it('deve lançar erro se o título tiver mais de 25 caracteres', () => {
      // [ARRANGE] Gera uma string de 26 caracteres
      const tituloLongo = 'a'.repeat(26);

      // [ACT & ASSERT] Valida se ultrapassar 25 caracteres dispara o erro
      expect(() => new Avaliacao(
        'Excelente atendimento',
        tituloLongo,
        5,
        1,
        2,
        false
      )).toThrowError(
        'O título deve ter no máximo 25 caracteres'
      );
    });

    /**
     * Valida o valor limítrofe inferior: 5 caracteres exatos são aceitos.
     */
    it('deve aceitar título com exatamente 5 caracteres', () => {
      // [ARRANGE] Define um título com exatamente 5 caracteres
      const titulo5 = 'Ótimo';

      // [ACT] Instancia com o título limite
      const avaliacao = new Avaliacao(
        'Excelente atendimento',
        titulo5,
        5,
        1,
        2,
        false
      );

      // [ASSERT] Valida se o título foi atribuído corretamente
      expect(avaliacao.Titulo).toBe(titulo5);
    });

    /**
     * Valida o valor limítrofe superior: 25 caracteres exatos são aceitos.
     */
    it('deve aceitar título com exatamente 25 caracteres', () => {
      // [ARRANGE] Gera uma string com exatamente 25 caracteres
      const titulo25 = 'a'.repeat(25);

      // [ACT] Instancia com o título limite
      const avaliacao = new Avaliacao(
        'Excelente atendimento',
        titulo25,
        5,
        1,
        2,
        false
      );

      // [ASSERT] Valida se o título foi atribuído corretamente
      expect(avaliacao.Titulo).toBe(titulo25);
    });

    /**
     * Valida se o setter também aplica a regra de tamanho mínimo.
     */
    it('deve lançar erro ao alterar para um título com menos de 5 caracteres', () => {
      // [ARRANGE] Cria uma avaliação válida
      const avaliacao = new Avaliacao(
        'Excelente atendimento',
        'Ótimo serviço',
        5,
        1,
        2,
        false
      );

      // [ACT & ASSERT] Tenta atribuir um título inválido
      expect(() => {
        avaliacao.titulo = 'Bom';
      }).toThrowError(
        'O título deve ter pelo menos 5 caracteres'
      );
    });

    /**
     * Valida se o setter também aplica a regra de tamanho máximo.
     */
    it('deve lançar erro ao alterar para um título com mais de 25 caracteres', () => {
      // [ARRANGE] Cria uma avaliação válida
      const avaliacao = new Avaliacao(
        'Excelente atendimento',
        'Ótimo serviço',
        5,
        1,
        2,
        false
      );

      // [ACT & ASSERT] Tenta atribuir um título com 26 caracteres
      expect(() => {
        avaliacao.titulo = 'a'.repeat(26);
      }).toThrowError(
        'O título deve ter no máximo 25 caracteres'
      );
    });
  });

  /**
   * Testes dos Factory Methods (Métodos estáticos de conveniência para criação).
   */
  describe('Factory Methods', () => {

    /**
     * Testa 'Avaliacao.criar':
     * fábrica específica para novas avaliações, sem ID e data.
     */
    it('Avaliacao.criar deve criar uma nova avaliação sem ID e data', () => {
      // [ACT] Executa o método fábrica estático de criação
      const avaliacao = Avaliacao.criar(
        'Excelente atendimento',
        'Ótimo serviço',
        5,
        1,
        2,
        false
      );

      // [ASSERT] Verifica se as propriedades foram configuradas corretamente
      expect(avaliacao.IdAvaliacao).toBeUndefined();
      expect(avaliacao.Data).toBeUndefined();
      expect(avaliacao.Comentario).toBe('Excelente atendimento');
      expect(avaliacao.Titulo).toBe('Ótimo serviço');
      expect(avaliacao.Csat).toBe(5);
      expect(avaliacao.IdCliente).toBe(1);
      expect(avaliacao.IdOrganizacao).toBe(2);
      expect(avaliacao.Anonimo).toBe(false);
    });

    /**
     * Testa 'Avaliacao.editar':
     * fábrica utilizada para criar uma avaliação com os dados informados.
     *
     * Observação: o método atual não recebe ID nem data.
     */
    it('Avaliacao.editar deve criar uma avaliação com os dados informados', () => {
      // [ACT] Executa o método fábrica estático de edição
      const avaliacao = Avaliacao.editar(
        'Atendimento muito bom',
        'Bom serviço',
        4,
        1,
        2,
        true
      );

      // [ASSERT] Verifica se as propriedades foram configuradas corretamente
      expect(avaliacao.IdAvaliacao).toBeUndefined();
      expect(avaliacao.Comentario).toBe('Atendimento muito bom');
      expect(avaliacao.Titulo).toBe('Bom serviço');
      expect(avaliacao.Csat).toBe(4);
      expect(avaliacao.IdCliente).toBe(1);
      expect(avaliacao.IdOrganizacao).toBe(2);
      expect(avaliacao.Anonimo).toBe(true);
    });
  });
});
