
import { describe, it, expect, vi, beforeEach } from "vitest";
import { PessoaRepository } from "../../src/repository/pessoa.repository";
import { db } from "../../src/database/connection.database";

// Mock da conexão com o banco de dados
vi.mock("../../src/database/connection.database", () => ({
    db: {
        execute: vi.fn(),
        getConnection: vi.fn(),
    },
}));

const mockExecute = vi.mocked((db as any).execute);
const mockGetConnection = vi.mocked((db as any).getConnection);

describe("PessoaRepository", () => {
    let repository: PessoaRepository;
    let mockConnection: any;

    beforeEach(() => {
        vi.clearAllMocks();

        repository = new PessoaRepository();

        // Mock da conexão e das operações de transação
        mockConnection = {
            execute: vi.fn(),
            beginTransaction: vi.fn().mockResolvedValue(undefined),
            commit: vi.fn().mockResolvedValue(undefined),
            rollback: vi.fn().mockResolvedValue(undefined),
            release: vi.fn(),
        };

        mockGetConnection.mockResolvedValue(mockConnection);
    });

    // TESTE: buscar todas as pessoas
    it("deve retornar todas as pessoas", async () => {
        // [ARRANGE]
        const pessoas = [
            { id_pessoa: 1, nome: "Maria", tipo: "CLIENTE" },
            { id_pessoa: 2, nome: "Empresa A", tipo: "ORGANIZACAO" },
        ];

        mockExecute.mockResolvedValueOnce([pessoas, []] as any);

        // [ACT]
        const resultado = await repository.findAll();

        // [ASSERT]
        expect(resultado).toEqual(pessoas);

        expect(mockExecute).toHaveBeenCalledWith(
            "SELECT * FROM pessoas;",
        );
    });

    // TESTE: buscar pessoa pelo ID
    it("deve buscar uma pessoa pelo ID", async () => {
        // [ARRANGE]
        const idPessoa = 1;

        const pessoas = [
            {
                id_pessoa: idPessoa,
                nome: "Maria",
                tipo: "CLIENTE",
                id_cliente: 1,
            },
        ];

        mockExecute.mockResolvedValueOnce([pessoas, []] as any);

        // [ACT]
        const resultado = await repository.findId(idPessoa);

        // [ASSERT]
        expect(resultado).toEqual(pessoas);

        expect(mockExecute).toHaveBeenCalledWith(
            expect.stringContaining("WHERE p.id_pessoa = ?;"),
            [idPessoa],
        );
    });

    // TESTE: buscar pessoa por ID inexistente
    it("deve retornar uma lista vazia quando a pessoa não for encontrada pelo ID", async () => {
        // [ARRANGE]
        const idPessoa = 999;

        mockExecute.mockResolvedValueOnce([[], []] as any);

        // [ACT]
        const resultado = await repository.findId(idPessoa);

        // [ASSERT]
        expect(resultado).toEqual([]);
    });

    // TESTE: buscar pessoa pelo nome
    it("deve buscar uma pessoa pelo nome", async () => {
        // [ARRANGE]
        const nomePessoa = "Maria";

        const pessoas = [
            {
                id_pessoa: 1,
                nome: nomePessoa,
                tipo: "CLIENTE",
            },
        ];

        mockExecute.mockResolvedValueOnce([pessoas, []] as any);

        // [ACT]
        const resultado = await repository.findNome(nomePessoa);

        // [ASSERT]
        expect(resultado).toEqual(pessoas);

        expect(mockExecute).toHaveBeenCalledWith(
            "SELECT * FROM pessoas WHERE nome=?;",
            [nomePessoa],
        );
    });

    // TESTE: buscar pessoa por nome inexistente
    it("deve retornar uma lista vazia quando o nome não for encontrado", async () => {
        // [ARRANGE]
        const nomePessoa = "Nome inexistente";

        mockExecute.mockResolvedValueOnce([[], []] as any);

        // [ACT]
        const resultado = await repository.findNome(nomePessoa);

        // [ASSERT]
        expect(resultado).toEqual([]);
    });

    // TESTE: cadastrar pessoa do tipo CLIENTE
    it("deve cadastrar uma pessoa do tipo CLIENTE com sucesso", async () => {
        // [ARRANGE]
        const dados = {
            Nome: "Maria",
            Tipo: "CLIENTE",
        } as any;

        const infoExtra = {
            data_nascimento: new Date("2000-05-10"),
            username: "maria",
            password_hash: "hash_senha",
            telefone: "19999999999",
            email: "maria@email.com",
        };

        mockConnection.execute
            .mockResolvedValueOnce([{ insertId: 1 }, []]) // INSERT pessoa
            .mockResolvedValueOnce([{}, []]) // INSERT cliente
            .mockResolvedValueOnce([{}, []]) // INSERT login
            .mockResolvedValueOnce([{}, []]); // INSERT contato

        // [ACT]
        const resultado = await repository.create(dados, infoExtra);

        // [ASSERT]
        expect(resultado).toBeUndefined();

        expect(mockGetConnection).toHaveBeenCalled();
        expect(mockConnection.beginTransaction).toHaveBeenCalled();

        expect(mockConnection.execute).toHaveBeenCalledTimes(4);

        expect(mockConnection.execute).toHaveBeenCalledWith(
            expect.stringContaining("INSERT INTO pessoas"),
            ["Maria", "CLIENTE"],
        );

        expect(mockConnection.execute).toHaveBeenCalledWith(
            expect.stringContaining("INSERT INTO clientes"),
            [infoExtra.data_nascimento, 1],
        );

        expect(mockConnection.commit).toHaveBeenCalled();
        expect(mockConnection.release).toHaveBeenCalled();
    });

    // TESTE: cadastrar pessoa do tipo ORGANIZACAO
    it("deve cadastrar uma pessoa do tipo ORGANIZACAO com sucesso", async () => {
        // [ARRANGE]
        const dados = {
            Nome: "Empresa A",
            Tipo: "ORGANIZACAO",
        } as any;

        const infoExtra = {
            cpf: "12345678900",
            cnpj: "12345678000199",
            data_criacao: new Date("2020-01-01"),
            id_area_atuacao: 1,
            username: "empresa",
            password_hash: "hash_senha",
            telefone: "19999999999",
            email: "empresa@email.com",
        };

        mockConnection.execute
            .mockResolvedValueOnce([{ insertId: 2 }, []]) // INSERT pessoa
            .mockResolvedValueOnce([{}, []]) // INSERT organização
            .mockResolvedValueOnce([{}, []]) // INSERT login
            .mockResolvedValueOnce([{}, []]); // INSERT contato

        // [ACT]
        const resultado = await repository.create(dados, infoExtra);

        // [ASSERT]
        expect(resultado).toBeUndefined();

        expect(mockConnection.execute).toHaveBeenCalledTimes(4);

        expect(mockConnection.execute).toHaveBeenCalledWith(
            expect.stringContaining("INSERT INTO organizacao"),
            [
                infoExtra.cpf,
                infoExtra.cnpj.toUpperCase(),
                infoExtra.data_criacao,
                2,
                infoExtra.id_area_atuacao,
            ],
        );

        expect(mockConnection.commit).toHaveBeenCalled();
        expect(mockConnection.release).toHaveBeenCalled();
    });

    // TESTE: cadastrar pessoa sem tipo
    it("deve lançar erro quando o tipo da pessoa não for informado", async () => {
        // [ARRANGE]
        const dados = {
            Nome: "Maria",
            Tipo: "",
        } as any;

        const infoExtra = {};

        // [ACT] e [ASSERT]
        await expect(
            repository.create(dados, infoExtra),
        ).rejects.toThrow("Tipo é obrigatório");

        expect(mockConnection.beginTransaction).toHaveBeenCalled();
        expect(mockConnection.rollback).toHaveBeenCalled();
        expect(mockConnection.commit).not.toHaveBeenCalled();
        expect(mockConnection.release).toHaveBeenCalled();
    });

    // TESTE: cadastrar pessoa com tipo inválido
    it("deve lançar erro quando o tipo da pessoa for inválido", async () => {
        // [ARRANGE]
        const dados = {
            Nome: "Maria",
            Tipo: "FORNECEDOR",
        } as any;

        const infoExtra = {};

        // [ACT] e [ASSERT]
        await expect(
            repository.create(dados, infoExtra),
        ).rejects.toThrow("Tipo inválido");

        expect(mockConnection.rollback).toHaveBeenCalled();
        expect(mockConnection.commit).not.toHaveBeenCalled();
        expect(mockConnection.release).toHaveBeenCalled();
    });

    // TESTE: erro durante o cadastro
    it("deve realizar rollback quando ocorrer erro durante o cadastro", async () => {
        // [ARRANGE]
        const dados = {
            Nome: "Maria",
            Tipo: "CLIENTE",
        } as any;

        const infoExtra = {
            data_nascimento: new Date("2000-05-10"),
            username: "maria",
            password_hash: "hash_senha",
            telefone: "19999999999",
            email: "maria@email.com",
        };

        mockConnection.execute.mockRejectedValueOnce(
            new Error("Erro ao cadastrar pessoa"),
        );

        // [ACT] e [ASSERT]
        await expect(
            repository.create(dados, infoExtra),
        ).rejects.toThrow("Erro ao cadastrar pessoa");

        expect(mockConnection.rollback).toHaveBeenCalled();
        expect(mockConnection.commit).not.toHaveBeenCalled();
        expect(mockConnection.release).toHaveBeenCalled();
    });

    // TESTE: atualizar pessoa do tipo CLIENTE
    it("deve atualizar uma pessoa do tipo CLIENTE com sucesso", async () => {
        // [ARRANGE]
        const dados = {
            Id: 1,
            Nome: "Maria Atualizada",
        } as any;

        const infoExtra = {
            data_nascimento: new Date("2001-06-15"),
        };

        mockConnection.execute
            .mockResolvedValueOnce([[{ tipo: "CLIENTE" }], []]) // Busca pessoa
            .mockResolvedValueOnce([{}, []]) // Atualiza pessoa
            .mockResolvedValueOnce([{}, []]); // Atualiza cliente

        // [ACT]
        const resultado = await repository.update(dados, infoExtra);

        // [ASSERT]
        expect(resultado).toBeUndefined();

        expect(mockConnection.execute).toHaveBeenCalledTimes(3);

        expect(mockConnection.execute).toHaveBeenCalledWith(
            "UPDATE pessoas SET nome = ? WHERE id_pessoa = ?;",
            ["Maria Atualizada", 1],
        );

        expect(mockConnection.execute).toHaveBeenCalledWith(
            expect.stringContaining("UPDATE clientes"),
            [infoExtra.data_nascimento, 1],
        );

        expect(mockConnection.commit).toHaveBeenCalled();
        expect(mockConnection.release).toHaveBeenCalled();
    });

    // TESTE: atualizar pessoa do tipo ORGANIZACAO
    it("deve atualizar uma pessoa do tipo ORGANIZACAO com sucesso", async () => {
        // [ARRANGE]
        const dados = {
            Id: 2,
            Nome: "Empresa Atualizada",
        } as any;

        const infoExtra = {
            cpf: "12345678900",
            cnpj: "12345678000199",
            data_criacao: new Date("2020-01-01"),
            id_area_atuacao: 2,
        };

        mockConnection.execute
            .mockResolvedValueOnce([[{ tipo: "ORGANIZACAO" }], []]) // Busca pessoa
            .mockResolvedValueOnce([{}, []]) // Atualiza pessoa
            .mockResolvedValueOnce([{}, []]); // Atualiza organização

        // [ACT]
        const resultado = await repository.update(dados, infoExtra);

        // [ASSERT]
        expect(resultado).toBeUndefined();

        expect(mockConnection.execute).toHaveBeenCalledTimes(3);

        expect(mockConnection.execute).toHaveBeenCalledWith(
            expect.stringContaining("UPDATE organizacao"),
            [
                infoExtra.cpf,
                infoExtra.cnpj,
                infoExtra.data_criacao,
                infoExtra.id_area_atuacao,
                2,
            ],
        );

        expect(mockConnection.commit).toHaveBeenCalled();
        expect(mockConnection.release).toHaveBeenCalled();
    });

    // TESTE: atualizar pessoa sem ID
    it("deve lançar erro quando o ID da pessoa não for informado", async () => {
        // [ARRANGE]
        const dados = {
            Nome: "Maria",
        } as any;

        const infoExtra = {};

        // [ACT] e [ASSERT]
        await expect(
            repository.update(dados, infoExtra),
        ).rejects.toThrow("Id é obrigatório");

        expect(mockConnection.rollback).toHaveBeenCalled();
        expect(mockConnection.commit).not.toHaveBeenCalled();
        expect(mockConnection.release).toHaveBeenCalled();
    });

    // TESTE: atualizar pessoa inexistente
    it("deve lançar erro quando a pessoa não for encontrada", async () => {
        // [ARRANGE]
        const dados = {
            Id: 999,
            Nome: "Maria",
        } as any;

        const infoExtra = {};

        mockConnection.execute.mockResolvedValueOnce([[], []]);

        // [ACT] e [ASSERT]
        await expect(
            repository.update(dados, infoExtra),
        ).rejects.toThrow("Pessoa não encontrada");

        expect(mockConnection.rollback).toHaveBeenCalled();
        expect(mockConnection.commit).not.toHaveBeenCalled();
        expect(mockConnection.release).toHaveBeenCalled();
    });

    // TESTE: erro durante a atualização
    it("deve realizar rollback quando ocorrer erro durante a atualização", async () => {
        // [ARRANGE]
        const dados = {
            Id: 1,
            Nome: "Maria Atualizada",
        } as any;

        const infoExtra = {
            data_nascimento: new Date("2001-06-15"),
        };

        mockConnection.execute
            .mockResolvedValueOnce([[{ tipo: "CLIENTE" }], []])
            .mockRejectedValueOnce(
                new Error("Erro ao atualizar pessoa"),
            );

        // [ACT] e [ASSERT]
        await expect(
            repository.update(dados, infoExtra),
        ).rejects.toThrow("Erro ao atualizar pessoa");

        expect(mockConnection.rollback).toHaveBeenCalled();
        expect(mockConnection.commit).not.toHaveBeenCalled();
        expect(mockConnection.release).toHaveBeenCalled();
    });

    // TESTE: buscar todos os clientes
    it("deve retornar todos os clientes", async () => {
        // [ARRANGE]
        const clientes = [
            { id_pessoa: 1, nome: "Maria", tipo: "CLIENTE" },
            { id_pessoa: 2, nome: "João", tipo: "CLIENTE" },
        ];

        mockExecute.mockResolvedValueOnce([clientes, []] as any);

        // [ACT]
        const resultado = await repository.findClientes();

        // [ASSERT]
        expect(resultado).toEqual(clientes);

        expect(mockExecute).toHaveBeenCalledWith(
            "SELECT * FROM vw_pessoas_clientes;",
        );
    });

    // TESTE: buscar todas as organizações
    it("deve retornar todas as organizações", async () => {
        // [ARRANGE]
        const organizacoes = [
            { id_pessoa: 3, nome: "Empresa A", tipo: "ORGANIZACAO" },
            { id_pessoa: 4, nome: "Empresa B", tipo: "ORGANIZACAO" },
        ];

        mockExecute.mockResolvedValueOnce([organizacoes, []] as any);

        // [ACT]
        const resultado = await repository.findOrganizacao();

        // [ASSERT]
        expect(resultado).toEqual(organizacoes);

        expect(mockExecute).toHaveBeenCalledWith(
            "SELECT * FROM vw_pessoas_organizacao;",
        );
    });
});
