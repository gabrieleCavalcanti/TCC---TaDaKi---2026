
import { describe, it, expect, vi, beforeEach } from "vitest";
import { EnderecoRepository} from "../../src/repository/endereco.repository";
import { db } from "../../src/database/connection.database";

// Mock da biblioteca de conexão com o banco de dados
vi.mock("../../src/database/connection.database", () => ({
  db: {
    execute: vi.fn(),
  },
}));

// Mock do método execute
const mockExecute = vi.mocked((db as any).execute);

describe("EnderecoRepository", () => {
  let repository: EnderecoRepository;

  beforeEach(() => {
    vi.clearAllMocks();

    repository = new EnderecoRepository();
  });

  // Teste do método findAll
  it("deve retornar todos os endereços", async () => {
    // [ARRANGE]
    const enderecos = [
      {
        id_endereco: 1,
        rua: "Rua das Flores",
        numero: 100,
        bairro: "Centro",
        municipio: "Sumaré",
        cep: "13170000",
        uf: "SP",
        id_pessoa: 1,
      },
    ];

    mockExecute.mockResolvedValueOnce([enderecos, []] as any);

    // [ACT]
    const resultado = await repository.findAll();

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(`
            SELECT * 
            FROM enderecos 
            ORDER BY municipio ASC;  `);

    expect(resultado).toEqual(enderecos);
  });

  // Teste do método findById
  it("deve retornar um endereço pelo ID", async () => {
    // [ARRANGE]
    const id_endereco = 1;

    const enderecos = [
      {
        id_endereco: 1,
        rua: "Rua das Flores",
        numero: 100,
        bairro: "Centro",
        municipio: "Sumaré",
        cep: "13170000",
        uf: "SP",
        id_pessoa: 1,
      },
    ];

    mockExecute.mockResolvedValueOnce([enderecos, []] as any);

    // [ACT]
    const resultado = await repository.findById(id_endereco);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      `
            SELECT *
            FROM enderecos
            WHERE id_endereco = ?;
        `,
      [id_endereco],
    );

    expect(resultado).toEqual(enderecos);
  });

  // Teste do método create
  it("deve cadastrar um novo endereço", async () => {
    // [ARRANGE]
    const dados = {
      rua: "Rua das Flores",
      numero: 100,
      bairro: "Centro",
      municipio: "Sumaré",
      cep: "13170000",
      uf: "SP",
      id_pessoa: 1,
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
      `
            INSERT INTO enderecos
            (rua, numero, bairro, municipio, cep, uf, id_pessoa)
            VALUES (?, ?, ?, ?, ?, ?, ?);
        `,
      [
        dados.rua,
        dados.numero,
        dados.bairro,
        dados.municipio,
        dados.cep,
        dados.uf,
        dados.id_pessoa,
      ],
    );

    expect(resultado).toEqual(resultadoEsperado);
  });

  // Teste do método update
  it("deve atualizar um endereço", async () => {
    // [ARRANGE]
    const id_endereco = 1;

    const dados = {
      rua: "Rua Nova",
      numero: 200,
      bairro: "Jardim",
      municipio: "Campinas",
      cep: "13000000",
      uf: "SP",
      id_pessoa: 1,
    };

    const resultadoEsperado = {
      affectedRows: 1,
    };

    mockExecute.mockResolvedValueOnce([resultadoEsperado, []] as any);

    // [ACT]
    const resultado = await repository.update(id_endereco, dados);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      `
            UPDATE enderecos
            SET 
                rua = ?,
                numero = ?,
                bairro = ?,
                municipio = ?,
                cep = ?,
                uf = ?,
                id_pessoa = ?
            WHERE id_endereco = ?;
        `,
      [
        dados.rua,
        dados.numero,
        dados.bairro,
        dados.municipio,
        dados.cep,
        dados.uf,
        dados.id_pessoa,
        id_endereco,
      ],
    );

    expect(resultado).toEqual(resultadoEsperado);
  });

  // Teste do método findByPessoa
  it("deve retornar os endereços de uma pessoa", async () => {
    // [ARRANGE]
    const id_pessoa = 1;

    const enderecos = [
      {
        id_endereco: 1,
        rua: "Rua das Flores",
        numero: 100,
        bairro: "Centro",
        municipio: "Sumaré",
        cep: "13170000",
        uf: "SP",
        id_pessoa: 1,
      },
    ];

    mockExecute.mockResolvedValueOnce([enderecos, []] as any);

    // [ACT]
    const resultado = await repository.findByPessoa(id_pessoa);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      `
            SELECT 
                id_endereco,
                rua,
                numero,
                bairro,
                municipio,
                cep,
                uf,
                id_pessoa
            FROM enderecos
            WHERE id_pessoa = ?;
        `,
      [id_pessoa],
    );

    expect(resultado).toEqual(enderecos);
  });

  // Teste do método findByMunicipio
  it("deve retornar os endereços pelo município", async () => {
    // [ARRANGE]
    const municipio = "Sumaré";

    const enderecos = [
      {
        id_endereco: 1,
        rua: "Rua das Flores",
        numero: 100,
        bairro: "Centro",
        municipio: "Sumaré",
        cep: "13170000",
        uf: "SP",
        id_pessoa: 1,
      },
    ];

    mockExecute.mockResolvedValueOnce([enderecos, []] as any);

    // [ACT]
    const resultado = await repository.findByMunicipio(municipio);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      `
            SELECT 
                id_endereco,
                rua,
                numero,
                bairro,
                municipio,
                cep,
                uf,
                id_pessoa
            FROM enderecos
            WHERE municipio = ?;
        `,
      [municipio],
    );

    expect(resultado).toEqual(enderecos);
  });

  // Teste do método findByCep
  it("deve retornar os endereços pelo CEP", async () => {
    // [ARRANGE]
    const cep = "13170000";

    const enderecos = [
      {
        id_endereco: 1,
        rua: "Rua das Flores",
        numero: 100,
        bairro: "Centro",
        municipio: "Sumaré",
        cep: "13170000",
        uf: "SP",
        id_pessoa: 1,
      },
    ];

    mockExecute.mockResolvedValueOnce([enderecos, []] as any);

    // [ACT]
    const resultado = await repository.findByCep(cep);

    // [ASSERT]
    expect(mockExecute).toHaveBeenCalledWith(
      `
            SELECT 
                id_endereco,
                rua,
                numero,
                bairro,
                municipio,
                cep,
                uf,
                id_pessoa
            FROM enderecos
            WHERE cep = ?;
        `,
      [cep],
    );

    expect(resultado).toEqual(enderecos);
  });
});
