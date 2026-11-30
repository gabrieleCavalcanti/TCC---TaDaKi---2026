
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CategoriaService } from '../../src/services/categoria.service';
import { CategoriaRepository } from '../../src/repository/categoria.repository';
import { Categoria } from '../../src/models/categoria.model';

/**
 * Suíte de testes unitários para a classe CategoriaService.
 *
 * A camada de serviço encapsula as regras de negócio e orquestra a comunicação
 * entre os controladores (Controllers) e os repositórios (Repositories).
 * Aqui utilizamos Injeção de Dependência para fornecer um repositório simulado (mock).
 */
describe('CategoriaService', () => {
    let mockRepository: InstanceType<typeof CategoriaRepository>;
    let service: CategoriaService;

    /**
     * Configuração executada antes de cada teste:
     * Cria os mocks dos métodos do repositório e instancia
     * o serviço passando o repositório mockado via construtor.
     */
    beforeEach(() => {
        mockRepository = {
            findAll: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            findById: vi.fn(),
            findByName: vi.fn(),
        } as unknown as CategoriaRepository;

        service = new CategoriaService(mockRepository);
    });

    /**
     * Testes do método selecionarTodos():
     * Recupera a lista completa de categorias através do repositório.
     */
    describe('selecionarTodos', () => {
        it('deve chamar repository.findAll e retornar a lista de categorias', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockCategorias = [
                {
                    id_categoria: 1,
                    descricao: 'Computadores',
                },
            ] as any;

            vi.mocked(mockRepository.findAll).mockResolvedValueOnce(mockCategorias);

            // [ACT] Executa o método selecionarTodos da camada de serviço
            const result = await service.selecionarTodos();

            // [ASSERT] Verifica se findAll foi chamado exatamente uma vez
            expect(mockRepository.findAll).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida se o serviço retorna a lista sem alterações
            expect(result).toEqual(mockCategorias);
        });
    });

    /**
     * Testes do método criar():
     * Valida a criação de uma nova categoria.
     */
    describe('criar', () => {
        it('deve instanciar Categoria e chamar repository.create', async () => {

            // [ARRANGE] Simula o retorno de inserção do repositório
            const mockCreateResult = { insertId: 10 } as any;

            vi.mocked(mockRepository.create).mockResolvedValueOnce(mockCreateResult);

            // [ACT] Executa o método criar passando a descrição desejada
            const result = await service.criar('Computadores');

            // [ASSERT] Verifica se o método create foi chamado uma vez
            expect(mockRepository.create).toHaveBeenCalledTimes(1);

            // Recupera o primeiro argumento enviado na chamada ao mock
            const passedArg = vi.mocked(mockRepository.create).mock.calls[0][0];

            // [ASSERT] Verifica se foi criada uma instância de Categoria
            expect(passedArg).toBeInstanceOf(Categoria);

            // [ASSERT] Valida se o serviço retorna o resultado do repositório
            expect(result).toEqual(mockCreateResult);
        });
    });

    /**
     * Testes do método editar():
     * Valida a atualização dos dados de uma categoria existente.
     */
    describe('editar', () => {
        it('deve chamar Categoria.editar e repository.update', async () => {

            // [ARRANGE] Simula o resultado de alteração do banco de dados
            const mockUpdateResult = { affectedRows: 1 } as any;

            vi.mocked(mockRepository.update).mockResolvedValueOnce(mockUpdateResult);

            // [ACT] Executa o método editar passando o ID e a nova descrição
            const result = await service.editar(5, 'Acessórios');

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            // e uma instância de Categoria
            expect(mockRepository.update).toHaveBeenCalledWith(
                5,
                expect.any(Categoria)
            );

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.update).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida se o retorno corresponde ao resultado do repositório
            expect(result).toEqual(mockUpdateResult);
        });
    });

    /**
     * Testes do método selecionaById():
     * Recupera uma categoria específica através do seu identificador.
     */
    describe('selecionaById', () => {
        it('deve chamar repository.findById e retornar a categoria', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockCategoria = {
                id_categoria: 1,
                descricao: 'Computadores',
            } as any;

            vi.mocked(mockRepository.findById).mockResolvedValueOnce(mockCategoria);

            // [ACT] Executa o método selecionaById passando o identificador
            const result = await service.selecionaById(1);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.findById).toHaveBeenCalledWith(1);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.findById).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockCategoria);
        });
    });

    /**
     * Testes do método selecionaByNome():
     * Recupera uma categoria através de sua descrição.
     */
    describe('selecionaByNome', () => {
        it('deve chamar repository.findByName e retornar a categoria', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockCategoria = {
                id_categoria: 1,
                descricao: 'Computadores',
            } as any;

            vi.mocked(mockRepository.findByName).mockResolvedValueOnce(mockCategoria);

            // [ACT] Executa o método selecionaByNome passando a descrição
            const result = await service.selecionaByNome('Computadores');

            // [ASSERT] Verifica se o repositório recebeu a descrição correta
            expect(mockRepository.findByName).toHaveBeenCalledWith('Computadores');

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.findByName).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockCategoria);
        });
    });
});
