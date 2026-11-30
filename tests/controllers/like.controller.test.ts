
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { LikeController } from "../../src/controllers/like.controller";
import { LikeService } from "../../src/services/like.service";
import { Request, Response } from "express";

describe("LikeController", () => {
    let controller: LikeController;
    let mockService: LikeService;
    let req: Partial<Request>;
    let res: Partial<Response>;

    beforeEach(() => {
        mockService = {
            toggle: vi.fn(),
            verificarLike: vi.fn(),
            selecionaByPost: vi.fn(),
            selecionaByClient: vi.fn(),
            contarLikes: vi.fn(),
        } as unknown as LikeService;

        controller = new LikeController(mockService);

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
    // TESTES DO MÉTODO TOGGLE
    // ==========================================

    describe("toggle", () => {
        it("deve curtir um post com sucesso", async () => {
            // [ARRANGE]
            req.body = { id_post: 1 };
            (req as any).user = { id_login: 2 };

            mockService.toggle = vi.fn().mockResolvedValue({
                curtiu: true,
                totalLikes: 10,
            });

            // [ACT]
            await controller.toggle(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.toggle).toHaveBeenCalledWith(1, 2);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                message: "Post curtido com sucesso",
                curtiu: true,
                totalLikes: 10,
            });
        });

        it("deve remover a curtida de um post com sucesso", async () => {
            // [ARRANGE]
            req.body = { id_post: 1 };
            (req as any).user = { id_login: 2 };

            mockService.toggle = vi.fn().mockResolvedValue({
                curtiu: false,
                totalLikes: 9,
            });

            // [ACT]
            await controller.toggle(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.toggle).toHaveBeenCalledWith(1, 2);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                message: "Curtida removida com sucesso",
                curtiu: false,
                totalLikes: 9,
            });
        });

        it("deve retornar status 400 quando o ID do post for inválido", async () => {
            // [ARRANGE]
            req.body = { id_post: 0 };
            (req as any).user = { id_login: 2 };

            // [ACT]
            await controller.toggle(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "ID do post inválido",
            });
        });

        it("deve retornar status 401 quando o usuário não estiver autenticado", async () => {
            // [ARRANGE]
            req.body = { id_post: 1 };

            // [ACT]
            await controller.toggle(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith({
                message: "Usuário não autenticado",
            });
        });

        it("deve retornar status 400 quando ocorrer um erro do tipo Error", async () => {
            // [ARRANGE]
            req.body = { id_post: 1 };
            (req as any).user = { id_login: 2 };

            mockService.toggle = vi.fn().mockRejectedValue(
                new Error("Erro ao curtir post")
            );

            // [ACT]
            await controller.toggle(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Erro ao curtir post",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro desconhecido", async () => {
            // [ARRANGE]
            req.body = { id_post: 1 };
            (req as any).user = { id_login: 2 };

            mockService.toggle = vi.fn().mockRejectedValue("Erro desconhecido");

            // [ACT]
            await controller.toggle(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
            });
        });
    });

    // ==========================================
    // TESTES DO MÉTODO VERIFICARLIKE
    // ==========================================

    describe("verificarLike", () => {
        it("deve verificar se o usuário curtiu o post", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };
            (req as any).user = { id_login: 2 };

            mockService.verificarLike = vi.fn().mockResolvedValue(true);

            // [ACT]
            await controller.verificarLike(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.verificarLike).toHaveBeenCalledWith(1, 2);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                curtiu: true,
            });
        });

        it("deve retornar status 400 quando o ID do post for inválido", async () => {
            // [ARRANGE]
            req.query = { id_post: "0" };
            (req as any).user = { id_login: 2 };

            // [ACT]
            await controller.verificarLike(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "ID do post inválido",
            });
        });

        it("deve retornar status 401 quando o usuário não estiver autenticado", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            // [ACT]
            await controller.verificarLike(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith({
                message: "Usuário não autenticado",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };
            (req as any).user = { id_login: 2 };

            mockService.verificarLike = vi.fn().mockRejectedValue(
                new Error("Erro ao verificar curtida")
            );

            // [ACT]
            await controller.verificarLike(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
            });
        });
    });

    // ==========================================
    // TESTES DO MÉTODO SELECIONABYPOST
    // ==========================================

    describe("selecionaByPost", () => {
        it("deve retornar as curtidas de um post", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            const likes = [
                { id_post: 1, id_pessoa: 2 },
                { id_post: 1, id_pessoa: 3 },
            ];

            mockService.selecionaByPost = vi.fn().mockResolvedValue(likes);

            // [ACT]
            await controller.selecionaByPost(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaByPost).toHaveBeenCalledWith(1);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({ likes });
        });

        it("deve retornar status 400 quando o ID do post for inválido", async () => {
            // [ARRANGE]
            req.query = { id_post: "0" };

            // [ACT]
            await controller.selecionaByPost(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "ID do post inválido",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            mockService.selecionaByPost = vi.fn().mockRejectedValue(
                new Error("Erro ao buscar curtidas")
            );

            // [ACT]
            await controller.selecionaByPost(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
            });
        });
    });

    // ==========================================
    // TESTES DO MÉTODO MEUSLIKES
    // ==========================================

    describe("meusLikes", () => {
        it("deve retornar as curtidas do usuário autenticado", async () => {
            // [ARRANGE]
            (req as any).user = { id_login: 2 };

            const likes = [
                { id_post: 1, id_pessoa: 2 },
                { id_post: 3, id_pessoa: 2 },
            ];

            mockService.selecionaByClient = vi.fn().mockResolvedValue(likes);

            // [ACT]
            await controller.meusLikes(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaByClient).toHaveBeenCalledWith(2);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({ likes });
        });

        it("deve retornar status 401 quando o usuário não estiver autenticado", async () => {
            // [ARRANGE]
            // Usuário não informado.

            // [ACT]
            await controller.meusLikes(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith({
                message: "Usuário não autenticado",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro", async () => {
            // [ARRANGE]
            (req as any).user = { id_login: 2 };

            mockService.selecionaByClient = vi.fn().mockRejectedValue(
                new Error("Erro ao buscar curtidas do usuário")
            );

            // [ACT]
            await controller.meusLikes(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
            });
        });
    });

    // ==========================================
    // TESTES DO MÉTODO CONTARLIKES
    // ==========================================

    describe("contarLikes", () => {
        it("deve retornar a quantidade de curtidas de um post", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            mockService.contarLikes = vi.fn().mockResolvedValue(10);

            // [ACT]
            await controller.contarLikes(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.contarLikes).toHaveBeenCalledWith(1);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({ total: 10 });
        });

        it("deve retornar status 400 quando o ID do post for inválido", async () => {
            // [ARRANGE]
            req.query = { id_post: "0" };

            // [ACT]
            await controller.contarLikes(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "ID do post inválido",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro", async () => {
            // [ARRANGE]
            req.query = { id_post: "1" };

            mockService.contarLikes = vi.fn().mockRejectedValue(
                new Error("Erro ao contar curtidas")
            );

            // [ACT]
            await controller.contarLikes(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
            });
        });
    });
});
