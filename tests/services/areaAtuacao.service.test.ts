
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AreaAtuacaoService } from '../../src/services/areaAtuacao.service';
import { AreaAtuacaoRepository } from '../../src/repository/areaAtuacao.repository';
import { AreaAtuacao } from '../../src/models/areaAtuacao.model';

/**
 * Suíte de testes unitários para a classe AreaAtuacaoService.
 *
 * A camada de serviço encapsula as regras de negócio e orquestra a comunicação
 * entre os controladores (Controllers) e os repositórios (Repositories).
 * Aqui utilizamos Injeção de Dependência para fornecer um repositório simulado (mock).
 */
describe('AreaAtuacaoService', () => {
    let mockRepository: InstanceType<typeof AreaAtuacaoRepository>;
    let service: AreaAtuacaoService;

    /**
     * Configuração executada antes de cada teste:
     * Cria os mocks dos métodos do repositório e instancia
     * o serviço passando o repositório mockado via construtor.
     */
    beforeEach(() => {
        mockRepository = {
            findAll: vi.fn(),
            selectById: vi.fn(),
            selectByDescricao: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
        } as unknown as AreaAtuacaoRepository;

        service = new AreaAtuacaoService(mockRepository);
    });

    /**
     * Testes do método selecionaTodos():
     * Recupera a lista completa de áreas de atuação através do repositório.
     */
    describe('selecionaTodos', () => {
        it('deve chamar repository.findAll e retornar a lista de áreas de atuação', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockAreas = [
                { id_area_atuacao: 1, descricao: 'Tecnologia' },
            ] as any;

            vi.mocked(mockRepository.findAll).mockResolvedValueOnce(mockAreas);

            // [ACT] Executa o método selecionaTodos da camada de serviço
            const result = await service.selecionaTodos();

            // [ASSERT] Verifica se o método findAll foi chamado exatamente uma vez
            expect(mockRepository.findAll).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida se o serviço retorna a lista sem alterações
            expect(result).toEqual(mockAreas);
        });
    });

    /**
     * Testes do método selecionaId():
     * Recupera uma área de atuação específica através do seu identificador.
     */
    describe('selecionaId', () => {
        it('deve chamar repository.selectById e retornar a área de atuação', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockArea = {
                id_area_atuacao: 1,
                descricao: 'Tecnologia',
            } as any;

            vi.mocked(mockRepository.selectById).mockResolvedValueOnce(mockArea);

            // [ACT] Executa o método selecionaId passando o identificador
            const result = await service.selecionaId(1);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.selectById).toHaveBeenCalledWith(1);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.selectById).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockArea);
        });
    });

    /**
     * Testes do método selecionaDescricao():
     * Recupera uma área de atuação através de sua descrição.
     */
    describe('selecionaDescricao', () => {
        it('deve chamar repository.selectByDescricao e retornar a área de atuação', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockArea = {
                id_area_atuacao: 1,
                descricao: 'Tecnologia',
            } as any;

            vi.mocked(mockRepository.selectByDescricao).mockResolvedValueOnce(mockArea);

            // [ACT] Executa o método selecionaDescricao passando a descrição
            const result = await service.selecionaDescricao('Tecnologia');

            // [ASSERT] Verifica se o repositório recebeu a descrição correta
            expect(mockRepository.selectByDescricao).toHaveBeenCalledWith('Tecnologia');

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.selectByDescricao).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockArea);
        });
    });

    /**
     * Testes do método criar():
     * Valida a criação de uma nova área de atuação.
     */
    describe('criar', () => {
        it('deve instanciar AreaAtuacao e chamar repository.create', async () => {

            // [ARRANGE] Simula o retorno de inserção do repositório
            const mockCreateResult = { insertId: 10 } as any;

            vi.mocked(mockRepository.create).mockResolvedValueOnce(mockCreateResult);

            // [ACT] Executa o método criar passando a descrição desejada
            const result = await service.criar('Tecnologia');

            // [ASSERT] Verifica se o método create foi chamado uma vez
            expect(mockRepository.create).toHaveBeenCalledTimes(1);

            // Recupera o primeiro argumento enviado na chamada ao mock
            const passedArg = vi.mocked(mockRepository.create).mock.calls[0][0];

            // [ASSERT] Verifica se foi criada uma instância de AreaAtuacao
            expect(passedArg).toBeInstanceOf(AreaAtuacao);

            // [ASSERT] Valida se o serviço retorna o resultado do repositório
            expect(result).toEqual(mockCreateResult);
        });
    });

    /**
     * Testes do método editar():
     * Valida a atualização dos dados de uma área de atuação existente.
     */
    describe('editar', () => {
        it('deve chamar AreaAtuacao.editar e repository.update', async () => {

            // [ARRANGE] Simula o resultado de alteração do banco de dados
            const mockUpdateResult = { affectedRows: 1 } as any;

            vi.mocked(mockRepository.update).mockResolvedValueOnce(mockUpdateResult);

            // [ACT] Executa o método editar passando a descrição e o identificador
            const result = await service.editar('Desenvolvimento', 5);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            // e uma instância de AreaAtuacao
            expect(mockRepository.update).toHaveBeenCalledWith(
                5,
                expect.any(AreaAtuacao)
            );

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.update).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida se o retorno corresponde ao resultado do repositório
            expect(result).toEqual(mockUpdateResult);
        });
    });
});
