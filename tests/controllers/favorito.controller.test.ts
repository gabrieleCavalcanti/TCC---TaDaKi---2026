
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { FavoritoController } from '../../src/controllers/favorito.controller';

import { FavoritoService } from '../../src/services/favoritos.service';

import { Request, Response } from 'express';

/**
 * Suíte de testes unitários para a classe FavoritoController.
 *
 * Testa a camada HTTP (Controller) do padrão MVC/Clean Architecture,
 * garantindo que as requisições (Request) sejam processadas corretamente,
 * os parâmetros sejam repassados ao Service e os status HTTP e payloads
 * (Response) estejam em conformidade tanto em fluxos de sucesso
 * quanto em fluxos de falha e exceção.
 */

describe('FavoritoController', () => {

    let mockService: InstanceType<typeof FavoritoService>;
    let controller: FavoritoController;
    let req: Partial<Request>;
    let res: Partial<Response>;

    /**
     * Configura o cenário inicial antes de cada teste:
     * 1. Cria o mock da camada de serviço.
     * 2. Instancia o controller injetando o mockService.
     * 3. Cria objetos simulados de Request e Response.
     * 4. Suprime console.error durante os testes de erro.
     */

    beforeEach(() => {

        mockService = {
            selecionaId: vi.fn(),
            selecionaIdCliente: vi.fn(),
            selecionaIdOrg: vi.fn(),
            selecionaTodos: vi.fn(),
            criar: vi.fn(),
            deletar: vi.fn(),
        } as unknown as FavoritoService;

        controller = new FavoritoController(mockService);

        req = {
            body: {},
            query: {},
            params: {},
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
     * Testes do método buscarFavorito(req, res):
     * Endpoint GET /favoritos - Busca favoritos por ID,
     * ID do cliente, ID da organização ou todos os favoritos.
     */

    describe('buscarFavorito', () => {

        /**
         * Caminho feliz:
         * Retorna HTTP 200 com todos os favoritos cadastrados.
         */

        it('deve retornar status 200 com a lista de favoritos', async () => {

            // [ARRANGE]
            const mockFavoritos = [
                {
                    id_favorito: 1,
                    id_cliente: 1,
                    id_organizacao: 2,
                },
            ];

            vi.mocked(mockService.selecionaTodos)
                .mockResolvedValueOnce(mockFavoritos as any);

            // [ACT]
            await controller.buscarFavorito(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaTodos).toHaveBeenCalledTimes(1);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                resultadoSelecionaTodos: mockFavoritos,
            });
        });

        /**
         * Consulta por ID do favorito:
         * Retorna HTTP 200 com o favorito correspondente.
         */

        it('deve retornar status 200 ao buscar favorito por ID', async () => {

            // [ARRANGE]
            req.query = { id: '1' };

            const mockFavorito = [
                {
                    id_favorito: 1,
                    id_cliente: 1,
                    id_organizacao: 2,
                },
            ];

            vi.mocked(mockService.selecionaId)
                .mockResolvedValueOnce(mockFavorito as any);

            // [ACT]
            await controller.buscarFavorito(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaId).toHaveBeenCalledWith(1);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                favorito: mockFavorito,
            });
        });

        /**
         * Validação do ID:
         * Retorna HTTP 400 quando o ID do favorito é inválido.
         */

        it('deve retornar status 400 quando o ID do favorito for inválido', async () => {

            // [ARRANGE]
            req.query = { id: '0' };

            // [ACT]
            await controller.buscarFavorito(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaId).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: 'ID do favorito inválido',
            });
        });

        /**
         * Favorito não encontrado:
         * Retorna HTTP 404 quando o Service não encontra o registro.
         */

        it('deve retornar status 404 quando o favorito não for encontrado', async () => {

            // [ARRANGE]
            req.query = { id: '99' };

            vi.mocked(mockService.selecionaId)
                .mockResolvedValueOnce([]);

            // [ACT]
            await controller.buscarFavorito(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaId).toHaveBeenCalledWith(99);
            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Favorito não encontrado',
            });
        });

        /**
         * Consulta por ID do cliente:
         * Retorna HTTP 200 com os favoritos vinculados ao cliente.
         */

        it('deve retornar status 200 ao buscar favoritos por ID do cliente', async () => {

            // [ARRANGE]
            req.query = { id_cliente: '1' };

            const mockFavoritos = [
                {
                    id_favorito: 1,
                    id_cliente: 1,
                    id_organizacao: 2,
                },
            ];

            vi.mocked(mockService.selecionaIdCliente)
                .mockResolvedValueOnce(mockFavoritos as any);

            // [ACT]
            await controller.buscarFavorito(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaIdCliente).toHaveBeenCalledWith(1);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                favoritos: mockFavoritos,
            });
        });

        /**
         * Validação do ID do cliente:
         * Retorna HTTP 400 quando o ID é inválido.
         */

        it('deve retornar status 400 quando o ID do cliente for inválido', async () => {

            // [ARRANGE]
            req.query = { id_cliente: '0' };

            // [ACT]
            await controller.buscarFavorito(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaIdCliente).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: 'ID do cliente inválido',
            });
        });

        /**
         * Consulta por ID da organização:
         * Retorna HTTP 200 com os favoritos vinculados à organização.
         */

        it('deve retornar status 200 ao buscar favoritos por ID da organização', async () => {

            // [ARRANGE]
            req.query = { id_organizacao: '2' };

            const mockFavoritos = [
                {
                    id_favorito: 1,
                    id_cliente: 1,
                    id_organizacao: 2,
                },
            ];

            vi.mocked(mockService.selecionaIdOrg)
                .mockResolvedValueOnce(mockFavoritos as any);

            // [ACT]
            await controller.buscarFavorito(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaIdOrg).toHaveBeenCalledWith(2);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                favoritos: mockFavoritos,
            });
        });

        /**
         * Validação do ID da organização:
         * Retorna HTTP 400 quando o ID é inválido.
         */

        it('deve retornar status 400 quando o ID da organização for inválido', async () => {

            // [ARRANGE]
            req.query = { id_organizacao: '0' };

            // [ACT]
            await controller.buscarFavorito(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaIdOrg).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: 'ID da organização inválido',
            });
        });

        /**
         * Tratamento de exceção:
         * Retorna HTTP 500 quando o Service lança uma instância de Error.
         */

        it('deve retornar status 500 se o serviço lançar um Error', async () => {

            // [ARRANGE]
            vi.mocked(mockService.selecionaTodos)
                .mockRejectedValueOnce(new Error('Erro de conexão'));

            // [ACT]
            await controller.buscarFavorito(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ocorreu um erro no servidor',
                errorMessage: 'Erro de conexão',
            });
        });

        /**
         * Tratamento de erro desconhecido:
         * Retorna HTTP 500 com mensagem de fallback.
         */

        it('deve retornar status 500 se o serviço lançar um erro desconhecido', async () => {

            // [ARRANGE]
            vi.mocked(mockService.selecionaTodos)
                .mockRejectedValueOnce('Erro genérico');

            // [ACT]
            await controller.buscarFavorito(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ocorreu um erro no servidor',
                errorMessage: 'Erro desconhecido',
            });
        });
    });

    /**
     * Testes do método criar(req, res):
     * Endpoint POST /favoritos - Cadastra um novo favorito.
     */

    describe('criar', () => {

        /**
         * Caminho feliz:
         * Valida os IDs, verifica se a organização já está favoritada
         * e retorna HTTP 201 com o registro criado.
         */

        it('deve criar um favorito e retornar status 201 com os dados', async () => {

            // [ARRANGE]
            req.body = {
                id_cliente: 1,
                id_organizacao: 2,
            };

            const mockCriado = {
                id_favorito: 1,
                id_cliente: 1,
                id_organizacao: 2,
            };

            vi.mocked(mockService.selecionaIdCliente)
                .mockResolvedValueOnce([] as any);

            vi.mocked(mockService.selecionaIdOrg)
                .mockResolvedValueOnce([] as any);

            vi.mocked(mockService.criar)
                .mockResolvedValueOnce(mockCriado as any);

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaIdCliente).toHaveBeenCalledWith(1);
            expect(mockService.selecionaIdOrg).toHaveBeenCalledWith(2);

            expect(mockService.criar).toHaveBeenCalledWith(1, 2);

            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Organização favoritada com sucesso!',
                novoRegistro: mockCriado,
            });
        });

        /**
         * Validação dos IDs:
         * Retorna HTTP 400 quando os IDs informados são inválidos.
         */

        it('deve retornar status 400 quando os IDs forem inválidos', async () => {

            // [ARRANGE]
            req.body = {
                id_cliente: 0,
                id_organizacao: 2,
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaIdCliente).not.toHaveBeenCalled();
            expect(mockService.selecionaIdOrg).not.toHaveBeenCalled();
            expect(mockService.criar).not.toHaveBeenCalled();

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Digite IDs válidos',
            });
        });

        /**
         * Favorito duplicado:
         * Retorna HTTP 409 quando a organização já está nos favoritos do cliente.
         */

        it('deve retornar status 409 quando a organização já estiver favoritada', async () => {

            // [ARRANGE]
            req.body = {
                id_cliente: 1,
                id_organizacao: 2,
            };

            const mockFavoritos = [
                {
                    id_favorito: 1,
                    id_cliente: 1,
                    id_organizacao: 2,
                },
            ];

            vi.mocked(mockService.selecionaIdCliente)
                .mockResolvedValueOnce(mockFavoritos as any);

            vi.mocked(mockService.selecionaIdOrg)
                .mockResolvedValueOnce([] as any);

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.criar).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(409);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Esta organização já está nos favoritos',
            });
        });

        /**
         * Tratamento de exceção:
         * Retorna HTTP 500 quando o Service lança uma instância de Error.
         */

        it('deve retornar status 500 se ocorrer um Error ao criar', async () => {

            // [ARRANGE]
            req.body = {
                id_cliente: 1,
                id_organizacao: 2,
            };

            vi.mocked(mockService.selecionaIdCliente)
                .mockRejectedValueOnce(new Error('Falha ao consultar favoritos'));

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ocorreu um erro no servidor',
                errorMessage: 'Falha ao consultar favoritos',
            });
        });

        /**
         * Tratamento de erro desconhecido:
         * Retorna HTTP 500 quando ocorre um erro que não é instância de Error.
         */

        it('deve retornar status 500 se ocorrer um erro desconhecido ao criar', async () => {

            // [ARRANGE]
            req.body = {
                id_cliente: 1,
                id_organizacao: 2,
            };

            vi.mocked(mockService.selecionaIdCliente)
                .mockRejectedValueOnce('Erro genérico');

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ocorreu um erro no servidor',
                errorMessage: 'Erro desconhecido',
            });
        });
    });

    /**
     * Testes do método deletar(req, res):
     * Endpoint DELETE /favoritos/:id_favorito - Exclui um favorito.
     */

    describe('deletar', () => {

        /**
         * Caminho feliz:
         * Busca o favorito, verifica sua existência e realiza a exclusão.
         */

        it('deve excluir um favorito e retornar status 200 com o resultado', async () => {

            // [ARRANGE]
            req.params = { id_favorito: '1' };

            const mockFavorito = [
                {
                    id_favorito: 1,
                    id_cliente: 1,
                    id_organizacao: 2,
                },
            ];

            const mockDeletado = { affectedRows: 1 };

            vi.mocked(mockService.selecionaId)
                .mockResolvedValueOnce(mockFavorito as any);

            vi.mocked(mockService.deletar)
                .mockResolvedValueOnce(mockDeletado as any);

            // [ACT]
            await controller.deletar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaId).toHaveBeenCalledWith(1);
            expect(mockService.deletar).toHaveBeenCalledWith(1);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Favorito excluído com sucesso!',
                deletado: mockDeletado,
            });
        });

        /**
         * Validação do ID:
         * Retorna HTTP 400 quando o ID do favorito é inválido.
         */

        it('deve retornar status 400 quando o ID do favorito for inválido', async () => {

            // [ARRANGE]
            req.params = { id_favorito: '0' };

            // [ACT]
            await controller.deletar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaId).not.toHaveBeenCalled();
            expect(mockService.deletar).not.toHaveBeenCalled();

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: 'ID do favorito inválido',
            });
        });

        /**
         * Favorito não encontrado:
         * Retorna HTTP 404 quando não existe registro com o ID informado.
         */

        it('deve retornar status 404 quando o favorito não for encontrado', async () => {

            // [ARRANGE]
            req.params = { id_favorito: '99' };

            vi.mocked(mockService.selecionaId)
                .mockResolvedValueOnce([]);

            // [ACT]
            await controller.deletar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaId).toHaveBeenCalledWith(99);
            expect(mockService.deletar).not.toHaveBeenCalled();

            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Não há dados com o ID pesquisado',
            });
        });

        /**
         * Tratamento de exceção:
         * Retorna HTTP 500 quando o Service lança uma instância de Error.
         */

        it('deve retornar status 500 se ocorrer um Error ao deletar', async () => {

            // [ARRANGE]
            req.params = { id_favorito: '1' };

            vi.mocked(mockService.selecionaId)
                .mockRejectedValueOnce(new Error('Falha ao consultar favorito'));

            // [ACT]
            await controller.deletar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ocorreu um erro no servidor',
                errorMessage: 'Falha ao consultar favorito',
            });
        });

        /**
         * Tratamento de erro desconhecido:
         * Retorna HTTP 500 quando ocorre um erro que não é instância de Error.
         */

        it('deve retornar status 500 se ocorrer um erro desconhecido ao deletar', async () => {

            // [ARRANGE]
            req.params = { id_favorito: '1' };

            vi.mocked(mockService.selecionaId)
                .mockRejectedValueOnce(null);

            // [ACT]
            await controller.deletar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: 'Ocorreu um erro no servidor',
                errorMessage: 'Erro desconhecido',
            });
        });
    });
});
