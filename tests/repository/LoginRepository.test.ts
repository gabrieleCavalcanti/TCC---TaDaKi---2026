
import { describe, it, expect, vi, beforeEach } from "vitest";
import { LoginRepository } from "../../src/repository/LoginRepository";
import { db } from "../../src/database/connection.database";

// Mock da conexão com o banco de dados
vi.mock("../../src/database/connection.database", () => ({
  db: {
    query: vi.fn(),
    getConnection: vi.fn(),
  },
}));

// Mock dos métodos do banco
const mockQuery = vi.mocked((db as any).query);
const mockGetConnection = vi.mocked((db as any).getConnection);

// Mock da conexão para transações
const mockConnection = {
  query: vi.fn(),
  beginTransaction: vi.fn(),
  commit: vi.fn(),
  rollback: vi.fn(),
  release: vi.fn(),
};

describe("LoginRepository", () => {
  let repository: LoginRepository;

  beforeEach(() => {
    vi.clearAllMocks();

    repository = new LoginRepository();

    mockGetConnection.mockResolvedValue(mockConnection);
  });

  // Teste do método findByUsername quando encontra um usuário
  it("deve retornar um usuário pelo username", async () => {
    // [ARRANGE]
    const username = "manuela";

    const usuario = {
      id_pessoa_login: 1,
      username: "manuela",
      password_hash: "senha_hash",
      tipo: "CLIENTE",
    };

    mockQuery.mockResolvedValueOnce([[usuario], []] as any);

    // [ACT]
    const resultado = await repository.findByUsername(username);

    // [ASSERT]
    expect(mockQuery).toHaveBeenCalledWith(
      `SELECT 
                login.*,
                pessoas.tipo
             FROM login
             INNER JOIN pessoas 
                ON pessoas.id_pessoa = login.id_pessoa_login
             WHERE login.username = ?
             LIMIT 1;`,
      [username],
    );

    expect(resultado).toEqual(usuario);
  });

  // Teste do método findByUsername quando não encontra um usuário
  it("deve retornar null quando o username não for encontrado", async () => {
    // [ARRANGE]
    const username = "usuario_inexistente";

    mockQuery.mockResolvedValueOnce([[], []] as any);

    // [ACT]
    const resultado = await repository.findByUsername(username);

    // [ASSERT]
    expect(resultado).toBeNull();
  });

  // Teste do método findById quando encontra um usuário
  it("deve retornar um usuário pelo ID", async () => {
    // [ARRANGE]
    const login_id = 1;

    const usuario = {
      id_pessoa_login: 1,
      username: "manuela",
      password_hash: "senha_hash",
      tipo: "CLIENTE",
    };

    mockQuery.mockResolvedValueOnce([[usuario], []] as any);

    // [ACT]
    const resultado = await repository.findById(login_id);

    // [ASSERT]
    expect(mockQuery).toHaveBeenCalledWith(
      `SELECT 
                login.*,
                pessoas.tipo
             FROM login
             INNER JOIN pessoas 
                ON pessoas.id_pessoa = login.id_pessoa_login
             WHERE login.id_pessoa_login = ?
             LIMIT 1;`,
      [login_id],
    );

    expect(resultado).toEqual(usuario);
  });

  // Teste do método findById quando não encontra um usuário
  it("deve retornar null quando o ID não for encontrado", async () => {
    // [ARRANGE]
    const login_id = 99;

    mockQuery.mockResolvedValueOnce([[], []] as any);

    // [ACT]
    const resultado = await repository.findById(login_id);

    // [ASSERT]
    expect(resultado).toBeNull();
  });

  // Teste do método findByEmail quando encontra um usuário
  it("deve retornar um usuário pelo email", async () => {
    // [ARRANGE]
    const email = "manuela@email.com";

    const usuario = {
      id_pessoa_login: 1,
      username: "manuela",
      password_hash: "senha_hash",
      tipo: "CLIENTE",
      email: "manuela@email.com",
    };

    mockQuery.mockResolvedValueOnce([[usuario], []] as any);

    // [ACT]
    const resultado = await repository.findByEmail(email);

    // [ASSERT]
    expect(mockQuery).toHaveBeenCalledWith(
      `SELECT
                login.*,
                pessoas.tipo,
                contatos.email
             FROM login
             INNER JOIN pessoas
                ON pessoas.id_pessoa = login.id_pessoa_login
             INNER JOIN contatos
                ON contatos.id_pessoa = pessoas.id_pessoa
             WHERE contatos.email = ?
             LIMIT 1;`,
      [email],
    );

    expect(resultado).toEqual(usuario);
  });

  // Teste do método findByEmail quando não encontra um usuário
  it("deve retornar null quando o email não for encontrado", async () => {
    // [ARRANGE]
    const email = "inexistente@email.com";

    mockQuery.mockResolvedValueOnce([[], []] as any);

    // [ACT]
    const resultado = await repository.findByEmail(email);

    // [ASSERT]
    expect(resultado).toBeNull();
  });

  // Teste do método createFromGoogle
  it("deve cadastrar um usuário utilizando o Google", async () => {
    // [ARRANGE]
    const dados = {
      nome: "Manuela Campos",
      email: "manuela@gmail.com",
      password_hash: "senha_hash",
      tipo: "CLIENTE" as const,
    };

    const pessoa = {
      insertId: 1,
      affectedRows: 1,
    };

    const usuario = {
      id_pessoa_login: 1,
      username: "manuela",
      password_hash: "senha_hash",
      tipo: "CLIENTE",
      email: "manuela@gmail.com",
    };

    mockConnection.query
      .mockResolvedValueOnce([pessoa, []] as any)
      .mockResolvedValueOnce([[], []] as any)
      .mockResolvedValueOnce([{ affectedRows: 1 }, []] as any)
      .mockResolvedValueOnce([{ affectedRows: 1 }, []] as any);

    // Consulta feita pelo findById após a criação
    mockQuery.mockResolvedValueOnce([[usuario], []] as any);

    // [ACT]
    const resultado = await repository.createFromGoogle(dados);

    // [ASSERT]
    expect(mockGetConnection).toHaveBeenCalled();
    expect(mockConnection.beginTransaction).toHaveBeenCalled();

    expect(mockConnection.query).toHaveBeenNthCalledWith(
      1,
      "INSERT INTO pessoas (nome, tipo) VALUES (?, ?);",
      [dados.nome, dados.tipo],
    );

    expect(mockConnection.query).toHaveBeenNthCalledWith(
      2,
      "SELECT 1 FROM login WHERE username = ? LIMIT 1;",
      ["manuela"],
    );

    expect(mockConnection.query).toHaveBeenNthCalledWith(
      3,
      expect.stringContaining(
        "INSERT INTO login (id_pessoa_login, username, password_hash)",
      ),
      [1, "manuela", dados.password_hash],
    );

    expect(mockConnection.query).toHaveBeenNthCalledWith(
      4,
      expect.stringContaining(
        "INSERT INTO contatos (email, id_pessoa, principal)",
      ),
      [dados.email, 1],
    );

    expect(mockConnection.commit).toHaveBeenCalled();
    expect(mockConnection.rollback).not.toHaveBeenCalled();
    expect(mockConnection.release).toHaveBeenCalled();

    expect(resultado).toEqual(usuario);
  });

  // Teste do método createFromGoogle quando ocorre um erro
  it("deve realizar rollback quando ocorrer um erro ao cadastrar pelo Google", async () => {
    // [ARRANGE]
    const dados = {
      nome: "Manuela Campos",
      email: "manuela@gmail.com",
      password_hash: "senha_hash",
      tipo: "CLIENTE" as const,
    };

    const erro = new Error("Erro ao cadastrar usuário");

    mockConnection.query.mockRejectedValueOnce(erro);

    // [ACT]
    const resultado = repository.createFromGoogle(dados);

    // [ASSERT]
    await expect(resultado).rejects.toThrow(
      "Erro ao cadastrar usuário",
    );

    expect(mockConnection.beginTransaction).toHaveBeenCalled();
    expect(mockConnection.rollback).toHaveBeenCalled();
    expect(mockConnection.commit).not.toHaveBeenCalled();
    expect(mockConnection.release).toHaveBeenCalled();
  });

  // Teste do método findByEmailAndTipo
  it("deve retornar um usuário pelo email e tipo", async () => {
    // [ARRANGE]
    const email = "manuela@email.com";
    const tipo = "CLIENTE";

    const usuario = {
      id_pessoa_login: 1,
      username: "manuela",
      password_hash: "senha_hash",
      tipo: "CLIENTE",
      email: "manuela@email.com",
    };

    mockQuery.mockResolvedValueOnce([[usuario], []] as any);

    // [ACT]
    const resultado = await repository.findByEmailAndTipo(email, tipo);

    // [ASSERT]
    expect(mockQuery).toHaveBeenCalledWith(
      `SELECT
        login.*,
        pessoas.tipo,
        contatos.email
     FROM login
     INNER JOIN pessoas
        ON pessoas.id_pessoa = login.id_pessoa_login
     INNER JOIN contatos
        ON contatos.id_pessoa = pessoas.id_pessoa
     WHERE contatos.email = ? AND pessoas.tipo = ?
     LIMIT 1;`,
      [email, tipo],
    );

    expect(resultado).toEqual(usuario);
  });

  // Teste do método findByEmailAndTipo quando não encontra um usuário
  it("deve retornar null quando o email e o tipo não forem encontrados", async () => {
    // [ARRANGE]
    const email = "inexistente@email.com";
    const tipo = "ORGANIZACAO";

    mockQuery.mockResolvedValueOnce([[], []] as any);

    // [ACT]
    const resultado = await repository.findByEmailAndTipo(email, tipo);

    // [ASSERT]
    expect(resultado).toBeNull();
  });

  // Teste do método atualizarSenha
  it("deve atualizar a senha de um usuário", async () => {
    // [ARRANGE]
    const idPessoaLogin = 1;
    const passwordHash = "novo_hash_senha";

    mockQuery.mockResolvedValueOnce([
      { affectedRows: 1 },
      [],
    ] as any);

    // [ACT]
    await repository.atualizarSenha(idPessoaLogin, passwordHash);

    // [ASSERT]
    expect(mockQuery).toHaveBeenCalledWith(
      `
        UPDATE login
        SET password_hash = ?
        WHERE id_pessoa_login = ?;
    `,
      [passwordHash, idPessoaLogin],
    );
  });
});
