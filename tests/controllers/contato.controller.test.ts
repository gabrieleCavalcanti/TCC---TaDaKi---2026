import { describe, it, expect, vi, beforeEach } from "vitest";
import { ContatoController } from "../../src/controllers/contato.controller";
import { ContatoService } from "../../src/services/contato.service";
import { Request, Response } from "express";

/**
 * Suíte de testes unitários para a classe ContatoController.
 *
 * Testa a camada HTTP (Controller), garantindo que as requisições (Request)
 * sejam validadas e processadas corretamente, os parâmetros sejam repassados
 * ao Service e os status HTTP e payloads (Response) estejam em conformidade
 * tanto em fluxos de sucesso quanto de validação e falha/exceção.
 */
describe("ContatoController", () => {
  let mockService: InstanceType<typeof ContatoService>;
  let controller: ContatoController;
  let req: Partial<Request>;
  let res: Partial<Response>;

  const MSG_DUP_ID = "Mais de um parâmetro informado, prioridade: ID > ID_PESSOA > CAMPO";
  const MSG_DUP_PESSOA = "Mais de um parâmetro informado, prioridade: ID_PESSOA > CAMPO";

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
      selecionaById: vi.fn(),
      selecionaByPessoa: vi.fn(),
      selecionarPorCampo: vi.fn(),
      criar: vi.fn(),
      editar: vi.fn(),
      definirPrincipal: vi.fn(),
      excluir: vi.fn(),
    } as unknown as ContatoService;

    controller = new ContatoController(mockService);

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
   * Endpoint GET /contato[?id=X | ?id_pessoa=Y | ?campo=telefone|email]
   * Prioridade quando mais de um parâmetro é informado: ID > ID_PESSOA > CAMPO
   */
  describe("selecionarTodos", () => {
    const contatoTel = { id_contato: 1, telefone: "11999999999", email: null };
    const contatoEmail = { id_contato: 2, telefone: null, email: "a@a.com" };

    /**
     * Sem parâmetros: lista todos os contatos.
     */
    it("deve retornar status 200 com todos os contatos quando não há parâmetros", async () => {
      // [ARRANGE]
      const mockContatos = [contatoTel, contatoEmail];
      vi.mocked(mockService.selecionarTodos).mockResolvedValueOnce(
        mockContatos as any,
      );

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionarTodos).toHaveBeenCalledTimes(1);
      expect(mockService.selecionaById).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ contatos: mockContatos });
    });

    // ---------- Busca por ID do contato ----------

    /**
     * Com id: converte string -> number e retorna o contato.
     */
    it("deve retornar status 200 com o contato encontrado ao informar um id", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      vi.mocked(mockService.selecionaById).mockResolvedValueOnce([
        contatoTel,
      ] as any);

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaById).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        contatoId: [contatoTel],
        paramDuplicado: null,
      });
    });

    /**
     * Validação do id: não numérico, zero ou negativo.
     */
    it.each([
      ["não numérico", "abc"],
      ["zero", "0"],
      ["negativo", "-1"],
    ])("deve retornar status 400 se o id for %s", async (_, id) => {
      // [ARRANGE]
      req.query = { id };

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaById).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "ID do contato inválido",
      });
    });

    /**
     * Id inexistente: 404.
     */
    it("deve retornar status 404 se o contato não for localizado", async () => {
      // [ARRANGE]
      req.query = { id: "99" };
      vi.mocked(mockService.selecionaById).mockResolvedValueOnce([] as any);

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Contato não localizado",
      });
    });

    /**
     * Prioridade: id + id_pessoa -> usa o id e avisa sobre parâmetro duplicado.
     */
    it("deve priorizar o id e informar parâmetro duplicado quando vier com id_pessoa", async () => {
      // [ARRANGE]
      req.query = { id: "1", id_pessoa: "5" };
      vi.mocked(mockService.selecionaById).mockResolvedValueOnce([
        contatoTel,
      ] as any);

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaById).toHaveBeenCalledWith(1);
      expect(mockService.selecionaByPessoa).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        contatoId: [contatoTel],
        paramDuplicado: MSG_DUP_ID,
      });
    });

    /**
     * Prioridade: id + campo -> usa o id e avisa sobre parâmetro duplicado.
     */
    it("deve priorizar o id e informar parâmetro duplicado quando vier com campo", async () => {
      // [ARRANGE]
      req.query = { id: "1", campo: "email" };
      vi.mocked(mockService.selecionaById).mockResolvedValueOnce([
        contatoTel,
      ] as any);

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionarPorCampo).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        contatoId: [contatoTel],
        paramDuplicado: MSG_DUP_ID,
      });
    });

    // ---------- Busca por ID da pessoa ----------

    /**
     * Com id_pessoa: lista os contatos da pessoa.
     */
    it("deve retornar status 200 com os contatos da pessoa", async () => {
      // [ARRANGE]
      req.query = { id_pessoa: "5" };
      vi.mocked(mockService.selecionaByPessoa).mockResolvedValueOnce([
        contatoTel,
        contatoEmail,
      ] as any);

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaByPessoa).toHaveBeenCalledWith(5);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        contatoPessoa: [contatoTel, contatoEmail],
        paramDuplicado: null,
      });
    });

    /**
     * Validação do id_pessoa: não numérico, zero, negativo ou decimal.
     */
    it.each([
      ["não numérico", "abc"],
      ["zero", "0"],
      ["negativo", "-1"],
      ["decimal", "1.5"],
    ])("deve retornar status 400 se o id_pessoa for %s", async (_, id_pessoa) => {
      // [ARRANGE]
      req.query = { id_pessoa };

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaByPessoa).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "ID da pessoa inválido",
      });
    });

    /**
     * Com id_pessoa + campo inválido: 400 antes de chamar o service.
     */
    it("deve retornar status 400 se o campo for inválido junto com id_pessoa", async () => {
      // [ARRANGE]
      req.query = { id_pessoa: "5", campo: "whatsapp" };

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionaByPessoa).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Campo inválido. Use telefone ou email",
      });
    });

    /**
     * Filtra apenas os contatos com telefone.
     */
    it("deve filtrar somente telefones quando campo=telefone", async () => {
      // [ARRANGE]
      req.query = { id_pessoa: "5", campo: "telefone" };
      vi.mocked(mockService.selecionaByPessoa).mockResolvedValueOnce([
        contatoTel,
        contatoEmail,
      ] as any);

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT] Comportamento atual: o aviso de duplicidade não é enviado nesse fluxo
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        contatoPessoa: [contatoTel],
        paramDuplicado: null,
      });
    });

    /**
     * Filtra apenas os contatos com e-mail.
     */
    it("deve filtrar somente e-mails quando campo=email", async () => {
      // [ARRANGE]
      req.query = { id_pessoa: "5", campo: "email" };
      vi.mocked(mockService.selecionaByPessoa).mockResolvedValueOnce([
        contatoTel,
        contatoEmail,
      ] as any);

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        contatoPessoa: [contatoEmail],
        paramDuplicado: null,
      });
    });

    /**
     * Pessoa sem nenhum contato: 404 com mensagem genérica.
     */
    it("deve retornar status 404 se a pessoa não tiver contatos", async () => {
      // [ARRANGE]
      req.query = { id_pessoa: "5" };
      vi.mocked(mockService.selecionaByPessoa).mockResolvedValueOnce([] as any);

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Nenhum contato encontrado para esta pessoa",
      });
    });

    /**
     * Pessoa sem contatos do tipo filtrado: 404 citando o campo.
     */
    it("deve retornar status 404 citando o campo quando o filtro não encontra nada", async () => {
      // [ARRANGE] Só existe e-mail, mas o filtro pede telefone
      req.query = { id_pessoa: "5", campo: "telefone" };
      vi.mocked(mockService.selecionaByPessoa).mockResolvedValueOnce([
        contatoEmail,
      ] as any);

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Nenhum telefone encontrado para esta pessoa",
      });
    });

    // ---------- Busca somente por campo ----------

    /**
     * Com campo válido: delega ao service e usa o nome do campo como chave.
     */
    it.each(["telefone", "email"])(
      "deve retornar status 200 com a lista de %s quando informado apenas o campo",
      async (campo) => {
        // [ARRANGE]
        req.query = { campo };
        const mockResultado = [{ valor: "x" }];
        vi.mocked(mockService.selecionarPorCampo).mockResolvedValueOnce(
          mockResultado as any,
        );

        // [ACT]
        await controller.selecionarTodos(req as Request, res as Response);

        // [ASSERT]
        expect(mockService.selecionarPorCampo).toHaveBeenCalledWith(campo);
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
          [campo]: mockResultado,
          paramDuplicado: null,
        });
      },
    );

    /**
     * Campo inválido sozinho: 400.
     */
    it("deve retornar status 400 se o campo for inválido", async () => {
      // [ARRANGE]
      req.query = { campo: "whatsapp" };

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.selecionarPorCampo).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Campo inválido. Use telefone ou email",
      });
    });

    // ---------- Exceções ----------

    /**
     * Tratamento de exceção (instância de Error).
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
        errorMessage: "Erro de conexão",
      });
    });

    /**
     * Tratamento de erro desconhecido.
     */
    it("deve retornar status 500 com 'Erro desconhecido' se o serviço lançar um não-Error", async () => {
      // [ARRANGE]
      vi.mocked(mockService.selecionarTodos).mockRejectedValueOnce("erro string");

      // [ACT]
      await controller.selecionarTodos(req as Request, res as Response);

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
   * Endpoint POST /contato - Exige exatamente um: telefone OU email.
   */
  describe("criar", () => {
    /**
     * Caminho feliz com telefone (campo é "trimado" e o e-mail vira null).
     */
    it("deve criar contato com telefone e retornar status 201", async () => {
      // [ARRANGE]
      req.body = { telefone: " 11999999999 ", id_pessoa: "5" };
      const mockNovo = { insertId: 1 };
      vi.mocked(mockService.criar).mockResolvedValueOnce(mockNovo as any);

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.criar).toHaveBeenCalledWith({
        telefone: "11999999999",
        email: null,
        id_pessoa: 5,
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: "Contato criado com sucesso",
        novo: mockNovo,
      });
    });

    /**
     * Caminho feliz com e-mail (o telefone vira null).
     */
    it("deve criar contato com email e retornar status 201", async () => {
      // [ARRANGE]
      req.body = { email: "a@a.com", id_pessoa: 5 };
      vi.mocked(mockService.criar).mockResolvedValueOnce({ insertId: 2 } as any);

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.criar).toHaveBeenCalledWith({
        telefone: null,
        email: "a@a.com",
        id_pessoa: 5,
      });
      expect(res.status).toHaveBeenCalledWith(201);
    });

    /**
     * Validação: precisa vir exatamente um dos dois campos.
     */
    it.each([
      ["ambos informados", { telefone: "11999999999", email: "a@a.com" }],
      ["nenhum informado", {}],
      ["ambos vazios", { telefone: "", email: "" }],
      ["ambos só com espaços", { telefone: "  ", email: "  " }],
    ])("deve retornar status 400 se %s", async (_, corpo) => {
      // [ARRANGE]
      req.body = { ...corpo, id_pessoa: 5 };

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.criar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Informe somente um: telefone ou email",
      });
    });

    /**
     * Validação do id_pessoa: ausente, zero ou negativo.
     */
    it.each([
      ["ausente", undefined],
      ["zero", 0],
      ["negativo", -1],
    ])("deve retornar status 400 se o id_pessoa for %s", async (_, id_pessoa) => {
      // [ARRANGE]
      req.body = { telefone: "11999999999", id_pessoa };

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.criar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "ID da pessoa inválido",
      });
    });

    /**
     * Erros de negócio vindos do service (instância de Error) viram 400.
     */
    it("deve retornar status 400 com a mensagem do Error lançado pelo service", async () => {
      // [ARRANGE]
      req.body = { telefone: "11999999999", id_pessoa: 5 };
      vi.mocked(mockService.criar).mockRejectedValueOnce(
        new Error("Pessoa não encontrada"),
      );

      // [ACT]
      await controller.criar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Pessoa não encontrada",
      });
    });

    /**
     * Erro desconhecido (não-Error): 500 genérico.
     */
    it("deve retornar status 500 se o service lançar um não-Error", async () => {
      // [ARRANGE]
      req.body = { telefone: "11999999999", id_pessoa: 5 };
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
   * Endpoint PUT /contato?id=X - Exige exatamente um: telefone OU email.
   */
  describe("editar", () => {
    /**
     * Caminho feliz.
     */
    it("deve editar o contato e retornar status 200 com o resultado", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      req.body = { email: " novo@a.com ", id_pessoa: "5" };
      const mockAlterado = { affectedRows: 1 };
      vi.mocked(mockService.editar).mockResolvedValueOnce(mockAlterado as any);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).toHaveBeenCalledWith(1, {
        telefone: null,
        email: "novo@a.com",
        id_pessoa: 5,
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Contato alterado com sucesso",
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
      req.body = { telefone: "11999999999", id_pessoa: 5 };

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "ID do contato inválido",
      });
    });

    /**
     * Validação: precisa vir exatamente um dos dois campos.
     */
    it.each([
      ["ambos informados", { telefone: "11999999999", email: "a@a.com" }],
      ["nenhum informado", {}],
    ])("deve retornar status 400 se %s", async (_, corpo) => {
      // [ARRANGE]
      req.query = { id: "1" };
      req.body = { ...corpo, id_pessoa: 5 };

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Informe somente um: telefone ou email",
      });
    });

    /**
     * Validação do id_pessoa: ausente, zero ou negativo.
     */
    it.each([
      ["ausente", undefined],
      ["zero", 0],
      ["negativo", -1],
    ])("deve retornar status 400 se o id_pessoa for %s", async (_, id_pessoa) => {
      // [ARRANGE]
      req.query = { id: "1" };
      req.body = { telefone: "11999999999", id_pessoa };

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.editar).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "ID da pessoa inválido",
      });
    });

    /**
     * Nenhuma linha afetada: contato inexistente -> 404.
     */
    it("deve retornar status 404 se nenhum contato for alterado", async () => {
      // [ARRANGE]
      req.query = { id: "99" };
      req.body = { telefone: "11999999999", id_pessoa: 5 };
      vi.mocked(mockService.editar).mockResolvedValueOnce({
        affectedRows: 0,
      } as any);

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Contato não localizado",
      });
    });

    /**
     * Erros de negócio vindos do service (instância de Error) viram 400.
     */
    it("deve retornar status 400 com a mensagem do Error lançado pelo service", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      req.body = { telefone: "11999999999", id_pessoa: 5 };
      vi.mocked(mockService.editar).mockRejectedValueOnce(
        new Error("Telefone inválido"),
      );

      // [ACT]
      await controller.editar(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Telefone inválido" });
    });

    /**
     * Erro desconhecido (não-Error): 500 genérico.
     */
    it("deve retornar status 500 se o service lançar um não-Error", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      req.body = { telefone: "11999999999", id_pessoa: 5 };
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
   * Testes do método definirPrincipal(req, res):
   * Endpoint PATCH /contato/principal?id=X  (body: { id_pessoa })
   */
  describe("definirPrincipal", () => {
    /**
     * Caminho feliz.
     */
    it("deve definir o contato principal e retornar status 200", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      req.body = { id_pessoa: "5" };
      vi.mocked(mockService.definirPrincipal).mockResolvedValueOnce(true as any);

      // [ACT]
      await controller.definirPrincipal(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.definirPrincipal).toHaveBeenCalledWith(1, 5);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Contato principal atualizado com sucesso",
      });
    });

    /**
     * Validação: id do contato ou da pessoa inválido (não inteiro, zero, negativo, ausente).
     */
    it.each([
      ["id não numérico", "abc", 5],
      ["id zero", "0", 5],
      ["id negativo", "-1", 5],
      ["id decimal", "1.5", 5],
      ["id ausente", undefined, 5],
      ["id_pessoa não numérico", "1", "abc"],
      ["id_pessoa zero", "1", 0],
      ["id_pessoa negativo", "1", -3],
      ["id_pessoa decimal", "1", 2.5],
      ["id_pessoa ausente", "1", undefined],
    ])("deve retornar status 400 se %s", async (_, id, id_pessoa) => {
      // [ARRANGE]
      req.query = id === undefined ? {} : { id };
      req.body = { id_pessoa };

      // [ACT]
      await controller.definirPrincipal(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.definirPrincipal).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "ID do contato ou da pessoa inválido",
      });
    });

    /**
     * Service retorna falsy: contato não pertence à pessoa -> 404.
     */
    it("deve retornar status 404 se o contato não for encontrado para a pessoa", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      req.body = { id_pessoa: 5 };
      vi.mocked(mockService.definirPrincipal).mockResolvedValueOnce(
        false as any,
      );

      // [ACT]
      await controller.definirPrincipal(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Contato não encontrado para esta pessoa",
      });
    });

    /**
     * Qualquer exceção: 500 genérico (sem diferenciar Error de não-Error).
     */
    it("deve retornar status 500 se o service lançar um Error", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      req.body = { id_pessoa: 5 };
      vi.mocked(mockService.definirPrincipal).mockRejectedValueOnce(
        new Error("Falha na atualização"),
      );

      // [ACT]
      await controller.definirPrincipal(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
      });
    });
  });

  /**
   * Testes do método excluir(req, res):
   * Endpoint DELETE /contato?id=X
   */
  describe("excluir", () => {
    /**
     * Caminho feliz.
     */
    it("deve excluir o contato e retornar status 200 com o resultado", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      const mockExcluido = { affectedRows: 1 };
      vi.mocked(mockService.excluir).mockResolvedValueOnce(mockExcluido as any);

      // [ACT]
      await controller.excluir(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.excluir).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Contato excluído com sucesso",
        excluido: mockExcluido,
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

      // [ACT]
      await controller.excluir(req as Request, res as Response);

      // [ASSERT]
      expect(mockService.excluir).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "ID do contato inválido",
      });
    });

    /**
     * Nenhuma linha afetada: contato inexistente -> 404.
     */
    it("deve retornar status 404 se nenhum contato for excluído", async () => {
      // [ARRANGE]
      req.query = { id: "99" };
      vi.mocked(mockService.excluir).mockResolvedValueOnce({
        affectedRows: 0,
      } as any);

      // [ACT]
      await controller.excluir(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Contato não localizado",
      });
    });

    /**
     * Tratamento de exceção (instância de Error): 500 com a mensagem do erro.
     */
    it("deve retornar status 500 com a mensagem do Error lançado pelo service", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      vi.mocked(mockService.excluir).mockRejectedValueOnce(
        new Error("Contato vinculado a outro registro"),
      );

      // [ACT]
      await controller.excluir(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledTimes(1);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Contato vinculado a outro registro",
      });
    });

    /**
     * Erro desconhecido (não-Error): 500 genérico.
     */
    it("deve retornar status 500 se o service lançar um não-Error", async () => {
      // [ARRANGE]
      req.query = { id: "1" };
      vi.mocked(mockService.excluir).mockRejectedValueOnce("erro string");

      // [ACT]
      await controller.excluir(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
      });
    });
  });
});