
import { describe, it, expect, vi, beforeEach } from "vitest";
import { PostRepository } from "../../src/repository/post.repository";
import { db } from "../../src/database/connection.database";

// Mock da conexão com o banco de dados
vi.mock("../../src/database/connection.database", () => ({
  db: {
    execute: vi.fn(),
  },
}));

// Mock do método execute
const mockExecute = vi.mocked((db as any).execute);

describe("PostRepository", () => {
  let repository: PostRepository;

  beforeEach(() => {
    vi.clearAllMocks();

    repository = new PostRepository();
  });

  // Teste do método findAll
  it("deve retornar todos os posts publicados", async () => {
    // [ARRANGE]
    const posts = [
      {
        id_post: 1,
        vincularImagem: "imagem1.png",
        titulo: "Primeiro post",
        descricao: "Descrição do primeiro post",
        id_categoria: 1,
        status: "PUBLICADO",
        id_organizacao: 1,
      },
      {
        id_post: 2,
        vincularImagem: "imagem2.png",
        titulo: "Segundo post",
        descricao: "Descrição do segundo post",
        id_categoria: 2,
        status: "PUBLICADO",
        id_organizacao: 2,
      },
    ];

    mockExecute.mockResolvedValueOnce([posts, []] as any);

    // [ACT]
    const resultado = await repository.findAll();

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      ` SELECT p.id_post, p.vincularImagem, p.titulo, p.descricao, p.id_categoria, p.status, p.id_organizacao
        FROM posts p
        WHERE p.status = 'PUBLICADO'
        ORDER BY p.id_post DESC;`,
    );

    expect(resultado).toEqual(posts);
  });

  // Teste do método findById
  it("deve retornar um post pelo ID", async () => {
    // [ARRANGE]
    const id_post = 1;

    const posts = [
      {
        id_post: 1,
        vincularImagem: "imagem1.png",
        titulo: "Primeiro post",
        descricao: "Descrição do primeiro post",
        id_categoria: 1,
        status: "PUBLICADO",
        id_organizacao: 1,
      },
    ];

    mockExecute.mockResolvedValueOnce([posts, []] as any);

    // [ACT]
    const resultado = await repository.findById(id_post);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      ` SELECT   p.id_post,  p.vincularImagem, p.titulo, p.descricao, p.id_categoria, p.status, p.id_organizacao
        FROM posts p
        WHERE p.id_post = ?;`,
      [id_post],
    );

    expect(resultado).toEqual(posts);
  });

  // Teste do método create
  it("deve cadastrar um novo post", async () => {
    // [ARRANGE]
    const dados = {
      vincularImagem: "imagem1.png",
      titulo: "Novo post",
      descricao: "Descrição do novo post",
      id_categoria: 1,
      status: "PUBLICADO",
      id_organizacao: 1,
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
      ` INSERT INTO posts (  vincularImagem,  titulo,  descricao,  id_categoria,  status,  id_organizacao  )
        VALUES (?, ?, ?, ?, ?, ?);`,
      [
        dados.vincularImagem,
        dados.titulo,
        dados.descricao,
        dados.id_categoria,
        dados.status,
        dados.id_organizacao,
      ],
    );

    expect(resultado).toEqual(resultadoEsperado);
  });

  // Teste do método findArquivadosByOrganizacao
  it("deve retornar os posts arquivados de uma organização", async () => {
    // [ARRANGE]
    const id_organizacao = 1;

    const posts = [
      {
        id_post: 1,
        vincularImagem: "imagem1.png",
        titulo: "Post arquivado",
        descricao: "Descrição do post arquivado",
        id_categoria: 1,
        status: "ARQUIVADO",
        id_organizacao: 1,
      },
    ];

    mockExecute.mockResolvedValueOnce([posts, []] as any);

    // [ACT]
    const resultado = await repository.findArquivadosByOrganizacao(
      id_organizacao,
    );

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      `
        SELECT *
        FROM posts
        WHERE id_organizacao = ?
        AND status = 'ARQUIVADO'
        ORDER BY id_post DESC;
    `,
      [id_organizacao],
    );

    expect(resultado).toEqual(posts);
  });

  // Teste do método update
  it("deve atualizar um post", async () => {
    // [ARRANGE]
    const id_post = 1;

    const dados = {
      vincularImagem: "imagem_atualizada.png",
      titulo: "Post atualizado",
      descricao: "Descrição atualizada",
      id_categoria: 2,
      status: "PUBLICADO",
      id_organizacao: 1,
    };

    const resultadoEsperado = {
      affectedRows: 1,
    };

    mockExecute.mockResolvedValueOnce([resultadoEsperado, []] as any);

    // [ACT]
    const resultado = await repository.update(id_post, dados);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      "UPDATE posts SET  vincularImagem = ?, titulo = ?, descricao = ?, id_categoria = ?, id_organizacao = ? WHERE id_post = ?;",
      [
        dados.vincularImagem,
        dados.titulo,
        dados.descricao,
        dados.id_categoria,
        dados.id_organizacao,
        id_post,
      ],
    );

    expect(resultado).toEqual(resultadoEsperado);
  });

  // Teste do método arquivar
  it("deve arquivar um post", async () => {
    // [ARRANGE]
    const id_post = 1;

    const resultadoEsperado = {
      affectedRows: 1,
    };

    mockExecute.mockResolvedValueOnce([resultadoEsperado, []] as any);

    // [ACT]
    const resultado = await repository.arquivar(id_post);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      " UPDATE posts SET status = 'ARQUIVADO' WHERE id_post = ?;",
      [id_post],
    );

    expect(resultado).toEqual(resultadoEsperado);
  });

  // Teste do método desarquivar
  it("deve desarquivar um post de uma organização", async () => {
    // [ARRANGE]
    const id_post = 1;
    const id_organizacao = 1;

    const resultadoEsperado = {
      affectedRows: 1,
    };

    mockExecute.mockResolvedValueOnce([resultadoEsperado, []] as any);

    // [ACT]
    const resultado = await repository.desarquivar(
      id_post,
      id_organizacao,
    );

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      `
        UPDATE posts
        SET status = 'PUBLICADO'
        WHERE id_post = ?
          AND id_organizacao = ?
          AND status = 'ARQUIVADO';
    `,
      [id_post, id_organizacao],
    );

    expect(resultado).toEqual(resultadoEsperado);
  });

  // Teste do método findByCategoria
  it("deve retornar os posts publicados de uma categoria", async () => {
    // [ARRANGE]
    const id_categoria = 1;

    const posts = [
      {
        id_post: 1,
        vincularImagem: "imagem1.png",
        titulo: "Post da categoria",
        descricao: "Descrição do post",
        id_categoria: 1,
        status: "PUBLICADO",
        id_organizacao: 1,
      },
    ];

    mockExecute.mockResolvedValueOnce([posts, []] as any);

    // [ACT]
    const resultado = await repository.findByCategoria(id_categoria);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      ` SELECT p.id_post, p.vincularImagem, p.titulo, p.descricao, p.id_categoria, p.status, p.id_organizacao
        FROM posts p
        WHERE p.id_categoria = ?
        AND p.status = 'PUBLICADO'
        ORDER BY p.id_post DESC;`,
      [id_categoria],
    );

    expect(resultado).toEqual(posts);
  });

  // Teste do método findByOrganizacao
  it("deve retornar os posts publicados de uma organização", async () => {
    // [ARRANGE]
    const id_organizacao = 1;

    const posts = [
      {
        id_post: 1,
        vincularImagem: "imagem1.png",
        titulo: "Post da organização",
        descricao: "Descrição do post",
        id_categoria: 1,
        status: "PUBLICADO",
        id_organizacao: 1,
      },
    ];

    mockExecute.mockResolvedValueOnce([posts, []] as any);

    // [ACT]
    const resultado = await repository.findByOrganizacao(id_organizacao);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      ` SELECT p.id_post, p.vincularImagem, p.titulo, p.descricao, p.id_categoria,  p.status,  p.id_organizacao
        FROM posts p
        WHERE p.id_organizacao = ?
        AND p.status = 'PUBLICADO'
        ORDER BY p.id_post DESC;`,
      [id_organizacao],
    );

    expect(resultado).toEqual(posts);
  });
});
