import { describe, it, expect, vi, beforeEach } from "vitest";
import { LikeRepository } from "../../src/repository/like.repository";
import { db } from "../../src/database/connection.database";

// Remove espaços repetidos e quebras de linha para comparar o SQL
const normalizarSql = (sql: string) => sql.replace(/\s+/g, " ").trim();

// Mock da conexão com o banco de dados
vi.mock("../../src/database/connection.database", () => ({
  db: {
    execute: vi.fn(),
  },
}));

// Mock do método execute
const mockExecute = vi.mocked((db as any).execute);

describe("LikeRepository", () => {
  let repository: LikeRepository;

  beforeEach(() => {
    vi.clearAllMocks();

    repository = new LikeRepository();
  });

  // Teste do método findByPost
  it("deve retornar os likes de uma publicação", async () => {
    // [ARRANGE]
    const id_post = 1;

    const likes = [
      {
        id_post: 1,
        id_pessoa: 2,
        data: new Date("2026-11-20"),
      },
    ];

    mockExecute.mockResolvedValueOnce([likes, []] as any);

    // [ACT]
    const resultado = await repository.findByPost(id_post);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      " SELECT Posts_id_post AS id_post, Pessoas_id_pessoa AS id_pessoa, data FROM likes WHERE Posts_id_post = ?ORDER BY data DESC;",
      [id_post],
    );

    expect(resultado).toEqual(likes);
  });

  // Teste do método findByClient
  it("deve retornar os likes de uma pessoa", async () => {
    // [ARRANGE]
    const id_pessoa = 2;

    const likes = [
      {
        id_post: 1,
        id_pessoa: 2,
        data: new Date("2026-11-20"),
      },
      {
        id_post: 3,
        id_pessoa: 2,
        data: new Date("2026-11-21"),
      },
    ];

    mockExecute.mockResolvedValueOnce([likes, []] as any);

    // [ACT]
    const resultado = await repository.findByClient(id_pessoa);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      `SELECT  Posts_id_post AS id_post, Pessoas_id_pessoa AS id_pessoa, data
            FROM likes
            WHERE Pessoas_id_pessoa = ?
            ORDER BY data DESC; `,
      [id_pessoa],
    );

    expect(resultado).toEqual(likes);
  });

  // Teste do método create
  it("deve cadastrar um like em uma publicação", async () => {
    // [ARRANGE]
    const id_post = 1;
    const id_pessoa = 2;

    const resultadoEsperado = {
      insertId: 1,
      affectedRows: 1,
    };

    mockExecute.mockResolvedValueOnce([resultadoEsperado, []] as any);

    // [ACT]
    const resultado = await repository.create(id_post, id_pessoa);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      " INSERT INTO likes (  Posts_id_post,  Pessoas_id_pessoa )VALUES (?, ?); ",
      [id_post, id_pessoa],
    );

    expect(resultado).toEqual(resultadoEsperado);
  });

  // Teste do método delete
  it("deve excluir um like de uma publicação", async () => {
    // [ARRANGE]
    const id_post = 1;
    const id_pessoa = 2;

    const resultadoEsperado = {
      affectedRows: 1,
    };

    mockExecute.mockResolvedValueOnce([resultadoEsperado, []] as any);

    // [ACT]
    const resultado = await repository.delete(id_post, id_pessoa);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      " DELETE FROM likes WHERE Posts_id_post = ? AND Pessoas_id_pessoa = ?;",
      [id_post, id_pessoa],
    );

    expect(resultado).toEqual(resultadoEsperado);
  });

  // Teste do método findOne
  it("deve retornar um like específico de uma pessoa em uma publicação", async () => {
    // [ARRANGE]
    const id_post = 1;
    const id_pessoa = 2;

    const likes = [
      {
        id_post: 1,
        id_pessoa: 2,
        data: new Date("2026-11-20"),
      },
    ];

    mockExecute.mockResolvedValueOnce([likes, []] as any);

    // [ACT]
    const resultado = await repository.findOne(id_post, id_pessoa);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      " SELECT Posts_id_post AS id_post,  Pessoas_id_pessoa AS id_pessoa,  data FROM likes WHERE Posts_id_post = ? AND Pessoas_id_pessoa = ? LIMIT 1; ",
      [id_post, id_pessoa],
    );

    expect(resultado).toEqual(likes);
  });

  // Teste do método countByPost
  it("deve retornar a quantidade de likes de uma publicação", async () => {
    // [ARRANGE]
    const id_post = 1;

    const resultadoEsperado = [{ total: 5 }];

    mockExecute.mockResolvedValueOnce([resultadoEsperado, []] as any);

    // [ACT]
    const resultado = await repository.countByPost(id_post);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      "  SELECT COUNT(*) AS total  FROM likes WHERE Posts_id_post = ?; ",
      [id_post],
    );

    expect(resultado).toBe(5);
  });
  
  // Teste do método postExiste quando a publicação existe
  it("deve retornar true quando a publicação existir", async () => {
    // [ARRANGE]
    const id_post = 1;

    const posts = [{ id_post: 1 }];

    mockExecute.mockResolvedValueOnce([posts, []] as any);

    // [ACT]
    const resultado = await repository.postExiste(id_post);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      " SELECT id_post FROM posts WHERE id_post = ? LIMIT 1;",
      [id_post],
    );

    expect(resultado).toBe(true);
  });

  // Teste do método postExiste quando a publicação não existe
  it("deve retornar false quando a publicação não existir", async () => {
    // [ARRANGE]
    const id_post = 99;

    mockExecute.mockResolvedValueOnce([[], []] as any);

    // [ACT]
    const resultado = await repository.postExiste(id_post);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      " SELECT id_post FROM posts WHERE id_post = ? LIMIT 1;",
      [id_post],
    );

    expect(resultado).toBe(false);
  });
});
