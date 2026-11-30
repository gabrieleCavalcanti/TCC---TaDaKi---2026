
import { describe, it, expect, vi } from 'vitest';

/**
 * Mock da biblioteca 'mysql2/promise'.
 *
 * Evita conexões reais com o banco de dados MySQL.
 * Substitui a função createPool por um mock do Vitest.
 */
vi.mock('mysql2/promise', () => {
  return {
    default: {
      createPool: vi.fn().mockReturnValue({
        execute: vi.fn(),
        getConnection: vi.fn().mockResolvedValue({
          release: vi.fn(),
        }),
      }),
    },
  };
});

describe('Database Connection', () => {

  /**
   * Teste unitário para verificar se o módulo
   * connection.database exporta a pool corretamente.
   */
  it('deve exportar a instância da pool de conexões', async () => {

    // [ACT] Importa dinamicamente o módulo connection.database.
    const { db } = await import('../../src/database/connection.database');

    // [ASSERT] Verifica se a pool foi exportada.
    expect(db).toBeDefined();

    // [ASSERT] Verifica se o método getConnection está disponível.
    expect(db.getConnection).toBeDefined();

  });
});
