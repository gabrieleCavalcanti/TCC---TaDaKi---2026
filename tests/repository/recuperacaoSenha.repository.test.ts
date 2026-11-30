
import { describe, it, expect, vi, beforeEach } from "vitest";
import { RecuperacaoSenhaRepository } from "../../src/repository/recuperacaoSenha.repository";
import { db } from "../../src/database/connection.database";

// Mock da conexão com o banco de dados
vi.mock("../../src/database/connection.database", () => ({
    db: {
        execute: vi.fn(),
    },
}));

const mockExecute = vi.mocked((db as any).execute);

describe("RecuperacaoSenhaRepository", () => {
    let repository: RecuperacaoSenhaRepository;

    beforeEach(() => {
        vi.clearAllMocks();
        repository = new RecuperacaoSenhaRepository();
    });

    // TESTE: criar recuperação de senha
    it("deve criar uma recuperação de senha", async () => {
        // [ARRANGE]
        const idPessoaLogin = 1;
        const tokenHash = "hash_token_teste";
        const dataExpiracao = new Date("2026-12-01T10:00:00");

        mockExecute.mockResolvedValueOnce([{}, []] as any);

        // [ACT]
        const resultado = await repository.criarRecuperacao(
            idPessoaLogin,
            tokenHash,
            dataExpiracao
        );

        // [ASSERT]
        expect(resultado).toBeUndefined();

        expect(mockExecute).toHaveBeenCalledWith(
            expect.stringContaining("INSERT INTO recuperacao_senha"),
            [idPessoaLogin, tokenHash, dataExpiracao]
        );
    });

    // TESTE: buscar recuperação pelo token
    it("deve buscar uma recuperação pelo token", async () => {
        // [ARRANGE]
        const tokenHash = "hash_token_teste";

        const recuperacao = [
            {
                id_recuperacao: 1,
                id_pessoa_login: 10,
                token_hash: tokenHash,
                data_expiracao: new Date("2026-12-01T10:00:00"),
                usado: false,
            },
        ];

        mockExecute.mockResolvedValueOnce([recuperacao, []] as any);

        // [ACT]
        const resultado = await repository.buscarPorToken(tokenHash);

        // [ASSERT]
        expect(resultado).toEqual(recuperacao);

        expect(mockExecute).toHaveBeenCalledWith(
            expect.stringContaining("SELECT"),
            [tokenHash]
        );
    });

    // TESTE: buscar token inexistente
    it("deve retornar uma lista vazia quando o token não for encontrado", async () => {
        // [ARRANGE]
        const tokenHash = "token_inexistente";

        mockExecute.mockResolvedValueOnce([[], []] as any);

        // [ACT]
        const resultado = await repository.buscarPorToken(tokenHash);

        // [ASSERT]
        expect(resultado).toEqual([]);

        expect(mockExecute).toHaveBeenCalledWith(
            expect.stringContaining("WHERE token_hash = ?"),
            [tokenHash]
        );
    });

    // TESTE: marcar recuperação como usada
    it("deve marcar uma recuperação como usada", async () => {
        // [ARRANGE]
        const idRecuperacao = 1;

        mockExecute.mockResolvedValueOnce([{}, []] as any);

        // [ACT]
        const resultado = await repository.marcarComoUsado(idRecuperacao);

        // [ASSERT]
        expect(resultado).toBeUndefined();

        expect(mockExecute).toHaveBeenCalledWith(
            expect.stringContaining("SET usado = TRUE"),
            [idRecuperacao]
        );
    });

    // TESTE: invalidar recuperações anteriores
    it("deve invalidar as recuperações anteriores de um usuário", async () => {
        // [ARRANGE]
        const idPessoaLogin = 10;

        mockExecute.mockResolvedValueOnce([{}, []] as any);

        // [ACT]
        const resultado =
            await repository.invalidarRecuperacoesAnteriores(idPessoaLogin);

        // [ASSERT]
        expect(resultado).toBeUndefined();

        expect(mockExecute).toHaveBeenCalledWith(
            expect.stringContaining("UPDATE recuperacao_senha"),
            [idPessoaLogin]
        );

        expect(mockExecute).toHaveBeenCalledWith(
            expect.stringContaining("AND usado = FALSE"),
            [idPessoaLogin]
        );
    });

    // TESTE: erro ao criar recuperação
    it("deve lançar erro quando não conseguir criar uma recuperação", async () => {
        // [ARRANGE]
        const idPessoaLogin = 1;
        const tokenHash = "hash_token_teste";
        const dataExpiracao = new Date("2026-12-01T10:00:00");

        mockExecute.mockRejectedValueOnce(
            new Error("Erro ao criar recuperação")
        );

        // [ACT] e [ASSERT]
        await expect(
            repository.criarRecuperacao(
                idPessoaLogin,
                tokenHash,
                dataExpiracao
            )
        ).rejects.toThrow("Erro ao criar recuperação");
    });

    // TESTE: erro ao buscar recuperação
    it("deve lançar erro quando não conseguir buscar pelo token", async () => {
        // [ARRANGE]
        const tokenHash = "hash_token_teste";

        mockExecute.mockRejectedValueOnce(
            new Error("Erro ao buscar recuperação")
        );

        // [ACT] e [ASSERT]
        await expect(
            repository.buscarPorToken(tokenHash)
        ).rejects.toThrow("Erro ao buscar recuperação");
    });

    // TESTE: erro ao marcar recuperação como usada
    it("deve lançar erro quando não conseguir marcar a recuperação como usada", async () => {
        // [ARRANGE]
        const idRecuperacao = 1;

        mockExecute.mockRejectedValueOnce(
            new Error("Erro ao marcar recuperação")
        );

        // [ACT] e [ASSERT]
        await expect(
            repository.marcarComoUsado(idRecuperacao)
        ).rejects.toThrow("Erro ao marcar recuperação");
    });

    // TESTE: erro ao invalidar recuperações anteriores
    it("deve lançar erro quando não conseguir invalidar as recuperações anteriores", async () => {
        // [ARRANGE]
        const idPessoaLogin = 10;

        mockExecute.mockRejectedValueOnce(
            new Error("Erro ao invalidar recuperações")
        );

        // [ACT] e [ASSERT]
        await expect(
            repository.invalidarRecuperacoesAnteriores(idPessoaLogin)
        ).rejects.toThrow("Erro ao invalidar recuperações");
    });
});
