import { describe, it, expect, vi, beforeEach } from "vitest";
import { AreaAtuacaoController } from "../../src/controllers/areaAtuacao.controller";
import { AreaAtuacaoService } from "../../src/services/areaAtuacao.service";
import { Request, Response } from "express";

/**
 * Suíte de testes unitários para a classe AreaAtuacaoController.
 *
 * Testa a camada HTTP (Controller), garantindo que as requisições (Request)
 * sejam validadas e processadas corretamente, os parâmetros sejam repassados
 * ao Service e os status HTTP e payloads (Response) estejam em conformidade
 * tanto em fluxos de sucesso quanto de validação e falha/exceção.
 */
describe("AreaAtuacaoController", () => {
  let mockService: InstanceType<typeof AreaAtuacaoService>;
  let controller: AreaAtuacaoController;
  let req: Partial<Request>;
  let res: Partial<Response>;

  /**
   * Configura o cenário inicial antes de cada caso de teste:
   * 1. Cria o mock da camada de serviço com todos os métodos usados pelo controller.
   * 2. Instancia o controller injetando o mockService.
   * 3. Cria objetos simulados de Request (body, query e params) e Response do Express.
   * 4. Suprime o console.error para evitar ruído no terminal nos testes de erro 500.
   */
  beforeEach(() => {
    mockService = {
      selecionaId: vi.fn(),
      selecionaTodos: vi.fn(),
      selecionaDescricao: vi.fn(),
      criar: vi.fn(),
      editar: vi.fn(),
    } as unknown as AreaAtuacaoService;

    controller = new AreaAtuacaoController(mockService);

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
   * Testes do método buscarArea(req, res):
   * Endpoint GET /area-atuacao[?id_area_atuacao=X]
   * Sem id lista todas; com id busca uma área específica.
   */
  describe("buscarArea", () => {
    /**
     * Sem id na query: lista todas as áreas de atuação.
     */
    it("deve retornar status 200 com todas as áreas quando não há id", async () => {
      // [ARRANGE] Nenhum id informado; o service devolve a lista completa
      const mockTodos = [
        { id_area_atuacao: 1, descricao: "Tecnologia" },
        { id_area_atuacao: 2, descricao: "Saúde" },
      ];
      vi.mocked(mockService.selecionaTodos).mockResolvedValueOnce(
        mockTodos as any,
      );

      // [ACT]
      await controller.buscarArea(req as Request, res as Response);

      // [ASSERT] Chamou selecionaTodos e NÃO chamou selecionaId
      expect(mockService.selecionaTodos).toHaveBeenCalledTimes(1);
      expect(mockService.selecionaId).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        resultadoSelecionaTodos: mockTodos,
      });
    });

    /**
     * Com id na query e registro encontrado: converte string -> number e responde com o resultado.
     */
    it("deve retornar status 200 com a área encontrada ao informar um id", async () => {
      // [ARRANGE] id chega como string na query e deve ser convertido para number
      req.query = { id_area_atuacao: "1" };
      const mockId = [{ id_area_atuacao: 1, descricao: "Tecnologia" }];
      vi.mocked(mockService.selecionaId).mockResolvedValueOnce(mockId as any);

      // [ACT]
      await controller.buscarArea(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaId).toHaveBeenCalledWith(1);
      expect(mockService.selecionaTodos).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ resultadoSelecionaId: mockId });
    });

    /**
     * Com id na query e nenhum registro encontrado: retorna 200 com mensagem informativa.
     */
    it("deve retornar status 200 com mensagem quando o id não existe", async () => {
      // [ARRANGE] Service devolve array vazio
      req.query = { id_area_atuacao: "99" };
      vi.mocked(mockService.selecionaId).mockResolvedValueOnce([] as any);

      // [ACT]
      await controller.buscarArea(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaId).toHaveBeenCalledWith(99);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Não há dados com o id pesquisado",
      });
    });

    /**
     * Tratamento de exceção (instância de Error) ao listar todas.
     */
    it("deve retornar status 500 se o serviço lançar um Erro", async () => {
      // [ARRANGE]
      vi.mocked(mockService.selecionaTodos).mockRejectedValueOnce(
        new Error("Erro de conexão"),
      );

      // [ACT]
      await controller.buscarArea(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Erro de conexão",
      });
    });

    /**
     * Tratamento de erro desconhecido (algo que não herda de Error).
     */
    it("deve retornar status 500 como 'Erro desconhecido' se o serviço lançar um não-Erro", async () => {
      // [ARRANGE]
      vi.mocked(mockService.selecionaTodos).mockRejectedValueOnce(
        "Erro genérico string",
      );

      // [ACT]
      await controller.buscarArea(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Erro desconhecido",
      });
    });

    /**
     * Tratamento de exceção também no fluxo de busca por id.
     */
    it("deve retornar status 500 se o serviço lançar um Erro ao buscar por id", async () => {
      // [ARRANGE]
      req.query = { id_area_atuacao: "1" };
      vi.mocked(mockService.selecionaId).mockRejectedValueOnce(
        new Error("Falha na consulta"),
      );

      // [ACT]
      await controller.buscarArea(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Falha na consulta",
      });
    });
  });

  /**
   * Testes do método buscarPorDescricao(req, res):
   * Endpoint GET /area-atuacao/descricao?descricao=X
   */
  describe("buscarPorDescricao", () => {
    /**
     * Caminho feliz: repassa a descrição ao service e devolve o resultado.
     */
    it("deve retornar status 200 com o resultado da busca por descrição", async () => {
      // [ARRANGE]
      req.query = { descricao: "Tecnologia" };
      const mockResultado = [{ id_area_atuacao: 1, descricao: "Tecnologia" }];
      vi.mocked(mockService.selecionaDescricao).mockResolvedValueOnce(
        mockResultado as any,
      );

      // [ACT]
      await controller.buscarPorDescricao(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaDescricao).toHaveBeenCalledWith("Tecnologia");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        resultadoDescricao: mockResultado,
      });
    });

    /**
     * Validação: descrição vazia retorna 400 e não aciona o service.
     */
    it("deve retornar status 400 se a descrição for vazia", async () => {
      // [ARRANGE] String vazia é falso, então cai na validação
      req.query = { descricao: "" };

      // [ACT]
      await controller.buscarPorDescricao(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaDescricao).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Insira uma descrição para ser filtrada!",
      });
    });

    /**
     * Comportamento atual: a checagem `length === null` nunca é verdadeira,
     * então uma busca sem resultados responde 200 com o array vazio.
     */
    it("deve retornar status 200 com array vazio quando nada é encontrado", async () => {
    // [ARRANGE]
    req.query = { descricao: "Inexistente" };

    vi.mocked(mockService.selecionaDescricao).mockResolvedValueOnce(
        [] as any,
    );

    // [ACT]
    await controller.buscarPorDescricao(req as Request, res as Response);

    // [ASSERT]
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
        resultadoDescricao: [],
    });
});
    /**
     * Tratamento de exceção (instância de Error).
     */
    it("deve retornar status 500 se o serviço lançar um Erro", async () => {
      // [ARRANGE]
      req.query = { descricao: "Tecnologia" };
      vi.mocked(mockService.selecionaDescricao).mockRejectedValueOnce(
        new Error("Erro de conexão"),
      );

      // [ACT]
      await controller.buscarPorDescricao(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Erro de conexão",
      });
    });

    /**
     * Tratamento de erro desconhecido.
     */
    it("deve retornar status 500 com 'Erro desconhecido' se o serviço lançar um não-Error", async () => {
      // [ARRANGE]
      req.query = { descricao: "Tecnologia" };
      vi.mocked(mockService.selecionaDescricao).mockRejectedValueOnce(12345);

      // [ACT]
      await controller.buscarPorDescricao(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Erro desconhecido",
      });
    });
  });

  /**
   * Testes do método criar(req, res):
   * Endpoint POST /area-atuacao - Cadastra uma nova área de atuação.
   */
  describe("criar", () => {
    /**
     * Caminho feliz: descrição válida e ainda não cadastrada -> HTTP 201.
     */
    it("deve criar uma área e retornar status 201 com o novo registro", async () => {
      // [ARRANGE] Descrição válida; busca por descrição não encontra duplicata
      req.body = { descricao: "Tecnologia" };
      vi.mocked(mockService.selecionaDescricao).mockResolvedValueOnce(
        [] as any,
      );
      const mockNovo = { insertId: 1 };
      vi.mocked(mockService.criar).mockResolvedValueOnce(mockNovo as any);

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaDescricao).toHaveBeenCalledWith("Tecnologia");
      expect(mockService.criar).toHaveBeenCalledWith("Tecnologia");
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ novoRegistro: mockNovo });
    });

    /**
     * Validação: descrição ausente.
     */
    it("deve retornar status 400 se a descrição não for informada", async () => {
      // [ARRANGE]
      req.body = {};

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.criar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Insira uma descrição para ser registrada!",
      });
    });

    /**
     * Validação: descrição numérica não é aceita.
     */
    it("deve retornar status 400 se a descrição for numérica", async () => {
      // [ARRANGE]
      req.body = { descricao: "12345" };

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.criar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Insira uma descrição para ser registrada!",
      });
    });

    /**
     * Regra de negócio: não permite descrição duplicada.
     */
    it("deve retornar status 400 se a descrição já estiver cadastrada", async () => {
      // [ARRANGE] O service encontra um registro com a mesma descrição
      req.body = { descricao: "Tecnologia" };
      vi.mocked(mockService.selecionaDescricao).mockResolvedValueOnce([
        { id_area_atuacao: 1, descricao: "Tecnologia" },
      ] as any);

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.criar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Essa descrição já está cadastrada",
      });
    });

    /**
     * Tratamento de exceção (instância de Error).
     */
    it("deve retornar status 500 se ocorrer um Erro ao criar", async () => {
      // [ARRANGE]
      req.body = { descricao: "Tecnologia" };
      vi.mocked(mockService.selecionaDescricao).mockResolvedValueOnce(
        [] as any,
      );
      vi.mocked(mockService.criar).mockRejectedValueOnce(
        new Error("Falha ao inserir"),
      );

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT] Aqui o controller usa return, então status/json são chamados 1 vez
      expect(res.status).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Falha ao inserir",
      });
    });

    /**
     * Tratamento de erro desconhecido.
     */
    it("deve retornar status 500 com 'Erro desconhecido' se ocorrer um não-Erro ao criar", async () => {
      // [ARRANGE]
      req.body = { descricao: "Tecnologia" };
      vi.mocked(mockService.selecionaDescricao).mockResolvedValueOnce(
        [] as any,
      );
      vi.mocked(mockService.criar).mockRejectedValueOnce(null);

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

  /**
   * Testes do método editar(req, res):
   * Endpoint PUT /area-atuacao/:id_area_atuacao - Atualiza a descrição de uma área.
   */
  describe("editar", () => {
    /**
     * Caminho feliz: id válido, registro existe, descrição diferente da atual -> HTTP 200.
     */
    it("deve editar a área e retornar status 200 com o resultado", async () => {
      // [ARRANGE]
      req.params = { id_area_atuacao: "1" };
      req.body = { descricao: "Saúde" };
      vi.mocked(mockService.selecionaId).mockResolvedValueOnce([
        { id_area_atuacao: 1, descricao: "Tecnologia" },
      ] as any);
      const mockAlterado = { affectedRows: 1 };
      vi.mocked(mockService.editar).mockResolvedValueOnce(mockAlterado as any);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT] id convertido para number e passado após a descrição
      expect(mockService.selecionaId).toHaveBeenCalledWith(1);
      expect(mockService.editar).toHaveBeenCalledWith("Saúde", 1);
      expect(res.status).toHaveBeenCalledWith(200);
      // Obs.: a chave "messsage" (3 's') reflete o typo atual do controller
      expect(res.json).toHaveBeenCalledWith({
        messsage: "Descrição alterada com sucesso",
        alterado: mockAlterado,
      });
    });

    /**
     * Validação do ID: não numérico.
     */
    it("deve retornar status 400 se o id não for numérico", async () => {
      // [ARRANGE]
      req.params = { id_area_atuacao: "abc" };
      req.body = { descricao: "Saúde" };

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Insira um ID válido!",
      });
    });

    /**
     * Validação do ID: negativo.
     */
    it("deve retornar status 400 se o id for negativo", async () => {
      // [ARRANGE]
      req.params = { id_area_atuacao: "-1" };
      req.body = { descricao: "Saúde" };

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Insira um ID válido!",
      });
    });

    /**
     * Validação do ID: ausente (Number(undefined) = NaN).
     */
    it("deve retornar status 400 se o id não for informado", async () => {
      // [ARRANGE]
      req.params = {};
      req.body = { descricao: "Saúde" };

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Insira um ID válido!",
      });
    });

    /**
     * Validação da descrição: ausente.
     */
    it("deve retornar status 400 se a descrição não for informada", async () => {
      // [ARRANGE]
      req.params = { id_area_atuacao: "1" };
      req.body = {};

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaId).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Insira uma descrição para ser registrada!",
      });
    });

    /**
     * Validação da descrição: numérica.
     */
    it("deve retornar status 400 se a descrição for numérica", async () => {
      // [ARRANGE]
      req.params = { id_area_atuacao: "1" };
      req.body = { descricao: "123" };

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaId).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Insira uma descrição para ser registrada!",
      });
    });

    /**
     * Registro inexistente: retorna 200 com mensagem informativa (comportamento atual).
     */
    it("deve retornar status 200 com mensagem se o id não existir", async () => {
      // [ARRANGE]
      req.params = { id_area_atuacao: "99" };
      req.body = { descricao: "Saúde" };
      vi.mocked(mockService.selecionaId).mockResolvedValueOnce([] as any);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Não há dados com o id pesquisado",
      });
    });

    /**
     * Regra de negócio: descrição igual à atual (ignorando espaços e maiúsculas/minúsculas).
     */
    it("deve retornar status 400 se a descrição for igual à atual", async () => {
      // [ARRANGE] "  tecnologia " normalizada é igual a "Tecnologia"
      req.params = { id_area_atuacao: "1" };
      req.body = { descricao: "  tecnologia " };
      vi.mocked(mockService.selecionaId).mockResolvedValueOnce([
        { id_area_atuacao: 1, descricao: "Tecnologia" },
      ] as any);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Não houve alteração na descrição",
      });
    });

    /**
     * Tratamento de exceção (instância de Error).
     */
    it("deve retornar status 500 se ocorrer um Error ao editar", async () => {
      // [ARRANGE]
      req.params = { id_area_atuacao: "1" };
      req.body = { descricao: "Saúde" };
      vi.mocked(mockService.selecionaId).mockResolvedValueOnce([
        { id_area_atuacao: 1, descricao: "Tecnologia" },
      ] as any);
      vi.mocked(mockService.editar).mockRejectedValueOnce(
        new Error("Falha na atualização"),
      );

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Falha na atualização",
      });
    });

    /**
     * Tratamento de erro desconhecido.
     */
    it("deve retornar status 500 com 'Erro desconhecido' se ocorrer um não-Error ao editar", async () => {
      // [ARRANGE]
      req.params = { id_area_atuacao: "1" };
      req.body = { descricao: "Saúde" };
      vi.mocked(mockService.selecionaId).mockRejectedValueOnce(undefined);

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
