
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AreaAtuacaoRepository } from '../../src/repository/areaAtuacao.repository';
import { db } from '../../src/database/connection.database';
import { IAreaAtuacao } from '../../src/models/areaAtuacao.model';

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
 * Suíte de testes unitários para a classe AreaAtuacaoRepository.
 *
 * Responsável por testar a camada de acesso a dados (Repository),
 * verificando se os comandos SQL gerados e os parâmetros
 * repassados estão corretos.
 */
describe('AreaAtuacaoRepository', () => {
    let repository: AreaAtuacaoRepository;

    /**
     * Antes de cada caso de teste:
     * 1. Limpa o histórico de chamadas e retornos mockados.
     * 2. Cria uma nova instância de AreaAtuacaoRepository.
     */
    beforeEach(() => {
        vi.clearAllMocks();
        repository = new AreaAtuacaoRepository();
    });

    /**
     * Testes do método findAll():
     * Executa a consulta para buscar todas as áreas de atuação.
     */
    describe('findAll', () => {
        /**
         * Valida se o método executa a instrução SELECT
         * e retorna a lista de áreas de atuação recebidas do banco.
         */
        it('deve retornar a lista de áreas de atuação do banco de dados', async () => {
            // [ARRANGE] Define dados fictícios retornados pelo MySQL
            const mockAreas = [
                { id_area_atuacao: 1, _descricao: 'Tecnologia' },
                { id_area_atuacao: 2, _descricao: 'Alimentação' },
            ] as unknown as IAreaAtuacao[];

            // Configura o mock para simular o retorno do MySQL
            mockExecute.mockResolvedValueOnce([mockAreas, []] as any);

            // [ACT] Executa o método findAll
            const result = await repository.findAll();

            // [ASSERT] Verifica se a consulta SQL correta foi executada
            expect(mockExecute).toHaveBeenCalledWith(
                'SELECT * FROM AreaAtuacao'
            );

            // [ASSERT] Verifica se retornou a lista esperada
            expect(result).toEqual(mockAreas);
        });
    });

    /**
     * Testes do método selectById():
     * Busca uma área de atuação pelo seu identificador.
     */
    describe('selectById', () => {
        /**
         * Valida se o método executa o SELECT com WHERE
         * e repassa o ID como parâmetro.
         */
        it('deve retornar uma área de atuação pelo ID', async () => {
            // [ARRANGE] Define o ID e os dados fictícios
            const id = 1;

            const mockArea = [
                { id_area_atuacao: 1, _descricao: 'Tecnologia' },
            ] as unknown as IAreaAtuacao[];

            // Configura o retorno simulado do MySQL
            mockExecute.mockResolvedValueOnce([mockArea, []] as any);

            // [ACT] Executa o método selectById
            const result = await repository.selectById(id);

            // [ASSERT] Verifica a consulta SQL e os parâmetros
            expect(mockExecute).toHaveBeenCalledWith(
                'SELECT * FROM AreaAtuacao WHERE id_area_atuacao=?;',
                [id]
            );

            // [ASSERT] Verifica o retorno esperado
            expect(result).toEqual(mockArea);
        });
    });

    /**
     * Testes do método selectByDescricao():
     * Busca uma área de atuação pela sua descrição.
     */
    describe('selectByDescricao', () => {
        /**
         * Valida se o método executa o SELECT utilizando
         * a descrição como parâmetro.
         */
        it('deve retornar uma área de atuação pela descrição', async () => {
            // [ARRANGE] Define a descrição e os dados fictícios
            const descricao = 'Tecnologia';

            const mockArea = [
                { id_area_atuacao: 1, _descricao: 'Tecnologia' },
            ] as unknown as IAreaAtuacao[];

            // Configura o retorno simulado do MySQL
            mockExecute.mockResolvedValueOnce([mockArea, []] as any);

            // [ACT] Executa o método selectByDescricao
            const result = await repository.selectByDescricao(descricao);

            // [ASSERT] Verifica a consulta SQL e os parâmetros
            expect(mockExecute).toHaveBeenCalledWith(
                'SELECT * FROM AreaAtuacao WHERE descricao=?;',
                [descricao]
            );

            // [ASSERT] Verifica o retorno esperado
            expect(result).toEqual(mockArea);
        });
    });

    /**
     * Testes do método create():
     * Insere uma nova área de atuação no banco de dados.
     */
    describe('create', () => {
        /**
         * Valida se o método monta o INSERT parametrizado
         * e repassa a descrição corretamente.
         */
        it('deve inserir uma nova área de atuação no banco de dados', async () => {
            // [ARRANGE] Define os dados da nova área
            const dados = {
                _descricao: 'Tecnologia',
            } as Omit<IAreaAtuacao, 'id_area_atuacao'>;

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
                'INSERT INTO AreaAtuacao (descricao) VALUES(?);',
                ['Tecnologia']
            );

            // [ASSERT] Verifica o retorno da inserção
            expect(result).toEqual(mockHeader);
        });
    });

    /**
     * Testes do método update():
     * Atualiza a descrição de uma área de atuação existente.
     */
    describe('update', () => {
        /**
         * Valida se o método monta o UPDATE parametrizado,
         * utilizando a descrição e o ID da área de atuação.
         */
        it('deve atualizar uma área de atuação existente no banco de dados', async () => {
            // [ARRANGE] Define o ID e os dados para atualização
            const id = 1;

            const dados = {
                _descricao: 'Desenvolvimento de Software',
            } as Omit<IAreaAtuacao, 'id_area_atuacao'>;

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
                'UPDATE AreaAtuacao SET descricao=? WHERE id_area_atuacao=?;',
                ['Desenvolvimento de Software', id]
            );

            // [ASSERT] Verifica o retorno da atualização
            expect(result).toEqual(mockHeader);
        });
    });
});
