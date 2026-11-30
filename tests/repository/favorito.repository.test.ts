
import { describe, it, expect, vi, beforeEach } from "vitest";
import { FavoritoRepository } from "../../src/repository/favorito.repository";
import { db } from "../../src/database/connection.database";

// Mock da conexão com o banco de dados
vi.mock("../../src/database/connection.database", () => ({
  db: {
    execute: vi.fn(),
  },
}));

// Mock do método execute
const mockExecute = vi.mocked((db as any).execute);

describe("FavoritoRepository", () => {
  let repository: FavoritoRepository;

  beforeEach(() => {
    vi.clearAllMocks();

    repository = new FavoritoRepository();
  });

  // Teste do método findAll
  it("deve retornar todos os favoritos", async () => {
    // [ARRANGE]
    const favoritos = [
      {
        id_favorito: 1,
        id_cliente: 1,
        id_organizacao: 2,
      },
      {
        id_favorito: 2,
        id_cliente: 2,
        id_organizacao: 3,
      },
    ];

    mockExecute.mockResolvedValueOnce([favoritos, []] as any);

    // [ACT]
    const resultado = await repository.findAll();

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      `SELECT
            f.id_favorito,
            f.id_cliente,
            f.id_organizacao
        FROM favoritos f`,
    );

    expect(resultado).toEqual(favoritos);
  });

  // Teste do método selectById
  it("deve retornar um favorito pelo ID", async () => {
    // [ARRANGE]
    const id_favorito = 1;

    const favoritos = [
      {
        id_favorito: 1,
        id_cliente: 1,
        id_organizacao: 2,
      },
    ];

    mockExecute.mockResolvedValueOnce([favoritos, []] as any);

    // [ACT]
    const resultado = await repository.selectById(id_favorito);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      " SELECT * FROM favoritos WHERE id_favorito = ?; ",
      [id_favorito],
    );

    expect(resultado).toEqual(favoritos);
  });

  // Teste do método selectByIdCliente
  it("deve retornar os favoritos pelo ID do cliente", async () => {
    // [ARRANGE]
    const id_cliente = 1;

    const favoritos = [
      {
        id_favorito: 1,
        id_cliente: 1,
        id_organizacao: 2,
      },
    ];

    mockExecute.mockResolvedValueOnce([favoritos, []] as any);

    // [ACT]
    const resultado = await repository.selectByIdCliente(id_cliente);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      " SELECT * FROM favoritos WHERE id_cliente = ?;",
      [id_cliente],
    );

    expect(resultado).toEqual(favoritos);
  });

  // Teste do método selectByIdOrganizacao
  it("deve retornar os favoritos pelo ID da organização", async () => {
    // [ARRANGE]
    const id_organizacao = 2;

    const favoritos = [
      {
        id_favorito: 1,
        id_cliente: 1,
        id_organizacao: 2,
      },
    ];

    mockExecute.mockResolvedValueOnce([favoritos, []] as any);

    // [ACT]
    const resultado = await repository.selectByIdOrganizacao(
      id_organizacao,
    );

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      " SELECT * FROM favoritos WHERE id_organizacao = ?; ",
      [id_organizacao],
    );

    expect(resultado).toEqual(favoritos);
  });

  // Teste do método create
  it("deve cadastrar um novo favorito", async () => {
    // [ARRANGE]
    const dados = {
      id_cliente: 1,
      id_organizacao: 2,
    };

    const resultadoEsperado = {
      insertId: 1,
      affectedRows: 1,
    };

    mockExecute.mockResolvedValueOnce([resultadoEsperado, []] as any);

    // [ACT]
    const resultado = await repository.create(dados);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      "INSERT INTO favoritos (id_cliente, id_organizacao) VALUES (?, ?); ",
      [dados.id_cliente, dados.id_organizacao],
    );

    expect(resultado).toEqual(resultadoEsperado);
  });

  // Teste do método delete
  it("deve excluir um favorito pelo ID", async () => {
    // [ARRANGE]
    const id_favorito = 1;

    const resultadoEsperado = {
      affectedRows: 1,
    };

    mockExecute.mockResolvedValueOnce([resultadoEsperado, []] as any);

    // [ACT]
    const resultado = await repository.delete(id_favorito);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      "DELETE FROM favoritos WHERE id_favorito = ?; ",
      [id_favorito],
    );

    expect(resultado).toEqual(resultadoEsperado);
  });
});
