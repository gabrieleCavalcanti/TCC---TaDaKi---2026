
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { PostController } from "../../src/controllers/post.controller";
import { PostService } from "../../src/services/post.service";
import { Request, Response } from "express";

describe("PostController", () => {
    let controller: PostController;
    let mockService: PostService;
    let req: Partial<Request>;
    let res: Partial<Response>;

    beforeEach(() => {
        mockService = {
            selecionarTodos: vi.fn(),
            selecionaArquivadosByOrganizacao: vi.fn(),
            criar: vi.fn(),
            selecionaById: vi.fn(),
            editar: vi.fn(),
            arquivar: vi.fn(),
            desarquivar: vi.fn(),
            selecionaByCategoria: vi.fn(),
            selecionaByOrganizacao: vi.fn(),
        } as unknown as PostService;

        controller = new PostController(mockService);

        req = {
            body: {},
            query: {},
            params: {},
        };

        res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis(),
        };

        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    // ==========================================
    // TESTES DO MÉTODO SELECIONARTODOS
    // ==========================================

    describe("selecionarTodos", () => {
        it("deve retornar todos os posts com sucesso", async () => {
            // [ARRANGE]
            const posts = [
                { id_post: 1, titulo: "Post 1" },
                { id_post: 2, titulo: "Post 2" },
            ];

            mockService.selecionarTodos = vi.fn().mockResolvedValue(posts);

            // [ACT]
            await controller.selecionarTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionarTodos).toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({ posts });
        });

        it("deve retornar status 500 quando ocorrer um erro do tipo Error", async () => {
            // [ARRANGE]
            mockService.selecionarTodos = vi.fn().mockRejectedValue(
                new Error("Erro ao buscar posts")
            );

            // [ACT]
            await controller.selecionarTodos(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro ao buscar posts",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro desconhecido", async () => {
            // [ARRANGE]
            mockService.selecionarTodos = vi.fn().mockRejectedValue(
                "Erro desconhecido"
            );

            // [ACT]
            await controller.selecionarTodos(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro desconhecido",
            });
        });
    });

    // ==========================================
    // TESTES DO MÉTODO SELECIONAARQUIVADOSBYORGANIZACAO
    // ==========================================

    describe("selecionaArquivadosByOrganizacao", () => {
        it("deve retornar os posts arquivados de uma organização", async () => {
            // [ARRANGE]
            req.query = { id_organizacao: "1" };

            const posts = [
                { id_post: 1, titulo: "Post arquivado" },
            ];

            mockService.selecionaArquivadosByOrganizacao =
                vi.fn().mockResolvedValue(posts);

            // [ACT]
            await controller.selecionaArquivadosByOrganizacao(
                req as Request,
                res as Response
            );

            // [ASSERT]
            expect(
                mockService.selecionaArquivadosByOrganizacao
            ).toHaveBeenCalledWith(1);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({ posts });
        });

        it("deve retornar status 400 quando o ID da organização for inválido", async () => {
            // [ARRANGE]
            req.query = { id_organizacao: "0" };

            // [ACT]
            await controller.selecionaArquivadosByOrganizacao(
                req as Request,
                res as Response
            );

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "ID da organização inválido",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro", async () => {
            // [ARRANGE]
            req.query = { id_organizacao: "1" };

            mockService.selecionaArquivadosByOrganizacao =
                vi.fn().mockRejectedValue(new Error("Erro ao buscar posts"));

            // [ACT]
            await controller.selecionaArquivadosByOrganizacao(
                req as Request,
                res as Response
            );

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Erro ao buscar posts arquivados",
            });
        });
    });

    // ==========================================
    // TESTES DO MÉTODO CRIAR
    // ==========================================

    describe("criar", () => {
        it("deve criar um post com sucesso", async () => {
            // [ARRANGE]
            req.body = {
                titulo: "Novo post",
                descricao: "Descrição do post",
                id_categoria: 1,
                id_organizacao: 2,
            };

            (req as any).file = {
                filename: "imagem.png",
            };

            const novo = { id_post: 1, titulo: "Novo post" };

            mockService.criar = vi.fn().mockResolvedValue(novo);

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.criar).toHaveBeenCalledWith(
                "imagem.png",
                "Novo post",
                "Descrição do post",
                1,
                2
            );

            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith({
                message: "Post criado com sucesso",
                novo,
                imagem: "imagem.png",
                status: "PUBLICADO",
            });
        });

        it("deve retornar status 400 quando o título não for informado", async () => {
            // [ARRANGE]
            req.body = {
                titulo: "",
                id_categoria: 1,
                id_organizacao: 2,
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "O título do post é obrigatório",
            });
        });

        it("deve retornar status 400 quando o ID da categoria for inválido", async () => {
            // [ARRANGE]
            req.body = {
                titulo: "Novo post",
                id_categoria: 0,
                id_organizacao: 2,
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "ID da categoria inválido",
            });
        });

        it("deve retornar status 400 quando o ID da organização for inválido", async () => {
            // [ARRANGE]
            req.body = {
                titulo: "Novo post",
                id_categoria: 1,
                id_organizacao: 0,
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "ID da organização inválido",
            });
        });

        it("deve retornar status 400 quando a imagem não for enviada", async () => {
            // [ARRANGE]
            req.body = {
                titulo: "Novo post",
                id_categoria: 1,
                id_organizacao: 2,
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "A imagem do post é obrigatória",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro do tipo Error", async () => {
            // [ARRANGE]
            req.body = {
                titulo: "Novo post",
                descricao: "Descrição",
                id_categoria: 1,
                id_organizacao: 2,
            };

            (req as any).file = { filename: "imagem.png" };

            mockService.criar = vi.fn().mockRejectedValue(
                new Error("Erro ao criar post")
            );

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro ao criar post",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro desconhecido", async () => {
            // [ARRANGE]
            req.body = {
                titulo: "Novo post",
                id_categoria: 1,
                id_organizacao: 2,
            };

            (req as any).file = { filename: "imagem.png" };

            mockService.criar = vi.fn().mockRejectedValue(
                "Erro desconhecido"
            );

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro desconhecido",
            });
        });
    });

    // ==========================================
    // TESTES DO MÉTODO EDITAR
    // ==========================================

    describe("editar", () => {
        it("deve editar um post com sucesso", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            req.body = {
                titulo: "Post alterado",
                descricao: "Nova descrição",
                id_categoria: 2,
                id_organizacao: 3,
            };

            const postExistente = [
                { id_post: 1, vincularImagem: "imagem-antiga.png" },
            ];

            const alterado = { id_post: 1, titulo: "Post alterado" };

            mockService.selecionaById = vi.fn().mockResolvedValue(postExistente);
            mockService.editar = vi.fn().mockResolvedValue(alterado);

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaById).toHaveBeenCalledWith(1);

            expect(mockService.editar).toHaveBeenCalledWith(
                1,
                "imagem-antiga.png",
                "Post alterado",
                "Nova descrição",
                2,
                3
            );

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                message: "Post alterado com sucesso",
                alterado,
                imagem: "imagem-antiga.png",
            });
        });

        it("deve editar o post utilizando uma nova imagem quando enviada", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            req.body = {
                titulo: "Post alterado",
                descricao: "Nova descrição",
                id_categoria: 2,
                id_organizacao: 3,
            };

            (req as any).file = { filename: "nova-imagem.png" };

            mockService.selecionaById = vi.fn().mockResolvedValue([
                { id_post: 1, vincularImagem: "imagem-antiga.png" },
            ]);

            mockService.editar = vi.fn().mockResolvedValue({
                id_post: 1,
                titulo: "Post alterado",
            });

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.editar).toHaveBeenCalledWith(
                1,
                "nova-imagem.png",
                "Post alterado",
                "Nova descrição",
                2,
                3
            );

            expect(res.status).toHaveBeenCalledWith(200);
        });

        it("deve retornar status 400 quando o ID do post for inválido", async () => {
            // [ARRANGE]
            req.query = { id_post: "0" };

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "ID do post inválido",
            });
        });

        it("deve retornar status 404 quando o post não for encontrado", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            mockService.selecionaById = vi.fn().mockResolvedValue([]);

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({
                message: "Post não encontrado",
            });
        });

        it("deve retornar status 400 quando o título não for informado", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };
            req.body = {
                titulo: "",
                id_categoria: 1,
                id_organizacao: 2,
            };

            mockService.selecionaById = vi.fn().mockResolvedValue([
                { id_post: 1, vincularImagem: "imagem.png" },
            ]);

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "O título do post é obrigatório",
            });
        });

        it("deve retornar status 400 quando o ID da categoria for inválido", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };
            req.body = {
                titulo: "Post alterado",
                id_categoria: 0,
                id_organizacao: 2,
            };

            mockService.selecionaById = vi.fn().mockResolvedValue([
                { id_post: 1, vincularImagem: "imagem.png" },
            ]);

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "ID da categoria inválido",
            });
        });

        it("deve retornar status 400 quando o ID da organização for inválido", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };
            req.body = {
                titulo: "Post alterado",
                id_categoria: 1,
                id_organizacao: 0,
            };

            mockService.selecionaById = vi.fn().mockResolvedValue([
                { id_post: 1, vincularImagem: "imagem.png" },
            ]);

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "ID da organização inválido",
            });
        });

        it("deve retornar status 400 quando ocorrer um erro do tipo Error", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            mockService.selecionaById = vi.fn().mockRejectedValue(
                new Error("Erro ao editar post")
            );

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Erro ao editar post",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro desconhecido", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            mockService.selecionaById = vi.fn().mockRejectedValue(
                "Erro desconhecido"
            );

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro desconhecido",
            });
        });
    });

    // ==========================================
    // TESTES DO MÉTODO ARQUIVAR
    // ==========================================

    describe("arquivar", () => {
        it("deve arquivar um post com sucesso", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            mockService.arquivar = vi.fn().mockResolvedValue(undefined);

            // [ACT]
            await controller.arquivar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.arquivar).toHaveBeenCalledWith(1);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                message: "Post arquivado com sucesso",
                id_post: 1,
                status: "ARQUIVADO",
            });
        });

        it("deve retornar status 400 quando o ID do post for inválido", async () => {
            // [ARRANGE]
            req.query = { id_post: "0" };

            // [ACT]
            await controller.arquivar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "ID do post inválido",
            });
        });

        it("deve retornar status 400 quando ocorrer um erro do tipo Error", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            mockService.arquivar = vi.fn().mockRejectedValue(
                new Error("Erro ao arquivar post")
            );

            // [ACT]
            await controller.arquivar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Erro ao arquivar post",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro desconhecido", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            mockService.arquivar = vi.fn().mockRejectedValue(
                "Erro desconhecido"
            );

            // [ACT]
            await controller.arquivar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
            });
        });
    });

    // ==========================================
    // TESTES DO MÉTODO DESARQUIVAR
    // ==========================================

    describe("desarquivar", () => {
        it("deve desarquivar uma publicação com sucesso", async () => {
            // [ARRANGE]
            req.query = {
                id_post: "1",
                id_organizacao: "2",
            };

            mockService.desarquivar = vi.fn().mockResolvedValue({
                affectedRows: 1,
            });

            // [ACT]
            await controller.desarquivar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.desarquivar).toHaveBeenCalledWith(1, 2);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                message: "Publicação desarquivada com sucesso!",
                status: "PUBLICADO",
            });
        });

        it("deve retornar status 400 quando os IDs forem inválidos", async () => {
            // [ARRANGE]
            req.query = {
                id_post: "0",
                id_organizacao: "2",
            };

            // [ACT]
            await controller.desarquivar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "IDs inválidos.",
            });
        });

        it("deve retornar status 404 quando a publicação arquivada não for encontrada", async () => {
            // [ARRANGE]
            req.query = {
                id_post: "1",
                id_organizacao: "2",
            };

            mockService.desarquivar = vi.fn().mockResolvedValue({
                affectedRows: 0,
            });

            // [ACT]
            await controller.desarquivar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({
                message: "Publicação arquivada não encontrada.",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro", async () => {
            // [ARRANGE]
            req.query = {
                id_post: "1",
                id_organizacao: "2",
            };

            mockService.desarquivar = vi.fn().mockRejectedValue(
                new Error("Erro ao desarquivar")
            );

            // [ACT]
            await controller.desarquivar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Erro ao desarquivar publicação.",
            });
        });
    });

    // ==========================================
    // TESTES DO MÉTODO SELECIONABYID
    // ==========================================

    describe("selecionaById", () => {
        it("deve retornar um post pelo ID", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            const post = [
                { id_post: 1, titulo: "Post encontrado" },
            ];

            mockService.selecionaById = vi.fn().mockResolvedValue(post);

            // [ACT]
            await controller.selecionaById(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaById).toHaveBeenCalledWith(1);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({ post });
        });

        it("deve retornar status 400 quando o ID do post for inválido", async () => {
            // [ARRANGE]
            req.query = { id_post: "0" };

            // [ACT]
            await controller.selecionaById(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "O ID do post deve ser um número válido",
            });
        });

        it("deve retornar status 404 quando o post não for encontrado", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            mockService.selecionaById = vi.fn().mockResolvedValue([]);

            // [ACT]
            await controller.selecionaById(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({
                message: "Post não encontrado",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro do tipo Error", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            mockService.selecionaById = vi.fn().mockRejectedValue(
                new Error("Erro ao buscar post")
            );

            // [ACT]
            await controller.selecionaById(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro ao buscar post",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro desconhecido", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            mockService.selecionaById = vi.fn().mockRejectedValue(
                "Erro desconhecido"
            );

            // [ACT]
            await controller.selecionaById(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro desconhecido",
            });
        });
    });

    // ==========================================
    // TESTES DO MÉTODO SELECIONABYCATEGORIA
    // ==========================================

    describe("selecionaByCategoria", () => {
        it("deve retornar os posts de uma categoria", async () => {
            // [ARRANGE]
            req.query = { id_categoria: "1" };

            const posts = [
                { id_post: 1, titulo: "Post da categoria" },
            ];

            mockService.selecionaByCategoria = vi.fn().mockResolvedValue(posts);

            // [ACT]
            await controller.selecionaByCategoria(
                req as Request,
                res as Response
            );

            // [ASSERT]
            expect(mockService.selecionaByCategoria).toHaveBeenCalledWith(1);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({ posts });
        });

        it("deve retornar status 400 quando o ID da categoria for inválido", async () => {
            // [ARRANGE]
            req.query = { id_categoria: "0" };

            // [ACT]
            await controller.selecionaByCategoria(
                req as Request,
                res as Response
            );

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "ID da categoria inválido",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro do tipo Error", async () => {
            // [ARRANGE]
            req.query = { id_categoria: "1" };

            mockService.selecionaByCategoria = vi.fn().mockRejectedValue(
                new Error("Erro ao buscar posts da categoria")
            );

            // [ACT]
            await controller.selecionaByCategoria(
                req as Request,
                res as Response
            );

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro ao buscar posts da categoria",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro desconhecido", async () => {
            // [ARRANGE]
            req.query = { id_categoria: "1" };

            mockService.selecionaByCategoria = vi.fn().mockRejectedValue(
                "Erro desconhecido"
            );

            // [ACT]
            await controller.selecionaByCategoria(
                req as Request,
                res as Response
            );

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro desconhecido",
            });
        });
    });

    // ==========================================
    // TESTES DO MÉTODO SELECIONABYORGANIZACAO
    // ==========================================

    describe("selecionaByOrganizacao", () => {
        it("deve retornar os posts de uma organização", async () => {
            // [ARRANGE]
            req.query = { id_organizacao: "1" };

            const posts = [
                { id_post: 1, titulo: "Post da organização" },
            ];

            mockService.selecionaByOrganizacao = vi.fn().mockResolvedValue(posts);

            // [ACT]
            await controller.selecionaByOrganizacao(
                req as Request,
                res as Response
            );

            // [ASSERT]
            expect(mockService.selecionaByOrganizacao).toHaveBeenCalledWith(1);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({ posts });
        });

        it("deve retornar status 400 quando o ID da organização for inválido", async () => {
            // [ARRANGE]
            req.query = { id_organizacao: "0" };

            // [ACT]
            await controller.selecionaByOrganizacao(
                req as Request,
                res as Response
            );

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "ID da organização inválido",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro do tipo Error", async () => {
            // [ARRANGE]
            req.query = { id_organizacao: "1" };

            mockService.selecionaByOrganizacao = vi.fn().mockRejectedValue(
                new Error("Erro ao buscar posts da organização")
            );

            // [ACT]
            await controller.selecionaByOrganizacao(
                req as Request,
                res as Response
            );

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro ao buscar posts da organização",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro desconhecido", async () => {
            // [ARRANGE]
            req.query = { id_organizacao: "1" };

            mockService.selecionaByOrganizacao = vi.fn().mockRejectedValue(
                "Erro desconhecido"
            );

            // [ACT]
            await controller.selecionaByOrganizacao(
                req as Request,
                res as Response
            );

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro desconhecido",
            });
        });
    });
});
