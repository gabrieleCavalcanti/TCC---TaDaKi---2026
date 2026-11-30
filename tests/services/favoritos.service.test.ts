
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FavoritoService } from '../../src/services/favoritos.service';
import { FavoritoRepository } from '../../src/repository/favorito.repository';

/**
 * Suíte de testes unitários para a classe FavoritoService.
 *
 * A camada de serviço encapsula as regras de negócio e orquestra a comunicação
 * entre os controladores (Controllers) e os repositórios (Repositories).
 * Aqui utilizamos Injeção de Dependência para fornecer um repositório simulado (mock).
 */
describe('FavoritoService', () => {
    let mockRepository: InstanceType<typeof FavoritoRepository>;
    let service: FavoritoService;

    /**
     * Configuração executada antes de cada teste:
     * Cria os mocks dos métodos do repositório e instancia
     * o serviço passando o repositório mockado via construtor.
     */
    beforeEach(() => {
        mockRepository = {
            findAll: vi.fn(),
            selectById: vi.fn(),
            selectByIdCliente: vi.fn(),
            selectByIdOrganizacao: vi.fn(),
            create: vi.fn(),
            delete: vi.fn(),
        } as unknown as FavoritoRepository;

        service = new FavoritoService(mockRepository);
    });

    /**
     * Testes do método selecionaTodos():
     * Recupera a lista completa de favoritos através do repositório.
     */
    describe('selecionaTodos', () => {
        it('deve chamar repository.findAll e retornar a lista de favoritos', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockFavoritos = [
                {
                    id_favorito: 1,
                    id_cliente: 2,
                    id_organizacao: 3,
                },
            ] as any;

            vi.mocked(mockRepository.findAll).mockResolvedValueOnce(mockFavoritos);

            // [ACT] Executa o método selecionaTodos da camada de serviço
            const result = await service.selecionaTodos();

            // [ASSERT] Verifica se findAll foi chamado exatamente uma vez
            expect(mockRepository.findAll).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida se o serviço retorna a lista sem alterações
            expect(result).toEqual(mockFavoritos);
        });
    });

    /**
     * Testes do método selecionaId():
     * Recupera um favorito específico através do seu identificador.
     */
    describe('selecionaId', () => {
        it('deve chamar repository.selectById e retornar o favorito', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockFavorito = {
                id_favorito: 1,
                id_cliente: 2,
                id_organizacao: 3,
            } as any;

            vi.mocked(mockRepository.selectById).mockResolvedValueOnce(mockFavorito);

            // [ACT] Executa o método selecionaId passando o identificador
            const result = await service.selecionaId(1);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.selectById).toHaveBeenCalledWith(1);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.selectById).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockFavorito);
        });
    });

    /**
     * Testes do método selecionaIdCliente():
     * Recupera os favoritos vinculados a um cliente específico.
     */
    describe('selecionaIdCliente', () => {
        it('deve chamar repository.selectByIdCliente e retornar os favoritos do cliente', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockFavoritos = [
                {
                    id_favorito: 1,
                    id_cliente: 2,
                    id_organizacao: 3,
                },
            ] as any;

            vi.mocked(mockRepository.selectByIdCliente).mockResolvedValueOnce(mockFavoritos);

            // [ACT] Executa o método selecionaIdCliente passando o ID do cliente
            const result = await service.selecionaIdCliente(2);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.selectByIdCliente).toHaveBeenCalledWith(2);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.selectByIdCliente).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockFavoritos);
        });
    });

    /**
     * Testes do método selecionaIdOrg():
     * Recupera os favoritos vinculados a uma organização específica.
     */
    describe('selecionaIdOrg', () => {
        it('deve chamar repository.selectByIdOrganizacao e retornar os favoritos da organização', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockFavoritos = [
                {
                    id_favorito: 1,
                    id_cliente: 2,
                    id_organizacao: 3,
                },
            ] as any;

            vi.mocked(mockRepository.selectByIdOrganizacao).mockResolvedValueOnce(mockFavoritos);

            // [ACT] Executa o método selecionaIdOrg passando o ID da organização
            const result = await service.selecionaIdOrg(3);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.selectByIdOrganizacao).toHaveBeenCalledWith(3);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.selectByIdOrganizacao).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockFavoritos);
        });
    });

    /**
     * Testes do método criar():
     * Valida a criação de um novo favorito.
     */
    describe('criar', () => {
        it('deve chamar repository.create com os IDs do cliente e da organização', async () => {

            // [ARRANGE] Dados fictícios do favorito
            const mockDados = {
                id_cliente: 2,
                id_organizacao: 3,
            };

            // Simula o retorno da inserção do repositório
            const mockCreateResult = { insertId: 10 } as any;

            vi.mocked(mockRepository.create).mockResolvedValueOnce(mockCreateResult);

            // [ACT] Executa o método criar passando os IDs
            const result = await service.criar(2, 3);

            // [ASSERT] Verifica se o método create foi chamado uma vez
            expect(mockRepository.create).toHaveBeenCalledTimes(1);

            // [ASSERT] Verifica se os IDs corretos foram encaminhados ao repositório
            expect(mockRepository.create).toHaveBeenCalledWith(mockDados);

            // [ASSERT] Valida se o serviço retorna o resultado do repositório
            expect(result).toEqual(mockCreateResult);
        });
    });

    /**
     * Testes do método deletar():
     * Valida a exclusão de um favorito através do seu identificador.
     */
    describe('deletar', () => {
        it('deve chamar repository.delete e retornar o resultado da exclusão', async () => {

            // [ARRANGE] Simula o resultado da exclusão no banco de dados
            const mockDeleteResult = { affectedRows: 1 } as any;

            vi.mocked(mockRepository.delete).mockResolvedValueOnce(mockDeleteResult);

            // [ACT] Executa o método deletar passando o identificador
            const result = await service.deletar(1);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.delete).toHaveBeenCalledWith(1);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.delete).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida se o retorno corresponde ao resultado do repositório
            expect(result).toEqual(mockDeleteResult);
        });
    });
});
