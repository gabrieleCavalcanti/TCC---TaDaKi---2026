
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { EnvVar } from '../../src/config/EnvVar';
import { EnvKey } from '../../src/config/enum/EnvKey';

/**
 * Suíte de testes para a classe utilitária EnvVar.
 *
 * A classe EnvVar é responsável por ler, validar e converter
 * variáveis de ambiente do Node.js (process.env).
 */
describe('EnvVar', () => {

  // Guarda uma referência para o ambiente original
  const originalEnv = process.env;

  /**
   * Antes de cada teste:
   * Cria uma cópia do process.env para evitar que alterações
   * em um teste interfiram nos demais.
   */
  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  /**
   * Após cada teste:
   * Restaura o ambiente original.
   */
  afterEach(() => {
    process.env = originalEnv;
  });

  /**
   * Testes do método estático getString().
   * Responsável por recuperar uma variável como string.
   */
  describe('getString', () => {

    /**
     * Valida o caminho feliz:
     * Quando a variável existe, deve retornar seu valor.
     */
    it('deve retornar o valor da variável de ambiente quando estiver definida', () => {

      // [ARRANGE] Define uma variável no ambiente
      process.env[EnvKey.DB_HOST] = 'localhost';

      // [ACT] Executa a leitura da variável
      const resultado = EnvVar.getString(EnvKey.DB_HOST);

      // [ASSERT] Verifica se o valor retornado está correto
      expect(resultado).toBe('localhost');
    });

    /**
     * Valida o tratamento de exceção:
     * Quando a variável não existe, deve lançar um erro.
     */
    it('deve lançar um erro quando a variável de ambiente não estiver definida', () => {

      // [ARRANGE] Remove a variável do ambiente
      delete process.env[EnvKey.DB_HOST];

      // [ACT & ASSERT] Verifica se a execução lança o erro esperado
      expect(() => EnvVar.getString(EnvKey.DB_HOST)).toThrowError(
        `Variavel ${EnvKey.DB_HOST} não definida no env`
      );
    });
  });

  /**
   * Testes do método estático getNumber().
   * Responsável por converter uma variável para number.
   */
  describe('getNumber', () => {

    /**
     * Valida a conversão de uma string numérica para number.
     */
    it('deve retornar um número quando a variável for válida', () => {

      // [ARRANGE] Define um valor numérico em formato string
      process.env[EnvKey.SERVER_PORT] = '3000';

      // [ACT] Executa a conversão para número
      const resultado = EnvVar.getNumber(EnvKey.SERVER_PORT);

      // [ASSERT] Verifica se o valor foi convertido corretamente
      expect(resultado).toBe(3000);
    });

    /**
     * Valida a rejeição de valores não numéricos.
     */
    it('deve lançar erro quando a variável não for um número válido', () => {

      // [ARRANGE] Define um valor inválido
      process.env[EnvKey.SERVER_PORT] = 'invalido';

      // [ACT & ASSERT] Verifica se o erro esperado é lançado
      expect(() => EnvVar.getNumber(EnvKey.SERVER_PORT)).toThrowError(
        `Variavel ${EnvKey.SERVER_PORT} deve ser um numero válido`
      );
    });
  });

  /**
   * Testes do método estático getBoolean().
   * Responsável por converter valores textuais em booleanos.
   */
  describe('getBoolean', () => {

    /**
     * Valida os valores considerados verdadeiros.
     */
    it('deve retornar true para valores aceitos (true, 1, yes, on)', () => {

      // [ARRANGE] Lista de valores considerados verdadeiros
      const trueValues = ['true', 'TRUE', '1', 'yes', 'YES', 'on', 'ON'];

      // [ACT & ASSERT] Percorre os valores e verifica se retornam true
      for (const valor of trueValues) {
        process.env[EnvKey.DB_HOST] = valor;

        expect(EnvVar.getBoolean(EnvKey.DB_HOST)).toBe(true);
      }
    });

    /**
     * Valida os valores que devem retornar false.
     */
    it('deve retornar false para outros valores', () => {

      // [ARRANGE] Define valores considerados falsos
      const falseValues = ['false', 'FALSE', '0', 'no', 'off'];

      // [ACT & ASSERT] Verifica se todos retornam false
      for (const valor of falseValues) {
        process.env[EnvKey.DB_HOST] = valor;

        expect(EnvVar.getBoolean(EnvKey.DB_HOST)).toBe(false);
      }
    });
  });

  /**
   * Testes dos getters estáticos de conveniência.
   * Responsáveis por acessar diretamente as configurações.
   */
  describe('Getters estáticos', () => {

    /**
     * Valida se os getters retornam os valores corretos
     * e respeitam os tipos definidos na classe EnvVar.
     */
    it('deve retornar os valores corretos dos getters', () => {

      // [ARRANGE] Configura as variáveis de ambiente
      process.env[EnvKey.SERVER_PORT] = '3000';
      process.env[EnvKey.DB_HOST] = '127.0.0.1';
      process.env[EnvKey.DB_USER] = 'root';
      process.env[EnvKey.DB_PASSWORD] = 'secret';
      process.env[EnvKey.DB_PORT] = '3306';
      process.env[EnvKey.DB_DATABASE] = 'test_db';
      process.env[EnvKey.EMAIL_USER] = 'teste@email.com';
      process.env[EnvKey.EMAIL_PASSWORD] = 'senha_teste';

      // [ACT & ASSERT] Verifica os valores retornados pelos getters
      expect(EnvVar.SERVER_PORT).toBe(3000);
      expect(EnvVar.DB_HOST).toBe('127.0.0.1');
      expect(EnvVar.DB_USER).toBe('root');
      expect(EnvVar.DB_PASSWORD).toBe('secret');
      expect(EnvVar.DB_PORT).toBe(3306);
      expect(EnvVar.DB_DATABASE).toBe('test_db');
      expect(EnvVar.EMAIL_USER).toBe('teste@email.com');
      expect(EnvVar.EMAIL_PASSWORD).toBe('senha_teste');
    });
  });
});
