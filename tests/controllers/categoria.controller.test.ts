import { describe, it, expect, vi, beforeEach } from "vitest";
import { CategoriaController } from "../../src/controllers/categoria.controller";
import { CategoriaService } from "../../src/services/categoria.service";
import { Request, Response } from "express";

/**
 * Suíte de testes unitários para a classe CategoriaController.
 *
 * Testa a camada HTTP (Controller), garantindo que as requisições (Request)
 * sejam validadas e processadas corretamente, os parâmetros sejam repassados
 * ao Service e os status HTTP e payloads (Response) estejam em conformidade
 * tanto em fluxos de sucesso quanto de validação e falha/exceção.
 */
describe("CategoriaController", () => {
  let mockService: InstanceType<typeof CategoriaService>;
  let controller: CategoriaController;
  let req: Partial<Request>;
  let res: Partial<Response>;

  /**
   * Configura o cenário inicial antes de cada caso de teste:
   * 1. Cria o mock da camada de serviço com todos os métodos usados pelo controller.
   * 2. Instancia o controller injetando o mockService.
   * 3. Cria objetos simulados de Request (body, query e params) e Response do Express.
   * 4. Suprime o console.error para evitar ruído no terminal nos testes de erro.
   */
  beforeEach(() => {
    mockService = {
      selecionarTodos: vi.fn(),
      criar: vi.fn(),
      editar: vi.fn(),
      selecionaById: vi.fn(),
      selecionaByNome: vi.fn(),
    } as unknown as CategoriaService;

    controller = new CategoriaController(mockService);

    req = {
      body: {},
      query: {},
      params: {},
    };

    // Encadeamento fluente do Express: res.status(...).json(...)
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };

    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  /**
   * Testes do método selecionarTodos(req, res):
   * Endpoint GET /categoria - Lista todas as categorias.
   */
  describe("selecionarTodos", () => {
    /**
     * Caminho feliz: devolve a lista completa.
     */
    it("deve retornar status 200 com todas as categorias", async () => {
      // [ARRANGE]
      const mockCategorias = [
        { id_categoria: 1, descricao: "Educação" },
        { id_categoria: 2, descricao: "Saúde" },
      ];
      vi.mocked(mockService.selecionarTodos).mockResolvedValueOnce(
        mockCategorias as any,
      );

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionarTodos).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ categorias: mockCategorias });
    });

    /**
     * Tratamento de exceção: sempre 500 com mensagem genérica (não expõe o erro).
     */
    it("deve retornar status 500 se o serviço lançar um Error", async () => {
      // [ARRANGE]
      vi.mocked(mockService.selecionarTodos).mockRejectedValueOnce(
        new Error("Erro de conexão"),
      );

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
      });
    });

    /**
     * Tratamento de erro desconhecido (não herda de Error): mesmo retorno.
     */
    it("deve retornar status 500 se o serviço lançar um não-Error", async () => {
      // [ARRANGE]
      vi.mocked(mockService.selecionarTodos).mockRejectedValueOnce(
        "Erro genérico string",
      );

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
      });
    });
  });

  /**
   * Testes do método criar(req, res):
   * Endpoint POST /categoria - Cadastra uma nova categoria.
   */
  describe("criar", () => {
    /**
     * Caminho feliz: descrição válida -> HTTP 201.
     */
    it("deve criar a categoria e retornar status 201 com o novo registro", async () => {
      // [ARRANGE]
      req.body = { descricao: "Educação" };
      const mockNovo = { insertId: 1 };
      vi.mocked(mockService.criar).mockResolvedValueOnce(mockNovo as any);

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.criar).toHaveBeenCalledWith("Educação");
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: "Categoria criada com sucesso",
        novo: mockNovo,
      });
    });

    /**
     * O valor é convertido para string antes de ir ao service.
     */
    it("deve converter a descrição para string antes de chamar o service", async () => {
      // [ARRANGE]
      req.body = { descricao: 123 };
      vi.mocked(mockService.criar).mockResolvedValueOnce({} as any);

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.criar).toHaveBeenCalledWith("123");
      expect(res.status).toHaveBeenCalledWith(201);
    });

    /**
     * Validação: descrição ausente, vazia ou só com espaços.
     */
    it.each([
      ["ausente", undefined],
      ["vazia", ""],
      ["só com espaços", "   "],
    ])("deve retornar status 400 se a descrição for %s", async (_, descricao) => {
      // [ARRANGE]
      req.body = { descricao };

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.criar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "A descrição da categoria é obrigatória",
      });
    });

    /**
     * Erros de negócio vindos do service (instância de Error) viram 400
     * com a mensagem original (ex.: categoria duplicada).
     */
    it("deve retornar status 400 com a mensagem do Error lançado pelo service", async () => {
      // [ARRANGE]
      req.body = { descricao: "Educação" };
      vi.mocked(mockService.criar).mockRejectedValueOnce(
        new Error("Categoria já cadastrada"),
      );

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Categoria já cadastrada",
      });
    });

    /**
     * Erro desconhecido (não-Error): 500 genérico.
     */
    it("deve retornar status 500 se o service lançar um não-Error", async () => {
      // [ARRANGE]
      req.body = { descricao: "Educação" };
      vi.mocked(mockService.criar).mockRejectedValueOnce(null);

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
      });
    });
  });

  /**
   * Testes do método editar(req, res):
   * Endpoint PUT /categoria?id=X - Atualiza a descrição de uma categoria.
   */
  describe("editar", () => {
    /**
     * Caminho feliz: id válido na query e descrição no body -> HTTP 200.
     */
    it("deve editar a categoria e retornar status 200 com o resultado", async () => {
      // [ARRANGE] id chega como string na query e deve ser convertido para number
      req.query = { id: "1" };
      req.body = { descricao: "Saúde" };
      const mockAlterado = { affectedRows: 1 };
      vi.mocked(mockService.editar).mockResolvedValueOnce(mockAlterado as any);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).toHaveBeenCalledWith(1, "Saúde");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Categoria alterada com sucesso",
        alterado: mockAlterado,
      });
    });

    /**
     * Validação do ID: ausente, não numérico, zero ou negativo.
     */
    it.each([
      ["ausente", undefined],
      ["não numérico", "abc"],
      ["zero", "0"],
      ["negativo", "-1"],
    ])("deve retornar status 400 se o id for %s", async (_, id) => {
      // [ARRANGE]
      req.query = id === undefined ? {} : { id };
      req.body = { descricao: "Saúde" };

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "ID da categoria inválido",
      });
    });

    /**
     * Comportamento atual: o controller NÃO valida a descrição, quem valida
     * (e lança Error) é o service. Aqui ela é repassada como veio.
     */
    it("deve repassar a descrição ao service mesmo quando ela não é informada", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      req.body = {};
      vi.mocked(mockService.editar).mockResolvedValueOnce({} as any);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).toHaveBeenCalledWith(1, undefined);
      expect(res.status).toHaveBeenCalledWith(200);
    });

    /**
     * Erros de negócio vindos do service (instância de Error) viram 400.
     */
    it("deve retornar status 400 com a mensagem do Error lançado pelo service", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      req.body = { descricao: "Saúde" };
      vi.mocked(mockService.editar).mockRejectedValueOnce(
        new Error("Categoria não encontrada"),
      );

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Categoria não encontrada",
      });
    });

    /**
     * Erro desconhecido (não-Error): 500 genérico.
     */
    it("deve retornar status 500 se o service lançar um não-Error", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      req.body = { descricao: "Saúde" };
      vi.mocked(mockService.editar).mockRejectedValueOnce(undefined);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
      });
    });
  });

  /**
   * Testes do método selecionaById(req, res):
   * Endpoint GET /categoria/id?id=X
   */
  describe("selecionaById", () => {
    /**
     * Caminho feliz: categoria encontrada.
     */
    it("deve retornar status 200 com a categoria encontrada", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      const mockCategoria = [{ id_categoria: 1, descricao: "Educação" }];
      vi.mocked(mockService.selecionaById).mockResolvedValueOnce(
        mockCategoria as any,
      );

      // [ACT]
      await controller.selecionaById(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaById).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ categoria: mockCategoria });
    });

    /**
     * Validação do ID: ausente, não numérico, zero ou negativo.
     */
    it.each([
      ["ausente", undefined],
      ["não numérico", "abc"],
      ["zero", "0"],
      ["negativo", "-1"],
    ])("deve retornar status 400 se o id for %s", async (_, id) => {
      // [ARRANGE]
      req.query = id === undefined ? {} : { id };

      // [ACT]
      await controller.selecionaById(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaById).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "ID da categoria inválido",
      });
    });

    /**
     * Nenhum registro encontrado: 404.
     */
    it("deve retornar status 404 se a categoria não for encontrada", async () => {
      // [ARRANGE]
      req.query = { id: "99" };
      vi.mocked(mockService.selecionaById).mockResolvedValueOnce([] as any);

      // [ACT]
      await controller.selecionaById(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaById).toHaveBeenCalledWith(99);
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Categoria não encontrada",
      });
    });

    /**
     * Tratamento de exceção: 500 genérico.
     */
    it("deve retornar status 500 se o serviço lançar um Error", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      vi.mocked(mockService.selecionaById).mockRejectedValueOnce(
        new Error("Falha na consulta"),
      );

      // [ACT]
      await controller.selecionaById(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
      });
    });
  });

  /**
   * Testes do método selecionaByNome(req, res):
   * Endpoint GET /categoria/nome?descricao=X
   */
  describe("selecionaByNome", () => {
    /**
     * Caminho feliz: repassa a descrição ao service e devolve o resultado.
     */
    it("deve retornar status 200 com as categorias encontradas", async () => {
      // [ARRANGE]
      req.query = { descricao: "Edu" };
      const mockCategorias = [{ id_categoria: 1, descricao: "Educação" }];
      vi.mocked(mockService.selecionaByNome).mockResolvedValueOnce(
        mockCategorias as any,
      );

      // [ACT]
      await controller.selecionaByNome(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaByNome).toHaveBeenCalledWith("Edu");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ categorias: mockCategorias });
    });

    /**
     * Validação: descrição ausente, vazia ou só com espaços não aciona o service.
     */
    it.each([
      ["ausente", undefined],
      ["vazia", ""],
      ["só com espaços", "   "],
    ])("deve retornar status 400 se a descrição for %s", async (_, descricao) => {
      // [ARRANGE]
      req.query = descricao === undefined ? {} : { descricao };

      // [ACT]
      await controller.selecionaByNome(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaByNome).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Digite uma descrição de categoria",
      });
    });

    /**
     * Nenhum registro encontrado: 404.
     */
    it("deve retornar status 404 se nenhuma categoria for encontrada", async () => {
      // [ARRANGE]
      req.query = { descricao: "Inexistente" };
      vi.mocked(mockService.selecionaByNome).mockResolvedValueOnce([] as any);

      // [ACT]
      await controller.selecionaByNome(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Nenhuma categoria encontrada",
      });
    });

    /**
     * Tratamento de exceção: 500 genérico.
     */
    it("deve retornar status 500 se o serviço lançar um Error", async () => {
      // [ARRANGE]
      req.query = { descricao: "Edu" };
      vi.mocked(mockService.selecionaByNome).mockRejectedValueOnce(
        new Error("Erro de conexão"),
      );

      // [ACT]
      await controller.selecionaByNome(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
      });
    });
  });
});