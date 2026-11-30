
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ContatoRepository } from '../../src/repository/contato.repository';
import { db } from '../../src/database/connection.database';
import { IContato } from '../../src/models/contato.model';

/**
 * Mock do módulo de conexão com o banco de dados.
 *
 * Substitui o objeto 'db' exportado por
 * '../../src/database/connection.database'
 * por uma versão mockada, permitindo simular a execução
 * de queries SQL sem acessar o banco de dados real.
 */
vi.mock('../../src/database/connection.database', () => ({
    db: {
        execute: vi.fn(),
        getConnection: vi.fn(),
    },
}));

// Referências para as funções mockadas
const mockExecute = vi.mocked((db as any).execute);
const mockGetConnection = vi.mocked((db as any).getConnection);

/**
 * Mock da conexão utilizada nas transações.
 *
 * Simula os métodos de controle de transação do MySQL,
 * evitando conexões reais com o banco de dados.
 */
const mockConnection = {
    beginTransaction: vi.fn(),
    execute: vi.fn(),
    commit: vi.fn(),
    rollback: vi.fn(),
    release: vi.fn(),
};

/**
 * Suíte de testes unitários para a classe ContatoRepository.
 *
 * Responsável por testar a camada de acesso a dados (Repository),
 * verificando se os comandos SQL gerados e os parâmetros
 * repassados estão corretos.
 */
