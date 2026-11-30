
import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
    afterEach,
} from "vitest";

import { PessoaController } from "../../src/controllers/pessoa.controller";
import { PessoaService } from "../../src/services/pessoa.service";
import { Request, Response } from "express";

// Mocks das dependências externas
const mocks = vi.hoisted(() => ({
    findByUsername: vi.fn(),
    hash: vi.fn(),
}));

vi.mock("../../src/repository/LoginRepository", () => ({
    LoginRepository: class {
        findByUsername = mocks.findByUsername;
    },
}));

vi.mock("../../src/utils/JwtService", () => ({
    JwtService: class {},
}));

vi.mock("bcryptjs", () => ({
    default: {
        hash: mocks.hash,
    },
}));

describe("PessoaController", () => {
    let controller: PessoaController;
    let mockService: PessoaService;
    let req: Partial<Request>;
    let res: Partial<Response>;

    beforeEach(() => {
        vi.clearAllMocks();

        mocks.findByUsername.mockResolvedValue(null);
        mocks.hash.mockResolvedValue("senha_hash");

        mockService = {
            selecionaId: vi.fn(),
            selecionaNome: vi.fn(),
            selecionaTodosClientes: vi.fn(),
            selecionaTodaOrganizacao: vi.fn(),
            selecionaTodos: vi.fn(),
            criar: vi.fn(),
            editar: vi.fn(),
        } as unknown as PessoaService;

        controller = new PessoaController(mockService);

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
        vi.spyOn(console, "log").mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    // ==========================================
    // TESTES DO MÉTODO SELECIONATODOS
    // ==========================================

    describe("selecionaTodos", () => {
        it("deve retornar todas as pessoas", async () => {
            // [ARRANGE]
            const pessoas = [
                { id_pessoa: 1, nome: "Maria" },
                { id_pessoa: 2, nome: "João" },
            ];

            mockService.selecionaTodos = vi.fn().mockResolvedValue(pessoas);

            // [ACT]
            await controller.selecionaTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaTodos).toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({ pessoas });
        });

        it("deve retornar uma pessoa pelo ID", async () => {
            // [ARRANGE]
            req.query = { id: "1" };

            const pessoaId = [{ id_pessoa: 1, nome: "Maria" }];

            mockService.selecionaId = vi.fn().mockResolvedValue(pessoaId);

            // [ACT]
            await controller.selecionaTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaId).toHaveBeenCalledWith(1);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                pessoaId,
                paramDuplicado: null,
            });
        });

        it("deve retornar status 404 quando a pessoa pelo ID não for encontrada", async () => {
            // [ARRANGE]
            req.query = { id: "1" };

            mockService.selecionaId = vi.fn().mockResolvedValue([]);

            // [ACT]
            await controller.selecionaTodos(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({
                message: "Pessoa não localizada",
            });
        });

        it("deve retornar pessoas pelo nome", async () => {
            // [ARRANGE]
            req.query = { nome: "Maria" };

            const pessoaNome = [{ id_pessoa: 1, nome: "Maria" }];

            mockService.selecionaNome = vi.fn().mockResolvedValue(pessoaNome);

            // [ACT]
            await controller.selecionaTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaNome).toHaveBeenCalledWith("Maria");
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                pessoaNome,
                paramDuplicado: null,
            });
        });

        it("deve retornar status 404 quando não encontrar pessoa pelo nome", async () => {
            // [ARRANGE]
            req.query = { nome: "Pessoa inexistente" };

            mockService.selecionaNome = vi.fn().mockResolvedValue([]);

            // [ACT]
            await controller.selecionaTodos(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({
                message: "Pessoa não localizada",
            });
        });

        it("deve retornar todos os clientes quando o tipo for CLIENTE", async () => {
            // [ARRANGE]
            req.query = { tipo: "CLIENTE" };

            const clientes = [{ id_pessoa: 1, nome: "Maria" }];

            mockService.selecionaTodosClientes =
                vi.fn().mockResolvedValue(clientes);

            // [ACT]
            await controller.selecionaTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaTodosClientes).toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({ clientes });
        });

        it("deve retornar todas as organizações quando o tipo for ORGANIZACAO", async () => {
            // [ARRANGE]
            req.query = { tipo: "ORGANIZACAO" };

            const funcionarios = [
                { id_pessoa: 2, nome: "Empresa" },
            ];

            mockService.selecionaTodaOrganizacao =
                vi.fn().mockResolvedValue(funcionarios);

            // [ACT]
            await controller.selecionaTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaTodaOrganizacao).toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({ funcionarios });
        });

        it("deve retornar status 400 quando o tipo for inválido", async () => {
            // [ARRANGE]
            req.query = { tipo: "INVALIDO" };

            // [ACT]
            await controller.selecionaTodos(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Tipo inválido",
            });
        });

        it("deve informar quando mais de um parâmetro for enviado", async () => {
            // [ARRANGE]
            req.query = {
                id: "1",
                nome: "Maria",
            };

            const pessoaId = [{ id_pessoa: 1, nome: "Maria" }];

            mockService.selecionaId = vi.fn().mockResolvedValue(pessoaId);

            // [ACT]
            await controller.selecionaTodos(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.selecionaId).toHaveBeenCalledWith(1);
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                pessoaId,
                paramDuplicado:
                    "Mais de um parâmetro informado, prioridade: ID > NOME > TIPO",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro", async () => {
            // [ARRANGE]
            mockService.selecionaTodos = vi.fn().mockRejectedValue(
                new Error("Erro ao buscar pessoas")
            );

            // [ACT]
            await controller.selecionaTodos(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro ao buscar pessoas",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro desconhecido", async () => {
            // [ARRANGE]
            mockService.selecionaTodos = vi.fn().mockRejectedValue(
                "Erro desconhecido"
            );

            // [ACT]
            await controller.selecionaTodos(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro desconhecido",
            });
        });
    });

    // ==========================================
    // TESTES DO MÉTODO CRIAR
    // ==========================================

    describe("criar", () => {
        it("deve criar um cliente com sucesso", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Maria",
                tipo: "CLIENTE",
                email: "maria@email.com",
                telefone: "11999999999",
                username: "maria123",
                password: "12345678",
                data_nascimento: "2000-05-10",
            };

            const novo = { id_pessoa: 1, nome: "Maria" };

            mockService.criar = vi.fn().mockResolvedValue(novo);

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(mocks.findByUsername).toHaveBeenCalledWith("maria123");
            expect(mocks.hash).toHaveBeenCalledWith(
                "12345678",
                expect.any(Number)
            );

            expect(mockService.criar).toHaveBeenCalledWith(
                "Maria",
                "CLIENTE",
                expect.objectContaining({
                    email: "maria@email.com",
                    telefone: "11999999999",
                    username: "maria123",
                    data_nascimento: "2000-05-10",
                    password_hash: "senha_hash",
                })
            );

            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith({
                message: "Pessoa criada com sucesso",
                data: novo,
            });
        });

        it("deve criar uma organização com sucesso", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Empresa Teste",
                tipo: "ORGANIZACAO",
                email: "empresa@email.com",
                telefone: "11999999999",
                username: "empresa123",
                password: "12345678",
                cpf: "12345678901",
                data_criacao: "2020-05-10",
                id_area_atuacao: 1,
            };

            const novo = {
                id_pessoa: 2,
                nome: "Empresa Teste",
            };

            mockService.criar = vi.fn().mockResolvedValue(novo);

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.criar).toHaveBeenCalledWith(
                "Empresa Teste",
                "ORGANIZACAO",
                expect.objectContaining({
                    email: "empresa@email.com",
                    telefone: "11999999999",
                    username: "empresa123",
                    cpf: "12345678901",
                    data_criacao: "2020-05-10",
                    id_area_atuacao: 1,
                    password_hash: "senha_hash",
                })
            );

            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith({
                message: "Pessoa criada com sucesso",
                data: novo,
            });
        });

        it("deve retornar status 400 quando o nome for inválido", async () => {
            // [ARRANGE]
            req.body = {
                nome: "",
                tipo: "CLIENTE",
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Nome inválido",
            });
        });

        it("deve retornar status 400 quando o tipo for inválido", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Maria",
                tipo: "INVALIDO",
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Tipo inválido",
            });
        });

        it("deve retornar status 400 quando o e-mail não for informado", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Maria",
                tipo: "CLIENTE",
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "E-mail é obrigatório",
            });
        });

        it("deve retornar status 400 quando o e-mail for inválido", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Maria",
                tipo: "CLIENTE",
                email: "email-invalido",
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "E-mail inválido",
            });
        });

        it("deve retornar status 400 quando o telefone for inválido", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Maria",
                tipo: "CLIENTE",
                email: "maria@email.com",
                telefone: "123",
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Telefone inválido",
            });
        });

        it("deve retornar status 400 quando o username for inválido", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Maria",
                tipo: "CLIENTE",
                email: "maria@email.com",
                username: "",
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Username inválido",
            });
        });

        it("deve retornar status 400 quando a senha for inválida", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Maria",
                tipo: "CLIENTE",
                email: "maria@email.com",
                username: "maria123",
                password: "",
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Senha inválida",
            });
        });

        it("deve retornar status 400 quando a senha tiver menos de 8 caracteres", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Maria",
                tipo: "CLIENTE",
                email: "maria@email.com",
                username: "maria123",
                password: "1234567",
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "A senha deve ter ao menos 8 caracteres",
            });
        });

        it("deve retornar status 409 quando o username já existir", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Maria",
                tipo: "CLIENTE",
                email: "maria@email.com",
                username: "maria123",
                password: "12345678",
            };

            mocks.findByUsername.mockResolvedValue({
                id_login: 1,
                username: "maria123",
            });

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(409);
            expect(res.json).toHaveBeenCalledWith({
                message: "Username já existe",
            });
        });

        it("deve retornar status 400 quando a data de nascimento do cliente for inválida", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Maria",
                tipo: "CLIENTE",
                email: "maria@email.com",
                username: "maria123",
                password: "12345678",
                data_nascimento: "data-invalida",
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Data de nascimento inválida",
            });
        });

        it("deve retornar status 400 quando a organização não informar CPF ou CNPJ", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Empresa",
                tipo: "ORGANIZACAO",
                email: "empresa@email.com",
                username: "empresa123",
                password: "12345678",
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "CPF ou CNPJ é obrigatório",
            });
        });

        it("deve retornar status 400 quando o CPF da organização for inválido", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Empresa",
                tipo: "ORGANIZACAO",
                email: "empresa@email.com",
                username: "empresa123",
                password: "12345678",
                cpf: "123",
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "CPF deve conter 11 números",
            });
        });

        it("deve retornar status 400 quando o CNPJ da organização for inválido", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Empresa",
                tipo: "ORGANIZACAO",
                email: "empresa@email.com",
                username: "empresa123",
                password: "12345678",
                cnpj: "123",
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "CNPJ deve conter 14 caracteres, entre letras e números",
            });
        });

        it("deve retornar status 400 quando a organização não informar telefone", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Empresa",
                tipo: "ORGANIZACAO",
                email: "empresa@email.com",
                username: "empresa123",
                password: "12345678",
                cpf: "12345678901",
                data_criacao: "2020-05-10",
                id_area_atuacao: 1,
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Telefone é obrigatório para organizações",
            });
        });

        it("deve retornar status 400 quando a data de criação da organização for inválida", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Empresa",
                tipo: "ORGANIZACAO",
                email: "empresa@email.com",
                telefone: "11999999999",
                username: "empresa123",
                password: "12345678",
                cpf: "12345678901",
                data_criacao: "data-invalida",
                id_area_atuacao: 1,
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Data de criação é obrigatória",
            });
        });

        it("deve retornar status 400 quando a organização não informar área de atuação", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Empresa",
                tipo: "ORGANIZACAO",
                email: "empresa@email.com",
                telefone: "11999999999",
                username: "empresa123",
                password: "12345678",
                cpf: "12345678901",
                data_criacao: "2020-05-10",
            };

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Área de atuação é obrigatória",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro ao criar pessoa", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Maria",
                tipo: "CLIENTE",
                email: "maria@email.com",
                username: "maria123",
                password: "12345678",
                data_nascimento: "2000-05-10",
            };

            mockService.criar = vi.fn().mockRejectedValue(
                new Error("Erro ao criar pessoa")
            );

            // [ACT]
            await controller.criar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro ao criar pessoa",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro desconhecido ao criar pessoa", async () => {
            // [ARRANGE]
            req.body = {
                nome: "Maria",
                tipo: "CLIENTE",
                email: "maria@email.com",
                username: "maria123",
                password: "12345678",
                data_nascimento: "2000-05-10",
            };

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
        it("deve editar uma pessoa com sucesso", async () => {
            // [ARRANGE]
            req.query = { id: "1" };

            req.body = {
                nome: "Maria Atualizada",
                email: "maria@email.com",
            };

            mockService.editar = vi.fn().mockResolvedValue(undefined);

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(mockService.editar).toHaveBeenCalledWith(
                1,
                "Maria Atualizada",
                { email: "maria@email.com" }
            );

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                message: "Pessoa atualizada com sucesso",
            });
        });

        it("deve retornar status 400 quando o ID for inválido", async () => {
            // [ARRANGE]
            req.query = { id: "abc" };

            req.body = {
                nome: "Maria",
            };

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Id inválido",
            });
        });

        it("deve retornar status 400 quando o nome não for informado", async () => {
            // [ARRANGE]
            req.query = { id: "1" };

            req.body = {
                nome: "",
            };

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Nome é obrigatório",
            });
        });

        it("deve retornar status 400 quando a data de nascimento for inválida", async () => {
            // [ARRANGE]
            req.query = { id: "1" };

            req.body = {
                nome: "Maria",
                data_nascimento: "data-invalida",
            };

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Data de nascimento inválida",
            });
        });

        it("deve retornar status 400 quando informar CPF e CNPJ ao mesmo tempo", async () => {
            // [ARRANGE]
            req.query = { id: "1" };

            req.body = {
                nome: "Empresa",
                cpf: "12345678901",
                cnpj: "12345678901234",
                data_criacao: "2020-05-10",
                id_area_atuacao: 1,
            };

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Informe apenas CPF ou CNPJ",
            });
        });

        it("deve retornar status 400 quando o CPF for inválido", async () => {
            // [ARRANGE]
            req.query = { id: "1" };

            req.body = {
                nome: "Empresa",
                cpf: "123",
                data_criacao: "2020-05-10",
                id_area_atuacao: 1,
            };

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "CPF deve conter 11 números",
            });
        });

        it("deve retornar status 400 quando o CNPJ for inválido", async () => {
            // [ARRANGE]
            req.query = { id: "1" };

            req.body = {
                nome: "Empresa",
                cnpj: "123",
                data_criacao: "2020-05-10",
                id_area_atuacao: 1,
            };

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "CNPJ deve conter 14 caracteres, entre letras e números",
            });
        });

        it("deve retornar status 400 quando a data de criação for inválida", async () => {
            // [ARRANGE]
            req.query = { id: "1" };

            req.body = {
                nome: "Empresa",
                cpf: "12345678901",
                data_criacao: "data-invalida",
                id_area_atuacao: 1,
            };

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Data de criação inválida",
            });
        });

        it("deve retornar status 400 quando a área de atuação não for informada", async () => {
            // [ARRANGE]
            req.query = { id: "1" };

            req.body = {
                nome: "Empresa",
                cpf: "12345678901",
                data_criacao: "2020-05-10",
            };

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({
                message: "Área de atuação é obrigatória",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro do tipo Error", async () => {
            // [ARRANGE]
            req.query = { id: "1" };

            req.body = {
                nome: "Maria",
            };

            mockService.editar = vi.fn().mockRejectedValue(
                new Error("Erro ao editar pessoa")
            );

            // [ACT]
            await controller.editar(req as Request, res as Response);

            // [ASSERT]
            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({
                message: "Ocorreu um erro no servidor",
                errorMessage: "Erro ao editar pessoa",
            });
        });

        it("deve retornar status 500 quando ocorrer um erro desconhecido", async () => {
            // [ARRANGE]
            req.query = { id: "1" };

            req.body = {
                nome: "Maria",
            };

            mockService.editar = vi.fn().mockRejectedValue(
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
});
