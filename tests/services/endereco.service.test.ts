
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EnderecoService } from '../../src/services/endereco.service';
import { EnderecoRepository } from '../../src/repository/endereco.repository';
import { IEndereco } from '../../src/models/endereco.model';

/**
 * Suíte de testes unitários para a classe EnderecoService.
 *
 * A camada de serviço encapsula as regras de negócio e orquestra a comunicação
 * entre os controladores (Controllers) e os repositórios (Repositories).
 * Aqui utilizamos Injeção de Dependência para fornecer um repositório simulado (mock).
 */
describe('EnderecoService', () => {
    let mockRepository: InstanceType<typeof EnderecoRepository>;
    let service: EnderecoService;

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
            findByPessoa: vi.fn(),
            findByMunicipio: vi.fn(),
            findByCep: vi.fn(),
        } as unknown as EnderecoRepository;

        service = new EnderecoService(mockRepository);
    });

    /**
     * Testes do método selecionarTodos():
     * Recupera a lista completa de endereços através do repositório.
     */
    describe('selecionarTodos', () => {
        it('deve chamar repository.findAll e retornar a lista de endereços', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockEnderecos = [
                {
                    id_endereco: 1,
                    cep: '13170000',
                    logradouro: 'Rua das Flores',
                    numero: '100',
                    bairro: 'Centro',
                    municipio: 'Sumaré',
                    estado: 'SP',
                    id_pessoa: 2,
                },
            ] as any;

            vi.mocked(mockRepository.findAll).mockResolvedValueOnce(mockEnderecos);

            // [ACT] Executa o método selecionarTodos da camada de serviço
            const result = await service.selecionarTodos();

            // [ASSERT] Verifica se findAll foi chamado exatamente uma vez
            expect(mockRepository.findAll).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida se o serviço retorna a lista sem alterações
            expect(result).toEqual(mockEnderecos);
        });
    });

    /**
     * Testes do método criar():
     * Valida a criação de um novo endereço.
     */
    describe('criar', () => {
        it('deve chamar repository.create e retornar o resultado da criação', async () => {

            // [ARRANGE] Dados fictícios do endereço
            const mockDados = {
                cep: '13170000',
                logradouro: 'Rua das Flores',
                numero: '100',
                bairro: 'Centro',
                municipio: 'Sumaré',
                estado: 'SP',
                id_pessoa: 2,
            } as Omit<IEndereco, 'id_endereco'>;

            // Simula o retorno de inserção do repositório
            const mockCreateResult = { insertId: 10 } as any;

            vi.mocked(mockRepository.create).mockResolvedValueOnce(mockCreateResult);

            // [ACT] Executa o método criar passando os dados do endereço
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
     * Valida a atualização dos dados de um endereço existente.
     */
    describe('editar', () => {
        it('deve chamar repository.update com o ID e os dados do endereço', async () => {

            // [ARRANGE] Dados fictícios para atualização
            const mockDados = {
                cep: '13171000',
                logradouro: 'Avenida Brasil',
                numero: '200',
                bairro: 'Nova Veneza',
                municipio: 'Sumaré',
                estado: 'SP',
                id_pessoa: 2,
            } as Omit<IEndereco, 'id_endereco'>;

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
     * Testes do método selecionaById():
     * Recupera um endereço específico através do seu identificador.
     */
    describe('selecionaById', () => {
        it('deve chamar repository.findById e retornar o endereço', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockEndereco = {
                id_endereco: 1,
                cep: '13170000',
                logradouro: 'Rua das Flores',
                numero: '100',
                bairro: 'Centro',
                municipio: 'Sumaré',
                estado: 'SP',
                id_pessoa: 2,
            } as any;

            vi.mocked(mockRepository.findById).mockResolvedValueOnce(mockEndereco);

            // [ACT] Executa o método selecionaById passando o identificador
            const result = await service.selecionaById(1);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.findById).toHaveBeenCalledWith(1);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.findById).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockEndereco);
        });
    });

    /**
     * Testes do método selecionaByPessoa():
     * Recupera os endereços vinculados a uma pessoa específica.
     */
    describe('selecionaByPessoa', () => {
        it('deve chamar repository.findByPessoa e retornar os endereços da pessoa', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockEnderecos = [
                {
                    id_endereco: 1,
                    cep: '13170000',
                    logradouro: 'Rua das Flores',
                    numero: '100',
                    bairro: 'Centro',
                    municipio: 'Sumaré',
                    estado: 'SP',
                    id_pessoa: 2,
                },
            ] as any;

            vi.mocked(mockRepository.findByPessoa).mockResolvedValueOnce(mockEnderecos);

            // [ACT] Executa o método selecionaByPessoa passando o ID da pessoa
            const result = await service.selecionaByPessoa(2);

            // [ASSERT] Verifica se o repositório recebeu o ID correto
            expect(mockRepository.findByPessoa).toHaveBeenCalledWith(2);

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.findByPessoa).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockEnderecos);
        });
    });

    /**
     * Testes do método selecionaByMunicipio():
     * Recupera os endereços através do município informado.
     */
    describe('selecionaByMunicipio', () => {
        it('deve chamar repository.findByMunicipio e retornar os endereços do município', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockEnderecos = [
                {
                    id_endereco: 1,
                    cep: '13170000',
                    logradouro: 'Rua das Flores',
                    numero: '100',
                    bairro: 'Centro',
                    municipio: 'Sumaré',
                    estado: 'SP',
                    id_pessoa: 2,
                },
            ] as any;

            vi.mocked(mockRepository.findByMunicipio).mockResolvedValueOnce(mockEnderecos);

            // [ACT] Executa o método selecionaByMunicipio passando o município
            const result = await service.selecionaByMunicipio('Sumaré');

            // [ASSERT] Verifica se o repositório recebeu o município correto
            expect(mockRepository.findByMunicipio).toHaveBeenCalledWith('Sumaré');

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.findByMunicipio).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockEnderecos);
        });
    });

    /**
     * Testes do método selecionaByCep():
     * Recupera os endereços através do CEP informado.
     */
    describe('selecionaByCep', () => {
        it('deve chamar repository.findByCep e retornar os endereços do CEP', async () => {

            // [ARRANGE] Dados fictícios esperados do repositório
            const mockEnderecos = [
                {
                    id_endereco: 1,
                    cep: '13170000',
                    logradouro: 'Rua das Flores',
                    numero: '100',
                    bairro: 'Centro',
                    municipio: 'Sumaré',
                    estado: 'SP',
                    id_pessoa: 2,
                },
            ] as any;

            vi.mocked(mockRepository.findByCep).mockResolvedValueOnce(mockEnderecos);

            // [ACT] Executa o método selecionaByCep passando o CEP
            const result = await service.selecionaByCep('13170000');

            // [ASSERT] Verifica se o repositório recebeu o CEP correto
            expect(mockRepository.findByCep).toHaveBeenCalledWith('13170000');

            // [ASSERT] Verifica se o método foi chamado exatamente uma vez
            expect(mockRepository.findByCep).toHaveBeenCalledTimes(1);

            // [ASSERT] Valida o retorno do serviço
            expect(result).toEqual(mockEnderecos);
        });
    });
});
