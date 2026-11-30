
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AvaliacaoService } from '../../src/services/avaliacao.service';
import { AvaliacaoRepository } from '../../src/repository/avaliacao.repository';
import { Avaliacao } from '../../src/models/avaliacao.model';

/**
 * Suíte de testes unitários para a classe AvaliacaoService.
 *
 * A camada de serviço encapsula as regras de negócio e orquestra a comunicação
 * entre os controladores (Controllers) e os repositórios (Repositories).
 * Aqui utilizamos Injeção de Dependência para fornecer um repositório simulado (mock).
 */
describe('AvaliacaoService', () => {
    let mockRepository: InstanceType<typeof AvaliacaoRepository>;
    let service: AvaliacaoService;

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
            update: vi.fn(),
            delete: vi.fn(),
        } as unknown as AvaliacaoRepository;

        service = new AvaliacaoService(mockRepository);
    });

    /**
     * Testes do método selecionaTodos():
     * Recupera a lista completa de avaliações através do repositório.
     */
    describe('selecionaTodos', () => {
        it('deve chamar repository.findAll e retornar a lista de avaliações', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockAvaliacoes = [
                {
                    id_avaliacao: 1,
                    comentario: 'Ótimo atendimento',
                    titulo: 'Excelente',
                    anonimo: false,
                    csat: 5,
                    id_cliente: 2,
                    id_organizacao: 3,
                },
            ] as any;

            vi.mocked(mockRepository.findAll).mockResolvedValueOnce(mockAvaliacoes);

            // [ACT] Executa o método selecionaTodos da camada de serviço
            const result = await service.selecionaTodos();

            // [ASSERT] Verifica se findAll foi chamado exatamente uma vez
            expect(mockRepository.findAll).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida se o serviço retorna a lista sem alterações
            expect(result).toEqual(mockAvaliacoes);
        });
    });

    /**
     * Testes do método selecionaId():
     * Recupera uma avaliação específica através do seu identificador.
     */
    describe('selecionaId', () => {
        it('deve chamar repository.selectById e retornar a avaliação', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockAvaliacao = {
                id_avaliacao: 1,
                comentario: 'Ótimo atendimento',
                titulo: 'Excelente',
                anonimo: false,
                csat: 5,
                id_cliente: 2,
                id_organizacao: 3,
            } as any;

            vi.mocked(mockRepository.selectById).mockResolvedValueOnce(mockAvaliacao);

            // [ACT] Executa o método selecionaId passando o identificador
            const result = await service.selecionaId(1);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.selectById).toHaveBeenCalledWith(1);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.selectById).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockAvaliacao);
        });
    });

    /**
     * Testes do método selecionaIdCliente():
     * Recupera as avaliações de um cliente específico.
     */
    describe('selecionaIdCliente', () => {
        it('deve chamar repository.selectByIdCliente e retornar as avaliações do cliente', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockAvaliacoes = [
                {
                    id_avaliacao: 1,
                    comentario: 'Ótimo atendimento',
                    titulo: 'Excelente',
                    anonimo: false,
                    csat: 5,
                    id_cliente: 2,
                    id_organizacao: 3,
                },
            ] as any;

            vi.mocked(mockRepository.selectByIdCliente).mockResolvedValueOnce(mockAvaliacoes);

            // [ACT] Executa o método selecionaIdCliente passando o ID do cliente
            const result = await service.selecionaIdCliente(2);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.selectByIdCliente).toHaveBeenCalledWith(2);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.selectByIdCliente).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockAvaliacoes);
        });
    });

    /**
     * Testes do método selecionaIdOrg():
     * Recupera as avaliações de uma organização específica.
     */
    describe('selecionaIdOrg', () => {
        it('deve chamar repository.selectByIdOrganizacao e retornar as avaliações da organização', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockAvaliacoes = [
                {
                    id_avaliacao: 1,
                    comentario: 'Ótimo atendimento',
                    titulo: 'Excelente',
                    anonimo: false,
                    csat: 5,
                    id_cliente: 2,
                    id_organizacao: 3,
                },
            ] as any;

            vi.mocked(mockRepository.selectByIdOrganizacao).mockResolvedValueOnce(mockAvaliacoes);

            // [ACT] Executa o método selecionaIdOrg passando o ID da organização
            const result = await service.selecionaIdOrg(3);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.selectByIdOrganizacao).toHaveBeenCalledWith(3);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.selectByIdOrganizacao).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockAvaliacoes);
        });
    });

    /**
     * Testes do método criar():
     * Valida a criação de uma nova avaliação.
     */
    describe('criar', () => {
        it('deve instanciar Avaliacao e chamar repository.create', async () => {

            // [ARRANGE] Simula o retorno de inserção do repositório
            const mockCreateResult = { insertId: 10 } as any;

            vi.mocked(mockRepository.create).mockResolvedValueOnce(mockCreateResult);

            // [ACT] Executa o método criar passando os dados da avaliação
            const result = await service.criar(
                'Ótimo atendimento',
                'Excelente',
                false,
                5,
                2,
                3
            );

            // [ASSERT] Verifica se o método create foi chamado uma vez
            expect(mockRepository.create).toHaveBeenCalledTimes(1);

            // Recupera o primeiro argumento enviado na chamada ao mock
            const passedArg = vi.mocked(mockRepository.create).mock.calls[0][0];

            // [ASSERT] Verifica se foi criada uma instância de Avaliacao
            expect(passedArg).toBeInstanceOf(Avaliacao);

            // [ASSERT] Valida se o serviço retorna o resultado do repositório
            expect(result).toEqual(mockCreateResult);
        });
    });

    /**
     * Testes do método editar():
     * Valida a atualização dos dados de uma avaliação existente.
     */
    describe('editar', () => {
        it('deve chamar Avaliacao.criar e repository.update', async () => {

            // [ARRANGE] Simula o resultado de alteração do banco de dados
            const mockUpdateResult = { affectedRows: 1 } as any;

            vi.mocked(mockRepository.update).mockResolvedValueOnce(mockUpdateResult);

            // [ACT] Executa o método editar passando os dados da avaliação
            const result = await service.editar(
                1,
                'Atendimento atualizado',
                'Muito bom',
                false,
                4,
                2,
                3
            );

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            // e uma instância de Avaliacao
            expect(mockRepository.update).toHaveBeenCalledWith(
                1,
                expect.any(Avaliacao)
            );

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.update).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida se o retorno corresponde ao resultado do repositório
            expect(result).toEqual(mockUpdateResult);
        });
    });

    /**
     * Testes do método deletar():
     * Valida a exclusão de uma avaliação através do seu identificador.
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
