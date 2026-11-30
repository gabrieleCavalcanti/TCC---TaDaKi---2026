import { describe, it, expect, vi, beforeEach } from "vitest";
import { AvaliacaoController } from "../../src/controllers/avaliacao.controller";
import { AvaliacaoService } from "../../src/services/avaliacao.service";
import { Request, Response } from "express";

// Substitui o módulo do service por um stub: evita carregar o arquivo real,
// que abre conexão com o MySQL ao ser importado (teste unitário não deve depender do banco).
vi.mock("../../src/services/avaliacao.service", () => ({
  AvaliacaoService: vi.fn(),
}));

/**
 * Suíte de testes unitários para a classe AvaliacaoController.
 *
 * Testa a camada HTTP (Controller), garantindo que as requisições (Request)
 * sejam validadas e processadas corretamente, os parâmetros sejam repassados
 * ao Service e os status HTTP e payloads (Response) estejam em conformidade
 * tanto em fluxos de sucesso quanto de validação e falha/exceção.
 */
describe("AvaliacaoController", () => {
  let mockService: InstanceType<typeof AvaliacaoService>;
  let controller: AvaliacaoController;
  let req: Partial<Request>;
  let res: Partial<Response>;

  const MSG_ERRO_SERVIDOR = "Ocorreu um erro no servidor";
  const MSG_DADOS_INVALIDOS = "Verifique os dados e tente novamente";
  const MSG_CSAT_INVALIDO = "Sua avaliação deve ser um número entre 1 e 5.";
  const MSG_ANONIMO_INVALIDO =
    "Valor inválido. Digite 1 para avaliação anônima ou 0 para avaliação identificada";

  /** Gera um body válido (objeto novo a cada chamada) para criar/editar. */
  const bodyValido = () => ({
    comentario: "Ótimo atendimento",
    titulo: "Muito bom",
    anonimo: 1,
    csat: 5,
    id_cliente: 10,
    id_organizacao: 20,
  });

  /**
   * Configura o cenário inicial antes de cada caso de teste:
   * 1. Cria o mock da camada de serviço com todos os métodos usados pelo controller.
   * 2. Instancia o controller injetando o mockService.
   * 3. Cria objetos simulados de Request (body, query e params) e Response do Express.
   * 4. Suprime o console.error para evitar ruído nos testes de erro 500.
   */
  beforeEach(() => {
    mockService = {
      selecionaTodos: vi.fn(),
      selecionaId: vi.fn(),
      selecionaIdCliente: vi.fn(),
      selecionaIdOrg: vi.fn(),
      criar: vi.fn(),
      editar: vi.fn(),
      deletar: vi.fn(),
    } as unknown as AvaliacaoService;

    controller = new AvaliacaoController(mockService);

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
   * Testes do método buscarAvaliacao(req, res):
   * Endpoint GET /avaliacao - Lista todas as avaliações.
   */
  describe("buscarAvaliacao", () => {
    /**
     * Caminho feliz: retorna 200 com a lista devolvida pelo service.
     */
    it("deve retornar status 200 com todas as avaliações", async () => {
      // [ARRANGE]
      const mockTodos = [
        { id_avaliacao: 1, titulo: "Muito bom", csat: 5 },
        { id_avaliacao: 2, titulo: "Regular", csat: 3 },
      ];
      vi.mocked(mockService.selecionaTodos).mockResolvedValueOnce(
        mockTodos as any,
      );

      // [ACT]
      await controller.buscarAvaliacao(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaTodos).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        resultadoSelecionaTodos: mockTodos,
      });
    });

    /**
     * Tratamento de exceção (instância de Error).
     */
    it("deve retornar status 500 se o serviço lançar um Error", async () => {
      // [ARRANGE]
      vi.mocked(mockService.selecionaTodos).mockRejectedValueOnce(
        new Error("Erro de conexão"),
      );

      // [ACT]
      await controller.buscarAvaliacao(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: MSG_ERRO_SERVIDOR,
        errorMessage: "Erro de conexão",
      });
    });

    /**
     * Tratamento de erro desconhecido (algo que não herda de Error).
     */
    it("deve retornar status 500 com 'Erro desconhecido' se o serviço lançar um não-Error", async () => {
      // [ARRANGE]
      vi.mocked(mockService.selecionaTodos).mockRejectedValueOnce(
        "Erro genérico string",
      );

      // [ACT]
      await controller.buscarAvaliacao(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: MSG_ERRO_SERVIDOR,
        errorMessage: "Erro desconhecido",
      });
    });
  });

  /**
   * Testes do método criar(req, res):
   * Endpoint POST /avaliacao - Registra uma nova avaliação.
   */
  describe("criar", () => {
    /**
     * Caminho feliz: dados válidos, cliente e organização existem -> HTTP 201.
     */
    it("deve criar a avaliação e retornar status 201 com o novo registro", async () => {
      // [ARRANGE]
      req.body = bodyValido();
      vi.mocked(mockService.selecionaIdCliente).mockResolvedValueOnce([
        { id_cliente: 10 },
      ] as any);
      vi.mocked(mockService.selecionaIdOrg).mockResolvedValueOnce([
        { id_organizacao: 20 },
      ] as any);
      const mockNovo = { insertId: 1 };
      vi.mocked(mockService.criar).mockResolvedValueOnce(mockNovo as any);

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaIdCliente).toHaveBeenCalledWith(10);
      expect(mockService.selecionaIdOrg).toHaveBeenCalledWith(20);
      expect(mockService.criar).toHaveBeenCalledWith(
        "Ótimo atendimento",
        "Muito bom",
        1,
        5,
        10,
        20,
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: "Avaliação enviada com sucesso!",
        novoRegistro: mockNovo,
      });
    });

    /**
     * Anônimo 0 (avaliação identificada) é um valor válido e deve ser aceito.
     */
    it("deve aceitar anonimo = 0 e retornar status 201", async () => {
      // [ARRANGE]
      req.body = { ...bodyValido(), anonimo: 0 };
      vi.mocked(mockService.selecionaIdCliente).mockResolvedValueOnce([
        { id_cliente: 10 },
      ] as any);
      vi.mocked(mockService.selecionaIdOrg).mockResolvedValueOnce([
        { id_organizacao: 20 },
      ] as any);
      vi.mocked(mockService.criar).mockResolvedValueOnce({ insertId: 2 } as any);

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(201);
    });

    /**
     * Validação: cada campo obrigatório ausente retorna 400 e não aciona o service.
     */
    it.each(["comentario", "titulo", "id_cliente", "id_organizacao"])(
      "deve retornar status 400 se o campo '%s' não for informado",
      async (campo) => {
        // [ARRANGE] Remove apenas o campo testado
        req.body = { ...bodyValido(), [campo]: undefined };

        // [ACT]
        await controller.criar(req as Request, res as Response);

        // [ASSERT]
        expect(mockService.criar).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: MSG_DADOS_INVALIDOS });
      },
    );

    /**
     * Validação: ids precisam ser numéricos.
     */
    it.each(["id_cliente", "id_organizacao"])(
      "deve retornar status 400 se '%s' não for numérico",
      async (campo) => {
        // [ARRANGE]
        req.body = { ...bodyValido(), [campo]: "abc" };

        // [ACT]
        await controller.criar(req as Request, res as Response);

        // [ASSERT]
        expect(mockService.criar).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: MSG_DADOS_INVALIDOS });
      },
    );

    /**
     * Validação: anonimo só aceita 1 ou 0.
     */
    it("deve retornar status 400 se anonimo for diferente de 0 e 1", async () => {
      // [ARRANGE]
      req.body = { ...bodyValido(), anonimo: 2 };

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.criar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: MSG_ANONIMO_INVALIDO });
    });

    /**
     * Validação: csat ausente, zero ou fora do intervalo 1-5.
     */
    it.each([undefined, 0, 6])(
      "deve retornar status 400 se csat for %s",
      async (csat) => {
        // [ARRANGE]
        req.body = { ...bodyValido(), csat };

        // [ACT]
        await controller.criar(req as Request, res as Response);

        // [ASSERT]
        expect(mockService.criar).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: MSG_CSAT_INVALIDO });
      },
    );

    /**
     * Regra de negócio: cliente inexistente -> 404.
     */
    it("deve retornar status 404 se o cliente não for encontrado", async () => {
      // [ARRANGE]
      req.body = bodyValido();
      vi.mocked(mockService.selecionaIdCliente).mockResolvedValueOnce([] as any);
      vi.mocked(mockService.selecionaIdOrg).mockResolvedValueOnce([
        { id_organizacao: 20 },
      ] as any);

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.criar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Cliente ou organização não encontrado(a)",
      });
    });

    /**
     * Regra de negócio: organização inexistente -> 404.
     */
    it("deve retornar status 404 se a organização não for encontrada", async () => {
      // [ARRANGE]
      req.body = bodyValido();
      vi.mocked(mockService.selecionaIdCliente).mockResolvedValueOnce([
        { id_cliente: 10 },
      ] as any);
      vi.mocked(mockService.selecionaIdOrg).mockResolvedValueOnce([] as any);

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.criar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Cliente ou organização não encontrado(a)",
      });
    });

    /**
     * Tratamento de exceção (instância de Error).
     */
    it("deve retornar status 500 se ocorrer um Error ao criar", async () => {
      // [ARRANGE]
      req.body = bodyValido();
      vi.mocked(mockService.selecionaIdCliente).mockResolvedValueOnce([
        { id_cliente: 10 },
      ] as any);
      vi.mocked(mockService.selecionaIdOrg).mockResolvedValueOnce([
        { id_organizacao: 20 },
      ] as any);
      vi.mocked(mockService.criar).mockRejectedValueOnce(
        new Error("Falha ao inserir"),
      );

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: MSG_ERRO_SERVIDOR,
        errorMessage: "Falha ao inserir",
      });
    });

    /**
     * Tratamento de erro desconhecido.
     */
    it("deve retornar status 500 com 'Erro desconhecido' se ocorrer um não-Error ao criar", async () => {
      // [ARRANGE]
      req.body = bodyValido();
      vi.mocked(mockService.selecionaIdCliente).mockRejectedValueOnce(12345);

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: MSG_ERRO_SERVIDOR,
        errorMessage: "Erro desconhecido",
      });
    });
  });

  /**
   * Testes do método editar(req, res):
   * Endpoint PUT /avaliacao/:id_avaliacao - Atualiza uma avaliação existente.
   */
  describe("editar", () => {
    /** Configura cliente e organização existentes no service. */
    const mockClienteEOrgExistem = () => {
      vi.mocked(mockService.selecionaIdCliente).mockResolvedValueOnce([
        { id_cliente: 10 },
      ] as any);
      vi.mocked(mockService.selecionaIdOrg).mockResolvedValueOnce([
        { id_organizacao: 20 },
      ] as any);
    };

    /**
     * Caminho feliz: converte id para number e anonimo para boolean.
     */
    it("deve editar a avaliação e retornar status 200 com o resultado", async () => {
      // [ARRANGE] anonimo = 0 deve virar false
      req.params = { id_avaliacao: "1" };
      req.body = { ...bodyValido(), anonimo: 0 };
      mockClienteEOrgExistem();
      const mockResultado = { affectedRows: 1 };
      vi.mocked(mockService.editar).mockResolvedValueOnce(mockResultado as any);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).toHaveBeenCalledWith(
        1,
        "Ótimo atendimento",
        "Muito bom",
        false,
        5,
        10,
        20,
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Avaliação atualizada com sucesso!",
        resultado: mockResultado,
      });
    });

    /**
     * No editar, anonimo também aceita booleano (true/false).
     */
    it("deve aceitar anonimo booleano e repassá-lo como boolean", async () => {
      // [ARRANGE]
      req.params = { id_avaliacao: "1" };
      req.body = { ...bodyValido(), anonimo: true };
      mockClienteEOrgExistem();
      vi.mocked(mockService.editar).mockResolvedValueOnce({
        affectedRows: 1,
      } as any);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).toHaveBeenCalledWith(
        1,
        "Ótimo atendimento",
        "Muito bom",
        true,
        5,
        10,
        20,
      );
      expect(res.status).toHaveBeenCalledWith(200);
    });

    /**
     * Validação do ID da avaliação (params): ausente ou não numérico.
     */
    it.each([undefined, "abc"])(
      "deve retornar status 400 se id_avaliacao for %s",
      async (id) => {
        // [ARRANGE]
        req.params = id === undefined ? {} : { id_avaliacao: id };
        req.body = bodyValido();

        // [ACT]
        await controller.editar(req as Request, res as Response);

        // [ASSERT]
        expect(mockService.editar).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: MSG_DADOS_INVALIDOS });
      },
    );

    /**
     * Validação: campos obrigatórios ausentes.
     */
    it.each(["comentario", "titulo", "id_cliente", "id_organizacao"])(
      "deve retornar status 400 se o campo '%s' não for informado",
      async (campo) => {
        // [ARRANGE]
        req.params = { id_avaliacao: "1" };
        req.body = { ...bodyValido(), [campo]: undefined };

        // [ACT]
        await controller.editar(req as Request, res as Response);

        // [ASSERT]
        expect(mockService.editar).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: MSG_DADOS_INVALIDOS });
      },
    );

    /**
     * Validação: ids do body precisam ser numéricos.
     */
    it.each(["id_cliente", "id_organizacao"])(
      "deve retornar status 400 se '%s' não for numérico",
      async (campo) => {
        // [ARRANGE]
        req.params = { id_avaliacao: "1" };
        req.body = { ...bodyValido(), [campo]: "abc" };

        // [ACT]
        await controller.editar(req as Request, res as Response);

        // [ASSERT]
        expect(mockService.editar).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: MSG_DADOS_INVALIDOS });
      },
    );

    /**
     * Validação: no editar, anonimo é obrigatório (1, 0, true ou false).
     */
    it.each([2, "sim", undefined])(
      "deve retornar status 400 se anonimo for %s",
      async (anonimo) => {
        // [ARRANGE]
        req.params = { id_avaliacao: "1" };
        req.body = { ...bodyValido(), anonimo };

        // [ACT]
        await controller.editar(req as Request, res as Response);

        // [ASSERT]
        expect(mockService.editar).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
          message: MSG_ANONIMO_INVALIDO,
        });
      },
    );

    /**
     * Validação: csat ausente, zero ou fora do intervalo 1-5.
     */
    it.each([undefined, 0, 6])(
      "deve retornar status 400 se csat for %s",
      async (csat) => {
        // [ARRANGE]
        req.params = { id_avaliacao: "1" };
        req.body = { ...bodyValido(), csat };

        // [ACT]
        await controller.editar(req as Request, res as Response);

        // [ASSERT]
        expect(mockService.editar).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: MSG_CSAT_INVALIDO });
      },
    );

    /**
     * Regra de negócio: cliente inexistente -> 404.
     */
    it("deve retornar status 404 se o cliente não for encontrado", async () => {
      // [ARRANGE]
      req.params = { id_avaliacao: "1" };
      req.body = bodyValido();
      vi.mocked(mockService.selecionaIdCliente).mockResolvedValueOnce([] as any);
      vi.mocked(mockService.selecionaIdOrg).mockResolvedValueOnce([
        { id_organizacao: 20 },
      ] as any);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Não há dados com algum dos IDs pesquisados",
      });
    });

    /**
     * Regra de negócio: organização inexistente -> 404.
     */
    it("deve retornar status 404 se a organização não for encontrada", async () => {
      // [ARRANGE]
      req.params = { id_avaliacao: "1" };
      req.body = bodyValido();
      vi.mocked(mockService.selecionaIdCliente).mockResolvedValueOnce([
        { id_cliente: 10 },
      ] as any);
      vi.mocked(mockService.selecionaIdOrg).mockResolvedValueOnce([] as any);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Não há dados com algum dos IDs pesquisados",
      });
    });

    /**
     * Nenhuma linha afetada: avaliação não existe -> 404.
     */
    it("deve retornar status 404 se nenhuma linha for afetada na edição", async () => {
      // [ARRANGE]
      req.params = { id_avaliacao: "999" };
      req.body = bodyValido();
      mockClienteEOrgExistem();
      vi.mocked(mockService.editar).mockResolvedValueOnce({
        affectedRows: 0,
      } as any);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Avaliação não encontrada para edição.",
      });
    });

    /**
     * Tratamento de exceção (instância de Error).
     */
    it("deve retornar status 500 se ocorrer um Error ao editar", async () => {
      // [ARRANGE]
      req.params = { id_avaliacao: "1" };
      req.body = bodyValido();
      mockClienteEOrgExistem();
      vi.mocked(mockService.editar).mockRejectedValueOnce(
        new Error("Falha na atualização"),
      );

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT] Aqui o controller usa return, então status/json são chamados 1 vez
      expect(res.status).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: MSG_ERRO_SERVIDOR,
        errorMessage: "Falha na atualização",
      });
    });

    /**
     * Tratamento de erro desconhecido.
     */
    it("deve retornar status 500 com 'Erro desconhecido' se ocorrer um não-Error ao editar", async () => {
      // [ARRANGE]
      req.params = { id_avaliacao: "1" };
      req.body = bodyValido();
      vi.mocked(mockService.selecionaIdCliente).mockRejectedValueOnce(null);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: MSG_ERRO_SERVIDOR,
        errorMessage: "Erro desconhecido",
      });
    });
  });

  /**
   * Testes do método deletar(req, res):
   * Endpoint DELETE /avaliacao/:id_avaliacao - Exclui uma avaliação.
   */
  describe("deletar", () => {
    /**
     * Caminho feliz: id válido e registro existente -> HTTP 200.
     */
    it("deve excluir a avaliação e retornar status 200", async () => {
      // [ARRANGE]
      req.params = { id_avaliacao: "1" };
      vi.mocked(mockService.selecionaId).mockResolvedValueOnce([
        { id_avaliacao: 1 },
      ] as any);
      const mockDeletado = { affectedRows: 1 };
      vi.mocked(mockService.deletar).mockResolvedValueOnce(mockDeletado as any);

      // [ACT]
      await controller.deletar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaId).toHaveBeenCalledWith(1);
      expect(mockService.deletar).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Avaliação excluída com sucesso!",
        deletado: mockDeletado,
      });
    });

    /**
     * Validação do ID: não numérico, zero ou negativo -> 400 e não exclui.
     * Obs.: o controller consulta selecionaId ANTES de validar o id, por isso
     * o mock precisa devolver um array (senão `.length` lançaria TypeError).
     */
    it.each(["abc", "0", "-1"])(
      "deve retornar status 400 se o id for '%s'",
      async (id) => {
        // [ARRANGE]
        req.params = { id_avaliacao: id };
        vi.mocked(mockService.selecionaId).mockResolvedValueOnce([] as any);

        // [ACT]
        await controller.deletar(req as Request, res as Response);

        // [ASSERT]
        expect(mockService.deletar).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: "ID inválido" });
      },
    );

    /**
     * Registro inexistente: retorna 200 com mensagem informativa (comportamento atual).
     */
    it("deve retornar status 200 com mensagem se o id não existir", async () => {
      // [ARRANGE]
      req.params = { id_avaliacao: "99" };
      vi.mocked(mockService.selecionaId).mockResolvedValueOnce([] as any);

      // [ACT]
      await controller.deletar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.deletar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Não há dados com o id pesquisado",
      });
    });

    /**
     * Tratamento de exceção (instância de Error).
     */
    it("deve retornar status 500 se ocorrer um Error ao excluir", async () => {
      // [ARRANGE]
      req.params = { id_avaliacao: "1" };
      vi.mocked(mockService.selecionaId).mockResolvedValueOnce([
        { id_avaliacao: 1 },
      ] as any);
      vi.mocked(mockService.deletar).mockRejectedValueOnce(
        new Error("Falha ao excluir"),
      );

      // [ACT]
      await controller.deletar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: MSG_ERRO_SERVIDOR,
        errorMessage: "Falha ao excluir",
      });
    });

    /**
     * Tratamento de erro desconhecido.
     */
    it("deve retornar status 500 com 'Erro desconhecido' se ocorrer um não-Error ao excluir", async () => {
      // [ARRANGE]
      req.params = { id_avaliacao: "1" };
      vi.mocked(mockService.selecionaId).mockRejectedValueOnce(undefined);

      // [ACT]
      await controller.deletar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: MSG_ERRO_SERVIDOR,
        errorMessage: "Erro desconhecido",
      });
    });
  });
});