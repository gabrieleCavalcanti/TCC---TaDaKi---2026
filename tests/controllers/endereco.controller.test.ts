
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { EnderecoController } from '../../src/controllers/endereco.controller';

import { EnderecoService } from '../../src/services/endereco.service';

import { Request, Response } from 'express';

/**
 * Suíte de testes unitários para a classe EnderecoController.
 *
 * Testa a camada HTTP (Controller) do padrão MVC/Clean Architecture,
 * garantindo que as requisições (Request) sejam processadas corretamente,
 * os parâmetros sejam repassados ao Service e os status HTTP e payloads
 * (Response) estejam em conformidade tanto em fluxos de sucesso
 * quanto em fluxos de falha e exceção.
 */

describe('EnderecoController', () => {

    let mockService: InstanceType<typeof EnderecoService>;
    let controller: EnderecoController;
    let req: Partial<Request>;
    let res: Partial<Response>;

    /**
     * Configura o cenário inicial antes de cada teste:
     * 1. Cria o mock da camada de serviço.
     * 2. Instancia o controller injetando o mockService.
     * 3. Cria objetos simulados de Request e Response.
     * 4. Suprime console.error durante os testes.
     */

    beforeEach(() => {

        mockService = {
            selecionarTodos: vi.fn(),
            selecionaById: vi.fn(),
            selecionaByMunicipio: vi.fn(),
            selecionaByCep: vi.fn(),
            selecionaByPessoa: vi.fn(),
            criar: vi.fn(),
            editar: vi.fn(),
        } as unknown as EnderecoService;

        controller = new EnderecoController(mockService);

        req = {
            body: {},
            query: {},
        };

        // Encadeamento fluente do Express: res.status(...).json(...)
        res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis(),
        };

        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    /**
     * Testes do método selecionarTodos(req, res):
     * Endpoint GET /enderecos - Lista e consulta endereços.
     */

    describe('selecionarTodos', () => {

        /**
         * Caminho feliz:
         * Retorna HTTP 200 com todos os endereços cadastrados.
         */

        it('deve retornar status 200 com a lista de endereços', async () => {

            // [ARRANGE]
            const mockEnderecos = [
                {
                    id_endereco: 1,
                    rua: 'Rua das Flores',
                    numero: '100',
                    bairro: 'Centro',
                    municipio: 'Sumaré',
                    cep: '13170-000',
                    uf: 'SP',
                    id_pessoa: 1,
                },
            ];

            vi.mocked(mockService.selecionarTodos)
                .mockResolvedValueOnce(mockEnderecos as any);

            // [ACT]
            await controller.selecionarTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionarTodos).toHaveBeenCalledTimes(1);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                enderecos: mockEnderecos,
            });
        });

        /**
         * Consulta por ID:
         * Retorna HTTP 200 com o endereço correspondente ao ID informado.
         */

        it('deve retornar status 200 ao buscar endereço por ID', async () => {

            // [ARRANGE]
            req.query = { id: '1' };

            const mockEndereco = [
                { id_endereco: 1, rua: 'Rua das Flores' },
            ];

            vi.mocked(mockService.selecionaById)
                .mockResolvedValueOnce(mockEndereco as any);

            // [ACT]
            await controller.selecionarTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaById).toHaveBeenCalledWith(1);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                enderecoId: mockEndereco,
                paramDuplicado: null,
            });
        });

        /**
         * Validação do ID:
         * Retorna HTTP 400 quando o ID informado é inválido.
         */

        it('deve retornar status 400 quando o ID do endereço for inválido', async () => {

            // [ARRANGE]
            req.query = { id: '0' };

            // [ACT]
            await controller.selecionarTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaById).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: 'ID do endereço inválido',
            });
        });

        /**
         * Endereço não localizado:
         * Retorna HTTP 404 quando o Service não encontra o endereço.
         */

        it('deve retornar status 404 quando o endereço não for localizado', async () => {

            // [ARRANGE]
            req.query = { id: '99' };

            vi.mocked(mockService.selecionaById)
                .mockResolvedValueOnce([]);

            // [ACT]
            await controller.selecionarTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaById).toHaveBeenCalledWith(99);
            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Endereço não localizado',
            });
        });

        /**
         * Consulta por município:
         * Retorna HTTP 200 com os endereços encontrados no município.
         */

        it('deve retornar status 200 ao buscar endereços por município', async () => {

            // [ARRANGE]
            req.query = { municipio: 'Sumaré' };

            const mockEnderecos = [
                { id_endereco: 1, municipio: 'Sumaré' },
            ];

            vi.mocked(mockService.selecionaByMunicipio)
                .mockResolvedValueOnce(mockEnderecos as any);

            // [ACT]
            await controller.selecionarTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaByMunicipio)
                .toHaveBeenCalledWith('Sumaré');

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                enderecosMunicipio: mockEnderecos,
                paramDuplicado: null,
            });
        });

        /**
         * Consulta por CEP:
         * Retorna HTTP 200 com os endereços encontrados pelo CEP.
         */

        it('deve retornar status 200 ao buscar endereços por CEP', async () => {

            // [ARRANGE]
            req.query = { cep: '13170-000' };

            const mockEnderecos = [
                { id_endereco: 1, cep: '13170-000' },
            ];

            vi.mocked(mockService.selecionaByCep)
                .mockResolvedValueOnce(mockEnderecos as any);

            // [ACT]
            await controller.selecionarTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaByCep)
                .toHaveBeenCalledWith('13170-000');

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                enderecosCep: mockEnderecos,
                paramDuplicado: null,
            });
        });

        /**
         * Consulta por ID da pessoa:
         * Retorna HTTP 200 com os endereços vinculados à pessoa.
         */

        it('deve retornar status 200 ao buscar endereços por ID da pessoa', async () => {

            // [ARRANGE]
            req.query = { id_pessoa: '2' };

            const mockEnderecos = [
                { id_endereco: 1, id_pessoa: 2 },
            ];

            vi.mocked(mockService.selecionaByPessoa)
                .mockResolvedValueOnce(mockEnderecos as any);

            // [ACT]
            await controller.selecionarTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaByPessoa).toHaveBeenCalledWith(2);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                enderecoPessoa: mockEnderecos,
                paramDuplicado: null,
            });
        });

        /**
         * Prioridade dos parâmetros:
         * Quando mais de um parâmetro é informado, o ID tem prioridade.
         */

        it('deve priorizar o ID quando mais de um parâmetro for informado', async () => {

            // [ARRANGE]
            req.query = {
                id: '1',
                municipio: 'Sumaré',
            };

            const mockEndereco = [
                { id_endereco: 1, municipio: 'Sumaré' },
            ];

            vi.mocked(mockService.selecionaById)
                .mockResolvedValueOnce(mockEndereco as any);

            // [ACT]
            await controller.selecionarTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaById).toHaveBeenCalledWith(1);
            expect(mockService.selecionaByMunicipio).not.toHaveBeenCalled();

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                enderecoId: mockEndereco,
                paramDuplicado:
                    'Mais de um parâmetro informado, prioridade: ID > MUNICIPIO > CEP > ID_PESSOA',
            });
        });

        /**
         * Tratamento de exceção:
         * Retorna HTTP 500 quando o Service lança uma instância de Error.
         */

        it('deve retornar status 500 se o serviço lançar um Error', async () => {

            // [ARRANGE]
            vi.mocked(mockService.selecionarTodos)
                .mockRejectedValueOnce(new Error('Erro de conexão'));

            // [ACT]
            await controller.selecionarTodos(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ocorreu um erro no servidor',
                errorMessage: 'Erro de conexão',
            });
        });

        /**
         * Tratamento de erro desconhecido:
         * Retorna HTTP 500 com uma mensagem de fallback.
         */

        it('deve retornar status 500 se o serviço lançar um erro desconhecido', async () => {

            // [ARRANGE]
            vi.mocked(mockService.selecionarTodos)
                .mockRejectedValueOnce('Erro genérico');

            // [ACT]
            await controller.selecionarTodos(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ocorreu um erro no servidor',
                errorMessage: 'Erro Desconhecido',
            });
        });
    });

    /**
     * Testes do método criar(req, res):
     * Endpoint POST /enderecos - Cadastra um novo endereço.
     */

    describe('criar', () => {

        /**
         * Caminho feliz:
         * Recebe os dados do endereço, repassa ao Service
         * e retorna HTTP 201 (Created).
         */

        it('deve criar um endereço e retornar status 201 com os dados', async () => {

            // [ARRANGE]
            req.body = {
                rua: 'Rua das Flores',
                numero: '100',
                bairro: 'Centro',
                municipio: 'Sumaré',
                cep: '13170-000',
                uf: 'SP',
                id_pessoa: 1,
            };

            const mockCriado = {
                id_endereco: 1,
                ...req.body,
            };

            vi.mocked(mockService.criar)
                .mockResolvedValueOnce(mockCriado as any);

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.criar).toHaveBeenCalledWith({
                rua: 'Rua das Flores',
                numero: '100',
                bairro: 'Centro',
                municipio: 'Sumaré',
                cep: '13170-000',
                uf: 'SP',
                id_pessoa: 1,
            });

            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Endereço criado com sucesso',
                novo: mockCriado,
            });
        });

        /**
         * Validação dos dados:
         * Retorna HTTP 400 quando a rua não é informada.
         */

        it('deve retornar status 400 quando a rua não for informada', async () => {

            // [ARRANGE]
            req.body = {
                numero: '100',
                bairro: 'Centro',
                municipio: 'Sumaré',
                cep: '13170-000',
                uf: 'SP',
                id_pessoa: 1,
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.criar).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: 'A rua é obrigatória',
            });
        });

        /**
         * Validação do ID da pessoa:
         * Retorna HTTP 400 quando o ID é inválido.
         */

        it('deve retornar status 400 quando o ID da pessoa for inválido', async () => {

            // [ARRANGE]
            req.body = {
                rua: 'Rua das Flores',
                numero: '100',
                bairro: 'Centro',
                municipio: 'Sumaré',
                cep: '13170-000',
                uf: 'SP',
                id_pessoa: 0,
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.criar).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: 'ID da pessoa inválido',
            });
        });

        /**
         * Tratamento de exceção:
         * Retorna HTTP 400 quando o Service lança uma instância de Error.
         */

        it('deve retornar status 400 se ocorrer um Error ao criar', async () => {

            // [ARRANGE]
            req.body = {
                rua: 'Rua das Flores',
                numero: '100',
                bairro: 'Centro',
                municipio: 'Sumaré',
                cep: '13170-000',
                uf: 'SP',
                id_pessoa: 1,
            };

            vi.mocked(mockService.criar)
                .mockRejectedValueOnce(new Error('Falha ao cadastrar endereço'));

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Falha ao cadastrar endereço',
            });
        });

        /**
         * Tratamento de erro desconhecido:
         * Retorna HTTP 500 quando o erro não é uma instância de Error.
         */

        it('deve retornar status 500 se ocorrer um erro desconhecido ao criar', async () => {

            // [ARRANGE]
            req.body = {
                rua: 'Rua das Flores',
                numero: '100',
                bairro: 'Centro',
                municipio: 'Sumaré',
                cep: '13170-000',
                uf: 'SP',
                id_pessoa: 1,
            };

            vi.mocked(mockService.criar)
                .mockRejectedValueOnce('Erro desconhecido');

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ocorreu um erro no servidor',
            });
        });
    });

    /**
     * Testes do método editar(req, res):
     * Endpoint PUT /enderecos?id=X - Atualiza um endereço existente.
     */

    describe('editar', () => {

        /**
         * Caminho feliz:
         * Recebe o ID pela query e os dados pelo body,
         * repassa os parâmetros ao Service e retorna HTTP 200.
         */

        it('deve editar um endereço e retornar status 200 com o resultado', async () => {

            // [ARRANGE]
            req.query = { id: '1' };

            req.body = {
                rua: 'Rua Nova',
                numero: '200',
                bairro: 'Jardim',
                municipio: 'Sumaré',
                cep: '13170-000',
                uf: 'SP',
                id_pessoa: 1,
            };

            const mockAlteracao = { affectedRows: 1 };

            vi.mocked(mockService.editar)
                .mockResolvedValueOnce(mockAlteracao as any);

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.editar).toHaveBeenCalledWith(1, {
                rua: 'Rua Nova',
                numero: '200',
                bairro: 'Jardim',
                municipio: 'Sumaré',
                cep: '13170-000',
                uf: 'SP',
                id_pessoa: 1,
            });

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Endereço alterado com sucesso',
                alterado: mockAlteracao,
            });
        });

        /**
         * Validação do ID:
         * Retorna HTTP 400 quando o ID do endereço é inválido.
         */

        it('deve retornar status 400 quando o ID do endereço for inválido', async () => {

            // [ARRANGE]
            req.query = { id: '0' };

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.editar).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: 'ID do endereço inválido',
            });
        });

        /**
         * Validação dos dados:
         * Retorna HTTP 400 quando a rua não é informada.
         */

        it('deve retornar status 400 quando a rua não for informada', async () => {

            // [ARRANGE]
            req.query = { id: '1' };

            req.body = {
                numero: '200',
                bairro: 'Jardim',
                municipio: 'Sumaré',
                cep: '13170-000',
                uf: 'SP',
                id_pessoa: 1,
            };

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.editar).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: 'A rua é obrigatória',
            });
        });

        /**
         * Tratamento de exceção:
         * Retorna HTTP 400 quando o Service lança uma instância de Error.
         */

        it('deve retornar status 400 se ocorrer um Error ao editar', async () => {

            // [ARRANGE]
            req.query = { id: '1' };

            req.body = {
                rua: 'Rua Nova',
                numero: '200',
                bairro: 'Jardim',
                municipio: 'Sumaré',
                cep: '13170-000',
                uf: 'SP',
                id_pessoa: 1,
            };

            vi.mocked(mockService.editar)
                .mockRejectedValueOnce(new Error('Falha na atualização'));

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Falha na atualização',
            });
        });

        /**
         * Tratamento de erro desconhecido:
         * Retorna HTTP 500 quando ocorre um erro que não é instância de Error.
         */

        it('deve retornar status 500 se ocorrer um erro desconhecido ao editar', async () => {

            // [ARRANGE]
            req.query = { id: '1' };

            req.body = {
                rua: 'Rua Nova',
                numero: '200',
                bairro: 'Jardim',
                municipio: 'Sumaré',
                cep: '13170-000',
                uf: 'SP',
                id_pessoa: 1,
            };

            vi.mocked(mockService.editar)
                .mockRejectedValueOnce(null);

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ocorreu um erro no servidor',
            });
        });
    });
});
