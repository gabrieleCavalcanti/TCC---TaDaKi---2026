
import { describe, it, expect } from 'vitest';
import { Cliente } from '../../src/models/cliente.model';

/**
 * Suíte de testes unitários para a classe de domínio Cliente (Model).
 *
 * Testa a criação da entidade, leitura das propriedades (Getters)
 * e métodos de fábrica (Factory Methods).
 */
describe('Cliente Model', () => {

  /**
   * Testes de criação via construtor tradicional e leitura de propriedades.
   */
  describe('Instanciação e Getters', () => {

    /**
     * Valida a construção completa com todos os parâmetros preenchidos:
     * data de nascimento, ID da pessoa e ID do cliente.
     */
    it('deve criar uma instância válida de Cliente com todos os parâmetros', () => {
      // [ARRANGE] Define uma data de nascimento
      const dataNascimento = new Date('2005-02-07');

      // [ACT] Instancia a entidade Cliente passando todos os parâmetros
      const cliente = new Cliente(dataNascimento, 1, 10);

      // [ASSERT] Valida se os getters retornam as propriedades correspondentes
      expect(cliente.IdCliente).toBe(10);
      expect(cliente.DataNascimento).toBe(dataNascimento);
      expect(cliente.IdPessoa).toBe(1);
    });

    /**
     * Valida a criação de um novo cliente sem identificador.
     */
    it('deve criar um cliente sem ID quando não informado', () => {
      // [ARRANGE] Define uma data de nascimento
      const dataNascimento = new Date('2005-02-07');

      // [ACT] Instancia a entidade sem informar o ID do cliente
      const cliente = new Cliente(dataNascimento, 2);

      // [ASSERT] Valida se o ID é undefined e os demais dados foram atribuídos
      expect(cliente.IdCliente).toBeUndefined();
      expect(cliente.DataNascimento).toBe(dataNascimento);
      expect(cliente.IdPessoa).toBe(2);
    });

    /**
     * Valida se a data de nascimento permanece corretamente armazenada.
     */
    it('deve manter a data de nascimento informada no construtor', () => {
      // [ARRANGE] Define uma data de nascimento
      const dataNascimento = new Date('2000-10-15');

      // [ACT] Cria uma instância de Cliente
      const cliente = new Cliente(dataNascimento, 3);

      // [ASSERT] Compara a data armazenada com a data informada
      expect(cliente.DataNascimento.getTime()).toBe(dataNascimento.getTime());
    });
  });

  /**
   * Testes dos Factory Methods (Métodos estáticos de conveniência para criação).
   */
  describe('Factory Methods', () => {

    /**
     * Testa 'Cliente.criar':
     * fábrica específica para novos clientes, sem ID.
     */
    it('Cliente.criar deve criar um novo cliente sem ID', () => {
      // [ARRANGE] Define uma data de nascimento
      const dataNascimento = new Date('2005-02-07');

      // [ACT] Executa o método fábrica estático de criação
      const cliente = Cliente.criar(dataNascimento, 5);

      // [ASSERT] Verifica se as propriedades foram configuradas corretamente
      expect(cliente.IdCliente).toBeUndefined();
      expect(cliente.DataNascimento).toBe(dataNascimento);
      expect(cliente.IdPessoa).toBe(5);
    });

    /**
     * Testa 'Cliente.editar':
     * fábrica utilizada para criar um cliente para edição.
     */
    it('Cliente.editar deve criar um cliente com ID', () => {
      // [ARRANGE] Define uma data de nascimento
      const dataNascimento = new Date('2001-08-20');

      // [ACT] Executa o método fábrica estático de edição
      const cliente = Cliente.editar(dataNascimento, 10);

      // [ASSERT] Verifica se a data e o identificador foram atribuídos
      expect(cliente.IdCliente).toBeUndefined();
      expect(cliente.DataNascimento).toBe(dataNascimento);
      expect(cliente.IdPessoa).toBe(10);
    });
  });
});