describe('ContatoRepository', () => {
    let repository: ContatoRepository;

    /**
     * Antes de cada caso de teste:
     * 1. Limpa o histórico de chamadas e retornos mockados.
     * 2. Cria uma nova instância de ContatoRepository.
     */
    beforeEach(() => {
        vi.clearAllMocks();
        repository = new ContatoRepository();
    });

    /**
     * Testes do método findAll():
     * Executa a consulta para buscar todos os contatos cadastrados.
     */
    describe('findAll', () => {
        /**
         * Valida se o método executa o SELECT
         * e retorna a lista de contatos recebida do banco.
         */
        it('deve retornar a lista de contatos do banco de dados', async () => {
            // [ARRANGE] Define dados fictícios retornados pelo MySQL
            const mockContatos = [
                {
                    id_contato: 1,
                    telefone: '19999999999',
                    email: 'cliente@email.com',
                    id_pessoa: 1,
                    principal: true,
                },
                {
                    id_contato: 2,
                    telefone: null,
                    email: 'organizacao@email.com',
                    id_pessoa: 2,
                    principal: false,
                },
            ] as unknown as IContato[];

            // Configura o mock para simular o retorno do MySQL
            mockExecute.mockResolvedValueOnce([mockContatos, []] as any);

            // [ACT] Executa o método findAll
            const result = await repository.findAll();

            // [ASSERT] Verifica se a consulta SQL correta foi executada
            expect(mockExecute).toHaveBeenCalledWith(`
      SELECT *
      FROM contatos;
    `);

            // [ASSERT] Verifica se retornou a lista esperada
            expect(result).toEqual(mockContatos);
        });
    });

    /**
     * Testes do método findById():
     * Busca um contato pelo seu identificador.
     */
    describe('findById', () => {
        /**
         * Valida se o método executa o SELECT com WHERE
         * e repassa o ID como parâmetro.
         */
        it('deve retornar um contato pelo ID', async () => {
            // [ARRANGE] Define o ID e os dados fictícios
            const id = 1;

            const mockContato = [
                {
                    id_contato: 1,
                    telefone: '19999999999',
                    email: 'cliente@email.com',
                    id_pessoa: 1,
                    principal: true,
                },
            ] as unknown as IContato[];

            // Configura o retorno simulado do MySQL
            mockExecute.mockResolvedValueOnce([mockContato, []] as any);

            // [ACT] Executa o método findById
            const result = await repository.findById(id);

            // [ASSERT] Verifica a consulta SQL e os parâmetros
            expect(mockExecute).toHaveBeenCalledWith(`
      SELECT *
      FROM contatos
      WHERE id_contato = ?;
    `, [id]);

            // [ASSERT] Verifica o retorno esperado
            expect(result).toEqual(mockContato);
        });
    });

    /**
     * Testes do método create():
     * Insere um novo contato no banco de dados.
     */
    describe('create', () => {
        /**
         * Valida se o método monta o INSERT parametrizado
         * e repassa os dados do contato corretamente.
         */
        it('deve inserir um novo contato no banco de dados', async () => {
            // [ARRANGE] Define os dados do novo contato
            const dados = {
                telefone: '19999999999',
                email: 'cliente@email.com',
                id_pessoa: 1,
            } as Omit<IContato, 'id_contato'>;

            // Simula o retorno do MySQL após a inserção
            const mockHeader = {
                insertId: 1,
                affectedRows: 1,
            };

            mockExecute.mockResolvedValueOnce([mockHeader, []] as any);

            // [ACT] Executa o método create
            const result = await repository.create(dados);

            // [ASSERT] Verifica se o INSERT foi executado corretamente
            expect(mockExecute).toHaveBeenCalledWith(`
      INSERT INTO contatos
        (telefone, email, id_pessoa)
      VALUES (?, ?, ?);
    `, [
                '19999999999',
                'cliente@email.com',
                1,
            ]);

            // [ASSERT] Verifica o retorno da inserção
            expect(result).toEqual(mockHeader);
        });
    });

    /**
     * Testes do método update():
     * Atualiza as informações de um contato existente.
     */
    describe('update', () => {
        /**
         * Valida se o método monta o UPDATE parametrizado,
         * utilizando os dados do contato e seu ID.
         */
        it('deve atualizar um contato existente no banco de dados', async () => {
            // [ARRANGE] Define o ID e os dados para atualização
            const id = 1;

            const dados = {
                telefone: '19888888888',
                email: 'novoemail@email.com',
                id_pessoa: 1,
            } as Omit<IContato, 'id_contato'>;

            // Simula o retorno do MySQL após a atualização
            const mockHeader = {
                affectedRows: 1,
                changedRows: 1,
            };

            mockExecute.mockResolvedValueOnce([mockHeader, []] as any);

            // [ACT] Executa o método update
            const result = await repository.update(id, dados);

            // [ASSERT] Verifica se o UPDATE foi executado corretamente
            expect(mockExecute).toHaveBeenCalledWith(`
      UPDATE contatos
      SET
        telefone = ?,
        email = ?,
        id_pessoa = ?
      WHERE id_contato = ?;
    `, [
                '19888888888',
                'novoemail@email.com',
                1,
                id,
            ]);

            // [ASSERT] Verifica o retorno da atualização
            expect(result).toEqual(mockHeader);
        });
    });

    /**
     * Testes do método definirPrincipal():
     * Define um contato como principal utilizando transação.
     */
    describe('definirPrincipal', () => {
        /**
         * Valida se o método inicia uma transação,
         * consulta o contato, atualiza os contatos principais
         * e confirma a transação.
         */
        it('deve definir um contato como principal com sucesso', async () => {
            // [ARRANGE] Define o ID do contato e da pessoa
            const idContato = 1;
            const idPessoa = 1;

            const mockContatos = [
                {
                    id_contato: 1,
                    telefone: '19999999999',
                    email: 'cliente@email.com',
                },
            ];

            // Configura o retorno da conexão
            mockGetConnection.mockResolvedValueOnce(mockConnection as any);

            // Simula o retorno da consulta do contato
            mockConnection.execute
                .mockResolvedValueOnce([mockContatos, []] as any)
                .mockResolvedValueOnce([{ affectedRows: 1 }, []] as any)
                .mockResolvedValueOnce([{ affectedRows: 1 }, []] as any);

            // [ACT] Executa o método definirPrincipal
            const result = await repository.definirPrincipal(
                idContato,
                idPessoa
            );

            // [ASSERT] Verifica se a conexão foi obtida
            expect(mockGetConnection).toHaveBeenCalled();

            // [ASSERT] Verifica se a transação foi iniciada
            expect(mockConnection.beginTransaction).toHaveBeenCalled();

            // [ASSERT] Verifica a consulta do contato
            expect(mockConnection.execute).toHaveBeenNthCalledWith(
                1,
                expect.stringContaining('SELECT id_contato, telefone, email'),
                [idContato, idPessoa]
            );

            // [ASSERT] Verifica se os contatos principais anteriores foram desmarcados
            expect(mockConnection.execute).toHaveBeenNthCalledWith(
                2,
                expect.stringContaining('SET principal = 0'),
                [idPessoa]
            );

            // [ASSERT] Verifica se o contato selecionado foi definido como principal
            expect(mockConnection.execute).toHaveBeenNthCalledWith(
                3,
                expect.stringContaining('SET principal = 1'),
                [idContato, idPessoa]
            );

            // [ASSERT] Verifica se a transação foi confirmada
            expect(mockConnection.commit).toHaveBeenCalled();

            // [ASSERT] Verifica se a conexão foi liberada
            expect(mockConnection.release).toHaveBeenCalled();

            // [ASSERT] Verifica se o método retornou true
            expect(result).toBe(true);
        });

        /**
         * Valida se o método retorna false quando
         * o contato não é encontrado para a pessoa informada.
         */
        it('deve retornar false quando o contato não for encontrado', async () => {
            // [ARRANGE] Define o ID do contato e da pessoa
            const idContato = 10;
            const idPessoa = 1;

            // Configura o retorno da conexão
            mockGetConnection.mockResolvedValueOnce(mockConnection as any);

            // Simula uma consulta sem resultados
            mockConnection.execute.mockResolvedValueOnce([[], []] as any);

            // [ACT] Executa o método definirPrincipal
            const result = await repository.definirPrincipal(
                idContato,
                idPessoa
            );

            // [ASSERT] Verifica se a transação foi iniciada
            expect(mockConnection.beginTransaction).toHaveBeenCalled();

            // [ASSERT] Verifica se a transação foi revertida
            expect(mockConnection.rollback).toHaveBeenCalled();

            // [ASSERT] Verifica se o commit não foi executado
            expect(mockConnection.commit).not.toHaveBeenCalled();

            // [ASSERT] Verifica se a conexão foi liberada
            expect(mockConnection.release).toHaveBeenCalled();

            // [ASSERT] Verifica se retornou false
            expect(result).toBe(false);
        });

        /**
         * Valida se o método executa rollback quando
         * ocorre um erro durante a operação.
         */
        it('deve reverter a transação quando ocorrer um erro', async () => {
            // [ARRANGE] Define o ID do contato e da pessoa
            const idContato = 1;
            const idPessoa = 1;

            const erro = new Error('Erro ao executar consulta');

            // Configura o retorno da conexão
            mockGetConnection.mockResolvedValueOnce(mockConnection as any);

            // Simula um erro durante a consulta
            mockConnection.execute.mockRejectedValueOnce(erro);

            // [ACT] Executa o método definirPrincipal
            const result = repository.definirPrincipal(
                idContato,
                idPessoa
            );

            // [ASSERT] Verifica se o método lança o erro
            await expect(result).rejects.toThrow(
                'Erro ao executar consulta'
            );

            // [ASSERT] Verifica se a transação foi revertida
            expect(mockConnection.rollback).toHaveBeenCalled();

            // [ASSERT] Verifica se o commit não foi executado
            expect(mockConnection.commit).not.toHaveBeenCalled();

            // [ASSERT] Verifica se a conexão foi liberada
            expect(mockConnection.release).toHaveBeenCalled();
        });
    });

    /**
     * Testes do método findByPessoa():
     * Busca os contatos relacionados a uma pessoa.
     */
    describe('findByPessoa', () => {
        /**
         * Valida se o método executa o SELECT utilizando
         * o ID da pessoa como parâmetro.
         */
        it('deve retornar os contatos de uma pessoa', async () => {
            // [ARRANGE] Define o ID da pessoa e os dados fictícios
            const idPessoa = 1;

            const mockContatos = [
                {
                    id_contato: 1,
                    telefone: '19999999999',
                    email: 'cliente@email.com',
                    id_pessoa: 1,
                    principal: true,
                },
                {
                    id_contato: 2,
                    telefone: null,
                    email: 'outro@email.com',
                    id_pessoa: 1,
                    principal: false,
                },
            ] as unknown as IContato[];

            // Configura o retorno simulado do MySQL
            mockExecute.mockResolvedValueOnce([mockContatos, []] as any);

            // [ACT] Executa o método findByPessoa
            const result = await repository.findByPessoa(idPessoa);

            // [ASSERT] Verifica a consulta SQL e os parâmetros
            expect(mockExecute).toHaveBeenCalledWith(`
    SELECT
      id_contato,
      telefone,
      email,
      id_pessoa,
      principal
    FROM contatos
    WHERE id_pessoa = ?;
  `, [idPessoa]);

            // [ASSERT] Verifica o retorno esperado
            expect(result).toEqual(mockContatos);
        });
    });

    /**
     * Testes do método findByCampo():
     * Busca os contatos utilizando o campo telefone ou email.
     */
    describe('findByCampo', () => {
        /**
         * Valida se o método executa o SELECT utilizando
         * o campo telefone.
         */
        it('deve retornar os telefones dos contatos', async () => {
            // [ARRANGE] Define o campo e os dados fictícios
            const campo = 'telefone' as const;

            const mockTelefones = [
                { telefone: '19999999999' },
                { telefone: '19888888888' },
            ];

            // Configura o retorno simulado do MySQL
            mockExecute.mockResolvedValueOnce([mockTelefones, []] as any);

            // [ACT] Executa o método findByCampo
            const result = await repository.findByCampo(campo);

            // [ASSERT] Verifica se a consulta SQL correta foi executada
            expect(mockExecute).toHaveBeenCalledWith(`
      SELECT telefone
      FROM contatos;
    `);

            // [ASSERT] Verifica o retorno esperado
            expect(result).toEqual(mockTelefones);
        });

        /**
         * Valida se o método executa o SELECT utilizando
         * o campo email.
         */
        it('deve retornar os emails dos contatos', async () => {
            // [ARRANGE] Define o campo e os dados fictícios
            const campo = 'email' as const;

            const mockEmails = [
                { email: 'cliente@email.com' },
                { email: 'organizacao@email.com' },
            ];

            // Configura o retorno simulado do MySQL
            mockExecute.mockResolvedValueOnce([mockEmails, []] as any);

            // [ACT] Executa o método findByCampo
            const result = await repository.findByCampo(campo);

            // [ASSERT] Verifica se a consulta SQL correta foi executada
            expect(mockExecute).toHaveBeenCalledWith(`
      SELECT email
      FROM contatos;
    `);

            // [ASSERT] Verifica o retorno esperado
            expect(result).toEqual(mockEmails);
        });
    });

    /**
     * Testes do método delete():
     * Exclui um contato pelo seu identificador.
     */
    describe('delete', () => {
        /**
         * Valida se o método executa o DELETE com WHERE
         * e repassa o ID do contato como parâmetro.
         */
        it('deve excluir um contato do banco de dados', async () => {
            // [ARRANGE] Define o ID do contato
            const id = 1;

            // Simula o retorno do MySQL após a exclusão
            const mockHeader = {
                affectedRows: 1,
            };

            mockExecute.mockResolvedValueOnce([mockHeader, []] as any);

            // [ACT] Executa o método delete
            const result = await repository.delete(id);

            // [ASSERT] Verifica se o DELETE foi executado corretamente
            expect(mockExecute).toHaveBeenCalledWith(`
      DELETE FROM contatos
      WHERE id_contato = ?;
    `, [id]);

            // [ASSERT] Verifica o retorno da exclusão
            expect(result).toEqual(mockHeader);
        });
    });
});
