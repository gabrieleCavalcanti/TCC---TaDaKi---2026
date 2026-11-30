
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CategoriaRepository } from '../../src/repository/categoria.repository';
import { db } from '../../src/database/connection.database';
import { ICategoria } from '../../src/models/categoria.model';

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
 * Suíte de testes unitários para a classe CategoriaRepository.
 *
 * Responsável por testar a camada de acesso a dados (Repository),
 * verificando se os comandos SQL gerados e os parâmetros
 * repassados estão corretos.
 */
describe('CategoriaRepository', () => {
    let repository: CategoriaRepository;

    /**
     * Antes de cada caso de teste:
     * 1. Limpa o histórico de chamadas e retornos mockados.
     * 2. Cria uma nova instância de CategoriaRepository.
     */
    beforeEach(() => {
        vi.clearAllMocks();
        repository = new CategoriaRepository();
    });

    /**
     * Testes do método findAll():
     * Executa a consulta para buscar todas as categorias cadastradas.
     */
    describe('findAll', () => {
        /**
         * Valida se o método executa o SELECT ordenado pela descrição
         * e retorna a lista de categorias recebidas do banco.
         */
        it('deve retornar a lista de categorias do banco de dados', async () => {
            // [ARRANGE] Define dados fictícios retornados pelo MySQL
            const mockCategorias = [
                { id_categoria: 1, descricao: 'Alimentação' },
                { id_categoria: 2, descricao: 'Tecnologia' },
            ] as unknown as ICategoria[];

            // Configura o mock para simular o retorno do MySQL
            mockExecute.mockResolvedValueOnce([mockCategorias, []] as any);

            // [ACT] Executa o método findAll
            const result = await repository.findAll();

            // [ASSERT] Verifica se a consulta SQL correta foi executada
            expect(mockExecute).toHaveBeenCalledWith(
                'SELECT id_categoria, descricao FROM categorias ORDER BY descricao ASC;'
            );

            // [ASSERT] Verifica se retornou a lista esperada
            expect(result).toEqual(mockCategorias);
        });
    });

    /**
     * Testes do método findById():
     * Busca uma categoria pelo seu identificador.
     */
    describe('findById', () => {
        /**
         * Valida se o método executa o SELECT com WHERE
         * e repassa o ID como parâmetro.
         */
        it('deve retornar uma categoria pelo ID', async () => {
            // [ARRANGE] Define o ID e os dados fictícios
            const id = 1;

            const mockCategoria = [
                { id_categoria: 1, descricao: 'Tecnologia' },
            ] as unknown as ICategoria[];

            // Configura o retorno simulado do MySQL
            mockExecute.mockResolvedValueOnce([mockCategoria, []] as any);

            // [ACT] Executa o método findById
            const result = await repository.findById(id);

            // [ASSERT] Verifica a consulta SQL e os parâmetros
            expect(mockExecute).toHaveBeenCalledWith(
                'SELECT id_categoria, descricao FROM categorias  WHERE id_categoria = ?;',
                [id]
            );

            // [ASSERT] Verifica o retorno esperado
            expect(result).toEqual(mockCategoria);
        });
    });

    /**
     * Testes do método create():
     * Insere uma nova categoria no banco de dados.
     */
    describe('create', () => {
        /**
         * Valida se o método monta o INSERT parametrizado
         * e repassa a descrição corretamente.
         */
        it('deve inserir uma nova categoria no banco de dados', async () => {
            // [ARRANGE] Define os dados da nova categoria
            const dados = {
                descricao: 'Eletrônicos',
            } as Omit<ICategoria, 'id_categoria'>;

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
                'INSERT INTO categorias (descricao) VALUES (?);',
                ['Eletrônicos']
            );

            // [ASSERT] Verifica o retorno da inserção
            expect(result).toEqual(mockHeader);
        });
    });

    /**
     * Testes do método update():
     * Atualiza a descrição de uma categoria existente.
     */
    describe('update', () => {
        /**
         * Valida se o método monta o UPDATE parametrizado,
         * utilizando a descrição e o ID da categoria.
         */
        it('deve atualizar uma categoria existente no banco de dados', async () => {
            // [ARRANGE] Define o ID e os dados para atualização
            const id = 1;

            const dados = {
                descricao: 'Games',
            } as Omit<ICategoria, 'id_categoria'>;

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
                ' UPDATE categorias SET descricao = ? WHERE id_categoria = ?;',
                ['Games', id]
            );

            // [ASSERT] Verifica o retorno da atualização
            expect(result).toEqual(mockHeader);
        });
    });

    /**
     * Testes do método findByName():
     * Busca categorias pela descrição utilizando LIKE.
     */
    describe('findByName', () => {
        /**
         * Valida se o método executa o SELECT com LIKE
         * e repassa a descrição com os caracteres curinga.
         */
        it('deve retornar categorias pela descrição', async () => {
            // [ARRANGE] Define a descrição e os dados fictícios
            const descricao = 'Tec';

            const mockCategorias = [
                { id_categoria: 1, descricao: 'Tecnologia' },
            ] as unknown as ICategoria[];

            // Configura o retorno simulado do MySQL
            mockExecute.mockResolvedValueOnce([mockCategorias, []] as any);

            // [ACT] Executa o método findByName
            const result = await repository.findByName(descricao);

            // [ASSERT] Verifica a consulta SQL e os parâmetros
            expect(mockExecute).toHaveBeenCalledWith(
                'SELECT id_categoria, descricao FROM categorias WHERE descricao LIKE ?; ',
                ['%Tec%']
            );

            // [ASSERT] Verifica o retorno esperado
            expect(result).toEqual(mockCategorias);
        });
    });
});
