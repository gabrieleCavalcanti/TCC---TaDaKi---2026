
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ContatoService } from '../../src/services/contato.service';
import { ContatoRepository } from '../../src/repository/contato.repository';
import { IContato } from '../../src/models/contato.model';

/**
 * Suíte de testes unitários para a classe ContatoService.
 *
 * A camada de serviço encapsula as regras de negócio e orquestra a comunicação
 * entre os controladores (Controllers) e os repositórios (Repositories).
 * Aqui utilizamos Injeção de Dependência para fornecer um repositório simulado (mock).
 */
describe('ContatoService', () => {
    let mockRepository: InstanceType<typeof ContatoRepository>;
    let service: ContatoService;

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
            definirPrincipal: vi.fn(),
            findById: vi.fn(),
            findByPessoa: vi.fn(),
            findByCampo: vi.fn(),
            delete: vi.fn(),
        } as unknown as ContatoRepository;

        service = new ContatoService(mockRepository);
    });

    /**
     * Testes do método selecionarTodos():
     * Recupera a lista completa de contatos através do repositório.
     */
    describe('selecionarTodos', () => {
        it('deve chamar repository.findAll e retornar a lista de contatos', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockContatos = [
                {
                    id_contato: 1,
                    telefone: '19999999999',
                    email: 'teste@email.com',
                    id_pessoa: 2,
                },
            ] as any;

            vi.mocked(mockRepository.findAll).mockResolvedValueOnce(mockContatos);

            // [ACT] Executa o método selecionarTodos da camada de serviço
            const result = await service.selecionarTodos();

            // [ASSERT] Verifica se findAll foi chamado exatamente uma vez
            expect(mockRepository.findAll).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida se o serviço retorna a lista sem alterações
            expect(result).toEqual(mockContatos);
        });
    });

    /**
     * Testes do método criar():
     * Valida a criação de um novo contato.
     */
    describe('criar', () => {
        it('deve chamar repository.create e retornar o resultado da criação', async () => {

            // [ARRANGE] Dados fictícios do contato
            const mockDados: Omit<IContato, 'id_contato'> = {
                telefone: '19999999999',
                email: 'teste@email.com',
                id_pessoa: 2,
            } as IContato;

            // Simula o retorno da inserção do repositório
            const mockCreateResult = { insertId: 10 } as any;

            vi.mocked(mockRepository.create).mockResolvedValueOnce(mockCreateResult);

            // [ACT] Executa o método criar passando os dados do contato
            const result = await service.criar(mockDados);

            // [ASSERT] Verifica se o método create foi chamado uma vez
            expect(mockRepository.create).toHaveBeenCalledTimes(1);

            // [ASSERT] Verifica se os dados corretos foram encaminhados ao repositório
            expect(mockRepository.create).toHaveBeenCalledWith(mockDados);

            // [ASSERT] Valida se o serviço retorna o resultado do repositório
            expect(result).toEqual(mockCreateResult);
        });
    });

    /**
     * Testes do método editar():
     * Valida a atualização dos dados de um contato existente.
     */
    describe('editar', () => {
        it('deve chamar repository.update com o ID e os dados do contato', async () => {

            // [ARRANGE] Dados fictícios para atualização
            const mockDados: Omit<IContato, 'id_contato'> = {
                telefone: '11888888888',
                email: 'atualizado@email.com',
                id_pessoa: 2,
            } as IContato;

            // Simula o resultado da alteração no banco de dados
            const mockUpdateResult = { affectedRows: 1 } as any;

            vi.mocked(mockRepository.update).mockResolvedValueOnce(mockUpdateResult);

            // [ACT] Executa o método editar passando o ID e os novos dados
            const result = await service.editar(1, mockDados);

            // [ASSERT] Verifica se o repositório recebeu o ID e os dados corretos
            expect(mockRepository.update).toHaveBeenCalledWith(1, mockDados);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.update).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida se o retorno corresponde ao resultado do repositório
            expect(result).toEqual(mockUpdateResult);
        });
    });

    /**
     * Testes do método definirPrincipal():
     * Valida a definição de um contato como principal para uma pessoa.
     */
    describe('definirPrincipal', () => {
        it('deve chamar repository.definirPrincipal com os IDs corretos', async () => {

            // [ARRANGE] Simula o resultado da operação no banco de dados
            const mockResult = { affectedRows: 1 } as any;

            vi.mocked(mockRepository.definirPrincipal).mockResolvedValueOnce(mockResult);

            // [ACT] Executa o método definirPrincipal
            const result = await service.definirPrincipal(1, 2);

            // [ASSERT] Verifica se o repositório recebeu os IDs corretos
            expect(mockRepository.definirPrincipal).toHaveBeenCalledWith(1, 2);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.definirPrincipal).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockResult);
        });
    });

    /**
     * Testes do método selecionaById():
     * Recupera um contato específico através do seu identificador.
     */
    describe('selecionaById', () => {
        it('deve chamar repository.findById e retornar o contato', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockContato = {
                id_contato: 1,
                telefone: '19999999999',
                email: 'teste@email.com',
                id_pessoa: 2,
            } as any;

            vi.mocked(mockRepository.findById).mockResolvedValueOnce(mockContato);

            // [ACT] Executa o método selecionaById passando o identificador
            const result = await service.selecionaById(1);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.findById).toHaveBeenCalledWith(1);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.findById).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockContato);
        });
    });

    /**
     * Testes do método selecionaByPessoa():
     * Recupera os contatos vinculados a uma pessoa específica.
     */
    describe('selecionaByPessoa', () => {
        it('deve chamar repository.findByPessoa e retornar os contatos da pessoa', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockContatos = [
                {
                    id_contato: 1,
                    telefone: '19999999999',
                    email: 'teste@email.com',
                    id_pessoa: 2,
                },
            ] as any;

            vi.mocked(mockRepository.findByPessoa).mockResolvedValueOnce(mockContatos);

            // [ACT] Executa o método selecionaByPessoa passando o ID da pessoa
            const result = await service.selecionaByPessoa(2);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.findByPessoa).toHaveBeenCalledWith(2);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.findByPessoa).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockContatos);
        });
    });

    /**
     * Testes do método selecionarPorCampo():
     * Recupera os contatos através do campo informado (telefone ou email).
     */
    describe('selecionarPorCampo', () => {
        it('deve chamar repository.findByCampo com o campo telefone', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockContatos = [
                {
                    id_contato: 1,
                    telefone: '19999999999',
                    email: 'teste@email.com',
                    id_pessoa: 2,
                },
            ] as any;

            vi.mocked(mockRepository.findByCampo).mockResolvedValueOnce(mockContatos);

            // [ACT] Executa o método selecionarPorCampo passando telefone
            const result = await service.selecionarPorCampo('telefone');

            // [ASSERT] Verifica se o repositório recebeu o campo correto
            expect(mockRepository.findByCampo).toHaveBeenCalledWith('telefone');

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.findByCampo).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockContatos);
        });
    });

    /**
     * Testes do método excluir():
     * Valida a exclusão de um contato através do seu identificador.
     */
    describe('excluir', () => {
        it('deve chamar repository.delete e retornar o resultado da exclusão', async () => {

            // [ARRANGE] Simula o resultado da exclusão no banco de dados
            const mockDeleteResult = { affectedRows: 1 } as any;

            vi.mocked(mockRepository.delete).mockResolvedValueOnce(mockDeleteResult);

            // [ACT] Executa o método excluir passando o identificador
            const result = await service.excluir(1);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.delete).toHaveBeenCalledWith(1);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.delete).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida se o retorno corresponde ao resultado do repositório
            expect(result).toEqual(mockDeleteResult);
        });
    });
});
