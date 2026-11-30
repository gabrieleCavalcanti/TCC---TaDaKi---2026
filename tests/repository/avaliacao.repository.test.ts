
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AvaliacaoRepository } from '../../src/repository/avaliacao.repository';
import { db } from '../../src/database/connection.database';
import { IAvaliacao, ICliente, IOrganizacao } from '../../src/models/avaliacao.model';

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
    },
}));

// Referência para a função execute mockada
const mockExecute = vi.mocked((db as any).execute);

/**
 * Suíte de testes unitários para a classe AvaliacaoRepository.
 *
 * Responsável por testar a camada de acesso a dados (Repository),
 * verificando se os comandos SQL gerados e os parâmetros
 * repassados estão corretos.
 */
describe('AvaliacaoRepository', () => {
    let repository: AvaliacaoRepository;

    /**
     * Antes de cada caso de teste:
     * 1. Limpa o histórico de chamadas e retornos mockados.
     * 2. Cria uma nova instância de AvaliacaoRepository.
     */
    beforeEach(() => {
        vi.clearAllMocks();
        repository = new AvaliacaoRepository();
    });

    /**
     * Testes do método findAll():
     * Executa a consulta para buscar todas as avaliações.
     */
    describe('findAll', () => {
        /**
         * Valida se o método executa a instrução SELECT
         * e retorna a lista de avaliações recebidas do banco.
         */
        it('deve retornar a lista de avaliações do banco de dados', async () => {
            // [ARRANGE] Define dados fictícios retornados pelo MySQL
            const mockAvaliacoes = [
                {
                    id_avaliacao: 1,
                    _comentario: 'Ótimo atendimento',
                    _titulo: 'Excelente',
                    _anonimo: false,
                    _csat: 5,
                    _id_cliente: 1,
                    _id_organizacao: 2,
                },
                {
                    id_avaliacao: 2,
                    _comentario: 'Bom serviço',
                    _titulo: 'Satisfeito',
                    _anonimo: true,
                    _csat: 4,
                    _id_cliente: 2,
                    _id_organizacao: 3,
                },
            ] as unknown as IAvaliacao[];

            // Configura o mock para simular o retorno do MySQL
            mockExecute.mockResolvedValueOnce([mockAvaliacoes, []] as any);

            // [ACT] Executa o método findAll
            const result = await repository.findAll();

            // [ASSERT] Verifica se a consulta SQL correta foi executada
            expect(mockExecute).toHaveBeenCalledWith(
                'SELECT * FROM avaliacao'
            );

            // [ASSERT] Verifica se retornou a lista esperada
            expect(result).toEqual(mockAvaliacoes);
        });
    });

    /**
     * Testes do método selectById():
     * Busca uma avaliação pelo seu identificador.
     */
    describe('selectById', () => {
        /**
         * Valida se o método executa o SELECT com WHERE
         * e repassa o ID como parâmetro.
         */
        it('deve retornar uma avaliação pelo ID', async () => {
            // [ARRANGE] Define o ID e os dados fictícios
            const id = 1;

            const mockAvaliacao = [
                {
                    id_avaliacao: 1,
                    _comentario: 'Ótimo atendimento',
                    _titulo: 'Excelente',
                    _anonimo: false,
                    _csat: 5,
                    _id_cliente: 1,
                    _id_organizacao: 2,
                },
            ] as unknown as IAvaliacao[];

            // Configura o retorno simulado do MySQL
            mockExecute.mockResolvedValueOnce([mockAvaliacao, []] as any);

            // [ACT] Executa o método selectById
            const result = await repository.selectById(id);

            // [ASSERT] Verifica a consulta SQL e os parâmetros
            expect(mockExecute).toHaveBeenCalledWith(
                'SELECT * FROM avaliacao WHERE id_avaliacao=?;',
                [id]
            );

            // [ASSERT] Verifica o retorno esperado
            expect(result).toEqual(mockAvaliacao);
        });
    });

    /**
     * Testes do método selectByIdCliente():
     * Busca avaliações relacionadas a um cliente.
     */
    describe('selectByIdCliente', () => {
        /**
         * Valida se o método executa o SELECT utilizando
         * o ID do cliente como parâmetro.
         */
        it('deve retornar os dados do cliente pelo ID', async () => {
            // [ARRANGE] Define o ID e os dados fictícios
            const id = 1;

            const mockCliente = [
                {
                    id_cliente: 1,
                },
            ] as unknown as ICliente[];

            // Configura o retorno simulado do MySQL
            mockExecute.mockResolvedValueOnce([mockCliente, []] as any);

            // [ACT] Executa o método selectByIdCliente
            const result = await repository.selectByIdCliente(id);

            // [ASSERT] Verifica a consulta SQL e os parâmetros
            expect(mockExecute).toHaveBeenCalledWith(
                'SELECT * FROM Clientes WHERE id_cliente=?;',
                [id]
            );

            // [ASSERT] Verifica o retorno esperado
            expect(result).toEqual(mockCliente);
        });
    });

    /**
     * Testes do método selectByIdOrganizacao():
     * Busca dados de uma organização pelo seu identificador.
     */
    describe('selectByIdOrganizacao', () => {
        /**
         * Valida se o método executa o SELECT utilizando
         * o ID da organização como parâmetro.
         */
        it('deve retornar os dados da organização pelo ID', async () => {
            // [ARRANGE] Define o ID e os dados fictícios
            const id = 2;

            const mockOrganizacao = [
                {
                    id_organizacao: 2,
                },
            ] as unknown as IOrganizacao[];

            // Configura o retorno simulado do MySQL
            mockExecute.mockResolvedValueOnce([mockOrganizacao, []] as any);

            // [ACT] Executa o método selectByIdOrganizacao
            const result = await repository.selectByIdOrganizacao(id);

            // [ASSERT] Verifica a consulta SQL e os parâmetros
            expect(mockExecute).toHaveBeenCalledWith(
                'SELECT * FROM organizacao WHERE id_organizacao=?;',
                [id]
            );

            // [ASSERT] Verifica o retorno esperado
            expect(result).toEqual(mockOrganizacao);
        });
    });

    /**
     * Testes do método create():
     * Insere uma nova avaliação no banco de dados.
     */
    describe('create', () => {
        /**
         * Valida se o método monta o INSERT parametrizado
         * e repassa os dados da avaliação corretamente.
         */
        it('deve inserir uma nova avaliação no banco de dados', async () => {
            // [ARRANGE] Define os dados da nova avaliação
            const dados = {
                _comentario: 'Ótimo atendimento',
                _titulo: 'Excelente',
                _anonimo: false,
                _csat: 5,
                _id_cliente: 1,
                _id_organizacao: 2,
            } as Omit<IAvaliacao, 'id_avaliacao'>;

            // Simula o retorno do MySQL após a inserção
            const mockHeader = {
                insertId: 1,
                affectedRows: 1,
            };

            mockExecute.mockResolvedValueOnce([mockHeader, []] as any);

            // [ACT] Executa o método create
            const result = await repository.create(dados);

            // [ASSERT] Verifica se o INSERT foi executado corretamente
            expect(mockExecute).toHaveBeenCalledWith(
                'INSERT INTO avaliacao (comentario, titulo, anonimo, csat, id_cliente, id_organizacao) VALUES(?, ?, ?, ?, ?, ?);',
                ['Ótimo atendimento', 'Excelente', false, 5, 1, 2]
            );

            // [ASSERT] Verifica o retorno da inserção
            expect(result).toEqual(mockHeader);
        });
    });

    /**
     * Testes do método update():
     * Atualiza as informações de uma avaliação existente.
     */
    describe('update', () => {
        /**
         * Valida se o método monta o UPDATE parametrizado,
         * utilizando os dados da avaliação e seu ID.
         */
        it('deve atualizar uma avaliação existente no banco de dados', async () => {
            // [ARRANGE] Define o ID e os dados para atualização
            const id = 1;

            const dados = {
                _comentario: 'Atendimento atualizado',
                _titulo: 'Muito bom',
                _anonimo: true,
                _csat: 4,
                _id_cliente: 1,
                _id_organizacao: 2,
            } as Omit<IAvaliacao, 'id_avaliacao'>;

            // Simula o retorno do MySQL após a atualização
            const mockHeader = {
                affectedRows: 1,
                changedRows: 1,
            };

            mockExecute.mockResolvedValueOnce([mockHeader, []] as any);

            // [ACT] Executa o método update
            const result = await repository.update(id, dados);

            // [ASSERT] Verifica se o UPDATE foi executado corretamente
            expect(mockExecute).toHaveBeenCalledWith(
                'UPDATE avaliacao SET comentario = ?, titulo = ?, anonimo = ?, csat = ?, id_cliente = ?, id_organizacao = ? WHERE id_avaliacao = ?;',
                ['Atendimento atualizado', 'Muito bom', true, 4, 1, 2, id]
            );

            // [ASSERT] Verifica o retorno da atualização
            expect(result).toEqual(mockHeader);
        });
    });

    /**
     * Testes do método delete():
     * Exclui uma avaliação pelo seu identificador.
     */
    describe('delete', () => {
        /**
         * Valida se o método executa o DELETE com WHERE
         * e repassa o ID da avaliação como parâmetro.
         */
        it('deve excluir uma avaliação do banco de dados', async () => {
            // [ARRANGE] Define o ID da avaliação
            const id = 1;

            // Simula o retorno do MySQL após a exclusão
            const mockHeader = {
                affectedRows: 1,
            };

            mockExecute.mockResolvedValueOnce([mockHeader, []] as any);

            // [ACT] Executa o método delete
            const result = await repository.delete(id);

            // [ASSERT] Verifica se o DELETE foi executado corretamente
            expect(mockExecute).toHaveBeenCalledWith(
                'DELETE FROM avaliacao WHERE id_avaliacao=?;',
                [id]
            );

            // [ASSERT] Verifica o retorno da exclusão
            expect(result).toEqual(mockHeader);
        });
    });
});
