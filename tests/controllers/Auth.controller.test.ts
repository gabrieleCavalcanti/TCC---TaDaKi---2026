import { describe, it, expect, vi, beforeEach } from "vitest";
import { Request, Response } from "express";

/**
 * Mocks hoisted: o AuthController instancia suas dependências dentro do
 * próprio construtor (new LoginRepository(), new JwtService() ...) e cria o
 * OAuth2Client no escopo do módulo. Por isso mockamos os módulos inteiros,
 * expondo as funções (vi.fn) compartilhadas para configurarmos em cada teste.
 */
const mocks = vi.hoisted(() => ({
  // LoginRepository
  findByUsername: vi.fn(),
  findByEmailAndTipo: vi.fn(),
  createFromGoogle: vi.fn(),
  findById: vi.fn(),
  // JwtService
  gerarTokenAcesso: vi.fn(),
  gerarRefreshToken: vi.fn(),
  verificarRefreshToken: vi.fn(),
  // RecuperacaoSenhaService
  solicitarRecuperacao: vi.fn(),
  redefinirSenha: vi.fn(),
  // bcryptjs
  compare: vi.fn(),
  hash: vi.fn(),
  // google-auth-library
  verifyIdToken: vi.fn(),
}));

vi.mock("../../src/repository/LoginRepository", () => ({
  LoginRepository: class {
    findByUsername = mocks.findByUsername;
    findByEmailAndTipo = mocks.findByEmailAndTipo;
    createFromGoogle = mocks.createFromGoogle;
    findById = mocks.findById;
  },
}));

vi.mock("../../src/utils/JwtService", () => ({
  JwtService: class {
    gerarTokenAcesso = mocks.gerarTokenAcesso;
    gerarRefreshToken = mocks.gerarRefreshToken;
    verificarRefreshToken = mocks.verificarRefreshToken;
  },
}));

vi.mock("../../src/services/recuperacaoSenha.service", () => ({
  RecuperacaoSenhaService: class {
    solicitarRecuperacao = mocks.solicitarRecuperacao;
    redefinirSenha = mocks.redefinirSenha;
  },
}));

vi.mock("bcryptjs", () => ({
  default: { compare: mocks.compare, hash: mocks.hash },
}));

vi.mock("google-auth-library", () => ({
  OAuth2Client: class {
    verifyIdToken = mocks.verifyIdToken;
  },
}));

import { AuthController } from "../../src/controllers/AuthController";

/**
 * Suíte de testes unitários para a classe AuthController.
 *
 * Testa a camada HTTP (Controller) de autenticação: login, login com Google,
 * me, refresh, logout, rota protegida, esqueci minha senha e redefinição de
 * senha. Garante validações de entrada, uso correto dos cookies, repasse de
 * parâmetros às dependências e status HTTP/payloads em fluxos de sucesso,
 * validação e falha/exceção.
 */
describe("AuthController", () => {
  let controller: AuthController;
  let req: Partial<Request>;
  let res: Partial<Response>;

  const usuario = {
    id_pessoa_login: 7,
    username: "joao",
    password_hash: "hash-do-banco",
    tipo: "CLIENTE",
  };

  /**
   * Configura o cenário inicial antes de cada caso de teste:
   * 1. Reseta todos os mocks (evita vazamento de configuração entre testes).
   * 2. Instancia o controller (as dependências já são os mocks acima).
   * 3. Cria Request e Response simulados (incluindo cookie e clearCookie).
   * 4. Suprime o console.error para evitar ruído nos testes de erro 500.
   */
  beforeEach(() => {
    vi.resetAllMocks();

    controller = new AuthController();

    req = {
      body: {},
      query: {},
      params: {},
      cookies: {},
    };

    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
      cookie: vi.fn().mockReturnThis(),
      clearCookie: vi.fn().mockReturnThis(),
    };

    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  /**
   * Testes do método login(req, res):
   * Endpoint POST /auth/login
   */
  describe("login", () => {
    /**
     * Caminho feliz: credenciais válidas -> 200, cookies e tokens.
     */
    it("deve retornar status 200 com usuário, tokens e cookies ao logar", async () => {
      // [ARRANGE]
      req.body = { username: "joao", password: "123456" };
      mocks.findByUsername.mockResolvedValueOnce(usuario);
      mocks.compare.mockResolvedValueOnce(true);
      mocks.gerarTokenAcesso.mockReturnValueOnce("access-token");
      mocks.gerarRefreshToken.mockReturnValueOnce("refresh-token");

      // [ACT]
      await controller.login(req as Request, res as Response);

      // [ASSERT]
      const payloadEsperado = { login_id: 7, username: "joao", tipo: "CLIENTE" };
      expect(mocks.compare).toHaveBeenCalledWith("123456", "hash-do-banco");
      expect(mocks.gerarTokenAcesso).toHaveBeenCalledWith(payloadEsperado);
      expect(mocks.gerarRefreshToken).toHaveBeenCalledWith(payloadEsperado);

      expect(res.cookie).toHaveBeenCalledTimes(2);
      expect(res.cookie).toHaveBeenCalledWith(
        "accessToken",
        "access-token",
        expect.objectContaining({
          httpOnly: true,
          sameSite: "lax",
          maxAge: 15 * 60 * 1000,
        }),
      );
      expect(res.cookie).toHaveBeenCalledWith(
        "refreshToken",
        "refresh-token",
        expect.objectContaining({
          httpOnly: true,
          sameSite: "lax",
          maxAge: 7 * 24 * 60 * 60 * 1000,
        }),
      );

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Login realizado com sucesso",
        user: { id_pessoa_login: 7, username: "joao", tipo: "CLIENTE" },
        token_acesso: "access-token",
        refresh_token: "refresh-token",
      });
    });

    /**
     * O username deve ser "trimado" antes de consultar o repositório.
     */
    it("deve remover espaços do username antes de buscar o usuário", async () => {
      // [ARRANGE]
      req.body = { username: "  joao  ", password: "123456" };
      mocks.findByUsername.mockResolvedValueOnce(usuario);
      mocks.compare.mockResolvedValueOnce(true);

      // [ACT]
      await controller.login(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.findByUsername).toHaveBeenCalledWith("joao");
    });

    /**
     * Validação: username ausente, vazio, só espaços ou não-string.
     */
    it.each([
      ["ausente", undefined],
      ["vazio", ""],
      ["só espaços", "   "],
      ["não string", 123],
    ])("deve retornar status 400 se o username for %s", async (_, valor) => {
      // [ARRANGE]
      req.body = { username: valor, password: "123456" };

      // [ACT]
      await controller.login(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.findByUsername).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Username é obrigatório",
      });
    });

    /**
     * Validação: senha ausente ou não-string.
     */
    it.each([
      ["ausente", undefined],
      ["vazia", ""],
      ["não string", 123456],
    ])("deve retornar status 400 se a senha for %s", async (_, valor) => {
      // [ARRANGE]
      req.body = { username: "joao", password: valor };

      // [ACT]
      await controller.login(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.findByUsername).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Senha é obrigatória",
      });
    });

    /**
     * Usuário inexistente: 401 genérico (não revela se o usuário existe).
     */
    it("deve retornar status 401 se o usuário não for encontrado", async () => {
      // [ARRANGE]
      req.body = { username: "naoexiste", password: "123456" };
      mocks.findByUsername.mockResolvedValueOnce(null);

      // [ACT]
      await controller.login(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.compare).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Credenciais inválidas" });
    });

    /**
     * Senha incorreta: 401 e nenhum token/cookie emitido.
     */
    it("deve retornar status 401 se a senha estiver incorreta", async () => {
      // [ARRANGE]
      req.body = { username: "joao", password: "errada" };
      mocks.findByUsername.mockResolvedValueOnce(usuario);
      mocks.compare.mockResolvedValueOnce(false);

      // [ACT]
      await controller.login(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.gerarTokenAcesso).not.toHaveBeenCalled();
      expect(res.cookie).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Credenciais inválidas" });
    });

    /**
     * Tratamento de exceção (instância de Error).
     */
    it("deve retornar status 500 se ocorrer um Error", async () => {
      // [ARRANGE]
      req.body = { username: "joao", password: "123456" };
      mocks.findByUsername.mockRejectedValueOnce(new Error("Erro de conexão"));

      // [ACT]
      await controller.login(req as Request, res as Response);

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
    it("deve retornar status 500 com 'Erro desconhecido' se ocorrer um não-Error", async () => {
      // [ARRANGE]
      req.body = { username: "joao", password: "123456" };
      mocks.findByUsername.mockRejectedValueOnce("erro string");

      // [ACT]
      await controller.login(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Erro desconhecido",
      });
    });
  });

  /**
   * Testes do método googleLogin(req, res):
   * Endpoint POST /auth/google
   */
  describe("googleLogin", () => {
    const googlePayload = {
      email: "maria@gmail.com",
      email_verified: true,
      name: "Maria Silva",
    };

    /**
     * Configura mocks do "caminho feliz" para os testes que precisam
     * apenas variar um detalhe.
     */
    const prepararSucesso = (user: any = usuario) => {
      mocks.verifyIdToken.mockResolvedValueOnce({
        getPayload: () => googlePayload,
      });
      mocks.findByEmailAndTipo.mockResolvedValueOnce(user);
      mocks.gerarTokenAcesso.mockReturnValueOnce("access-token");
      mocks.gerarRefreshToken.mockReturnValueOnce("refresh-token");
    };

    /**
     * Caminho feliz: usuário já existente.
     */
    it("deve retornar status 200 e logar usuário existente", async () => {
      // [ARRANGE]
      req.body = { token: "google-token", tipo: "CLIENTE" };
      prepararSucesso();

      // [ACT]
      await controller.googleLogin(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.findByEmailAndTipo).toHaveBeenCalledWith(
        "maria@gmail.com",
        "CLIENTE",
      );
      expect(mocks.createFromGoogle).not.toHaveBeenCalled();
      expect(res.cookie).toHaveBeenCalledTimes(2);
      expect(res.status).toHaveBeenCalledWith(200);
      // Obs.: diferente do login normal, a resposta do Google não inclui "tipo"
      expect(res.json).toHaveBeenCalledWith({
        message: "Login realizado com sucesso",
        user: { id_pessoa_login: 7, username: "joao" },
        token_acesso: "access-token",
        refresh_token: "refresh-token",
      });
    });

    /**
     * Valida o token com o Google usando o id token e o client id configurado.
     */
    it("deve validar o token junto ao Google", async () => {
      // [ARRANGE]
      req.body = { token: "google-token" };
      prepararSucesso();

      // [ACT]
      await controller.googleLogin(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.verifyIdToken).toHaveBeenCalledWith(
        expect.objectContaining({ idToken: "google-token" }),
      );
    });

    /**
     * Tipo "ORGANIZACAO" é respeitado.
     */
    it("deve usar o tipo ORGANIZACAO quando informado", async () => {
      // [ARRANGE]
      req.body = { token: "google-token", tipo: "ORGANIZACAO" };
      prepararSucesso({ ...usuario, tipo: "ORGANIZACAO" });

      // [ACT]
      await controller.googleLogin(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.findByEmailAndTipo).toHaveBeenCalledWith(
        "maria@gmail.com",
        "ORGANIZACAO",
      );
    });

    /**
     * Segurança: qualquer tipo diferente de ORGANIZACAO vira CLIENTE.
     */
    it.each([
      ["ausente", undefined],
      ["inválido", "ADMIN"],
    ])("deve assumir CLIENTE quando o tipo for %s", async (_, tipo) => {
      // [ARRANGE]
      req.body = { token: "google-token", tipo };
      prepararSucesso();

      // [ACT]
      await controller.googleLogin(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.findByEmailAndTipo).toHaveBeenCalledWith(
        "maria@gmail.com",
        "CLIENTE",
      );
    });

    /**
     * Conta nova: cria o usuário com senha aleatória (hash) e perfil escolhido.
     */
    it("deve criar o usuário quando ele ainda não existe", async () => {
      // [ARRANGE]
      req.body = { token: "google-token", tipo: "ORGANIZACAO" };
      mocks.verifyIdToken.mockResolvedValueOnce({
        getPayload: () => googlePayload,
      });
      mocks.findByEmailAndTipo.mockResolvedValueOnce(null);
      mocks.hash.mockResolvedValueOnce("hash-aleatorio");
      mocks.createFromGoogle.mockResolvedValueOnce({
        id_pessoa_login: 20,
        username: "maria@gmail.com",
        tipo: "ORGANIZACAO",
      });
      mocks.gerarTokenAcesso.mockReturnValueOnce("access-token");
      mocks.gerarRefreshToken.mockReturnValueOnce("refresh-token");

      // [ACT]
      await controller.googleLogin(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.hash).toHaveBeenCalledTimes(1);
      // a senha aleatória tem 32 bytes em hex = 64 caracteres
      expect(mocks.hash.mock.calls[0][0]).toHaveLength(64);
      expect(mocks.createFromGoogle).toHaveBeenCalledWith({
        nome: "Maria Silva",
        email: "maria@gmail.com",
        password_hash: "hash-aleatorio",
        tipo: "ORGANIZACAO",
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Login realizado com sucesso",
        user: { id_pessoa_login: 20, username: "maria@gmail.com" },
        token_acesso: "access-token",
        refresh_token: "refresh-token",
      });
    });

    /**
     * Sem nome no Google, usa a parte antes do @ do e-mail.
     */
    it("deve usar o prefixo do e-mail como nome quando o Google não envia nome", async () => {
      // [ARRANGE]
      req.body = { token: "google-token" };
      mocks.verifyIdToken.mockResolvedValueOnce({
        getPayload: () => ({ ...googlePayload, name: undefined }),
      });
      mocks.findByEmailAndTipo.mockResolvedValueOnce(null);
      mocks.hash.mockResolvedValueOnce("hash");
      mocks.createFromGoogle.mockResolvedValueOnce(usuario);

      // [ACT]
      await controller.googleLogin(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.createFromGoogle).toHaveBeenCalledWith(
        expect.objectContaining({ nome: "maria" }),
      );
    });

    /**
     * O nome é limitado a 150 caracteres.
     */
    it("deve limitar o nome a 150 caracteres ao criar o usuário", async () => {
      // [ARRANGE]
      req.body = { token: "google-token" };
      mocks.verifyIdToken.mockResolvedValueOnce({
        getPayload: () => ({ ...googlePayload, name: "A".repeat(200) }),
      });
      mocks.findByEmailAndTipo.mockResolvedValueOnce(null);
      mocks.hash.mockResolvedValueOnce("hash");
      mocks.createFromGoogle.mockResolvedValueOnce(usuario);

      // [ACT]
      await controller.googleLogin(req as Request, res as Response);

      // [ASSERT]
      const { nome } = mocks.createFromGoogle.mock.calls[0][0];
      expect(nome).toHaveLength(150);
    });

    /**
     * Validação: token ausente ou não-string.
     */
    it.each([
      ["ausente", undefined],
      ["não string", 123],
    ])("deve retornar status 400 se o token for %s", async (_, token) => {
      // [ARRANGE]
      req.body = { token };

      // [ACT]
      await controller.googleLogin(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.verifyIdToken).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Token do Google é obrigatório",
      });
    });

    /**
     * O Google rejeita o token: 401.
     */
    it("deve retornar status 401 se o token do Google for inválido", async () => {
      // [ARRANGE]
      req.body = { token: "token-invalido" };
      mocks.verifyIdToken.mockRejectedValueOnce(new Error("Invalid token"));

      // [ACT]
      await controller.googleLogin(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.findByEmailAndTipo).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: "Token do Google inválido",
      });
    });

    /**
     * E-mail não verificado ou ausente no payload: 401.
     */
    it.each([
      ["não verificado", { email: "a@a.com", email_verified: false }],
      ["ausente", { email_verified: true }],
      ["com payload vazio", undefined],
    ])("deve retornar status 401 se o e-mail estiver %s", async (_, payload) => {
      // [ARRANGE]
      req.body = { token: "google-token" };
      mocks.verifyIdToken.mockResolvedValueOnce({ getPayload: () => payload });

      // [ACT]
      await controller.googleLogin(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.findByEmailAndTipo).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: "E-mail do Google não verificado",
      });
    });

    /**
     * Falha inesperada (ex.: banco): 500 com mensagem genérica.
     */
    it("deve retornar status 500 se ocorrer um erro ao buscar o usuário", async () => {
      // [ARRANGE]
      req.body = { token: "google-token" };
      mocks.verifyIdToken.mockResolvedValueOnce({
        getPayload: () => googlePayload,
      });
      mocks.findByEmailAndTipo.mockRejectedValueOnce(new Error("Falha no banco"));

      // [ACT]
      await controller.googleLogin(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Não foi possível entrar com o Google.",
      });
    });
  });

  /**
   * Testes do método me(req, res):
   * Endpoint GET /auth/me (requer autenticação)
   */
  describe("me", () => {
    /**
     * Caminho feliz: usuário autenticado e encontrado.
     */
    it("deve retornar status 200 com os dados do usuário", async () => {
      // [ARRANGE]
      (req as any).user = { id_login: 7 };
      mocks.findById.mockResolvedValueOnce(usuario);

      // [ACT]
      await controller.me(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.findById).toHaveBeenCalledWith(7);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Usuário encontrado",
        user: { id_pessoa_login: 7, username: "joao", tipo: "CLIENTE" },
      });
    });

    /**
     * Sem req.user (middleware não populou): 401.
     */
    it("deve retornar status 401 se o usuário não estiver autenticado", async () => {
      // [ARRANGE] req.user não definido

      // [ACT]
      await controller.me(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.findById).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: "Usuário não autenticado",
      });
    });

    /**
     * Token válido mas usuário não existe mais: 404.
     */
    it("deve retornar status 404 se o usuário não for encontrado", async () => {
      // [ARRANGE]
      (req as any).user = { id_login: 99 };
      mocks.findById.mockResolvedValueOnce(null);

      // [ACT]
      await controller.me(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Usuário não encontrado",
      });
    });

    /**
     * Tratamento de exceção (instância de Error).
     */
    it("deve retornar status 500 se ocorrer um Error", async () => {
      // [ARRANGE]
      (req as any).user = { id_login: 7 };
      mocks.findById.mockRejectedValueOnce(new Error("Erro de conexão"));

      // [ACT]
      await controller.me(req as Request, res as Response);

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
    it("deve retornar status 500 com 'Erro desconhecido' se ocorrer um não-Error", async () => {
      // [ARRANGE]
      (req as any).user = { id_login: 7 };
      mocks.findById.mockRejectedValueOnce("erro string");

      // [ACT]
      await controller.me(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Erro desconhecido",
      });
    });
  });

  /**
   * Testes do método refresh(req, res):
   * Endpoint POST /auth/refresh
   */
  describe("refresh", () => {
    const dadosToken = { login_id: 7, username: "joao", tipo: "CLIENTE" };

    /**
     * Caminho feliz: refresh token vindo do cookie.
     */
    it("deve renovar o access token usando o refresh token do cookie", async () => {
      // [ARRANGE]
      req.cookies = { refreshToken: "refresh-cookie" };
      mocks.verificarRefreshToken.mockReturnValueOnce(dadosToken);
      mocks.gerarTokenAcesso.mockReturnValueOnce("novo-access");

      // [ACT]
      await controller.refresh(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.verificarRefreshToken).toHaveBeenCalledWith("refresh-cookie");
      expect(mocks.gerarTokenAcesso).toHaveBeenCalledWith(dadosToken);
      expect(res.cookie).toHaveBeenCalledWith(
        "accessToken",
        "novo-access",
        expect.objectContaining({ httpOnly: true, maxAge: 15 * 60 * 1000 }),
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Token atualizado com sucesso",
      });
    });

    /**
     * Fallback: refresh token vindo do body quando não há cookie.
     */
    it("deve aceitar o refresh token enviado no body", async () => {
      // [ARRANGE]
      req.cookies = {};
      req.body = { refreshToken: "refresh-body" };
      mocks.verificarRefreshToken.mockReturnValueOnce(dadosToken);
      mocks.gerarTokenAcesso.mockReturnValueOnce("novo-access");

      // [ACT]
      await controller.refresh(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.verificarRefreshToken).toHaveBeenCalledWith("refresh-body");
      expect(res.status).toHaveBeenCalledWith(200);
    });

    /**
     * Sem refresh token em lugar nenhum: 401.
     */
    it("deve retornar status 401 se o refresh token não for informado", async () => {
      // [ARRANGE] cookies e body vazios

      // [ACT]
      await controller.refresh(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.verificarRefreshToken).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: "Refresh token não informado",
      });
    });

    /**
     * Token inválido/expirado: o service lança e o controller responde 401.
     */
    it("deve retornar status 401 se o refresh token for inválido ou expirado", async () => {
      // [ARRANGE]
      req.cookies = { refreshToken: "expirado" };
      mocks.verificarRefreshToken.mockImplementationOnce(() => {
        throw new Error("jwt expired");
      });

      // [ACT]
      await controller.refresh(req as Request, res as Response);

      // [ASSERT]
      expect(res.cookie).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: "Refresh token inválido ou expirado",
      });
    });
  });

  /**
   * Testes do método logout(req, res):
   * Endpoint POST /auth/logout
   */
  describe("logout", () => {
    /**
     * Caminho feliz: limpa os dois cookies.
     */
    it("deve limpar os cookies e retornar status 200", async () => {
      // [ACT]
      await controller.logout(req as Request, res as Response);

      // [ASSERT]
      expect(res.clearCookie).toHaveBeenCalledTimes(2);
      expect(res.clearCookie).toHaveBeenCalledWith(
        "accessToken",
        expect.objectContaining({ httpOnly: true, sameSite: "lax" }),
      );
      expect(res.clearCookie).toHaveBeenCalledWith(
        "refreshToken",
        expect.objectContaining({ httpOnly: true, sameSite: "lax" }),
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Logout realizado com sucesso",
      });
    });

    /**
     * Falha ao limpar cookies: 500.
     */
    it("deve retornar status 500 se ocorrer um erro ao limpar os cookies", async () => {
      // [ARRANGE]
      vi.mocked(res.clearCookie as any).mockImplementationOnce(() => {
        throw new Error("Falha");
      });

      // [ACT]
      await controller.logout(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Erro ao realizar logout",
      });
    });
  });

  /**
   * Testes do método rotaProtegida(req, res):
   * Endpoint GET /auth/protegida
   */
  describe("rotaProtegida", () => {
    /**
     * Caminho feliz.
     */
    it("deve retornar status 200 com a mensagem de recurso protegido", async () => {
      // [ACT]
      await controller.rotaProtegida(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Você acessou um recurso protegido",
      });
    });

    /**
     * Tratamento de exceção (instância de Error): força o primeiro res.status a lançar.
     */
    it("deve retornar status 500 se ocorrer um Error", async () => {
      // [ARRANGE]
      vi.mocked(res.status as any).mockImplementationOnce(() => {
        throw new Error("Falha inesperada");
      });

      // [ACT]
      await controller.rotaProtegida(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenLastCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Falha inesperada",
      });
    });

    /**
     * Tratamento de erro desconhecido.
     */
    it("deve retornar status 500 com 'Erro desconhecido' se ocorrer um não-Error", async () => {
      // [ARRANGE]
      vi.mocked(res.status as any).mockImplementationOnce(() => {
        throw "erro string";
      });

      // [ACT]
      await controller.rotaProtegida(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenLastCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Erro desconhecido",
      });
    });
  });

  /**
   * Testes do método forgotPassword(req, res):
   * Endpoint POST /auth/forgot-password
   */
  describe("forgotPassword", () => {
    /**
     * Caminho feliz: solicita a recuperação e responde 200.
     */
    it("deve retornar status 200 ao solicitar a recuperação", async () => {
      // [ARRANGE]
      req.body = { email: "maria@gmail.com" };
      mocks.solicitarRecuperacao.mockResolvedValueOnce("token");

      // [ACT]
      await controller.forgotPassword(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.solicitarRecuperacao).toHaveBeenCalledWith("maria@gmail.com");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "E-mail de recuperação enviado com sucesso",
      });
    });

    /**
     * Validação: e-mail ausente, vazio, só espaços ou não-string.
     */
    it.each([
      ["ausente", undefined],
      ["vazio", ""],
      ["só espaços", "   "],
      ["não string", 123],
    ])("deve retornar status 400 se o e-mail for %s", async (_, email) => {
      // [ARRANGE]
      req.body = { email };

      // [ACT]
      await controller.forgotPassword(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.solicitarRecuperacao).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "E-mail é obrigatório",
      });
    });

    /**
     * Regra de negócio: e-mail não cadastrado -> 404.
     */
    it("deve retornar status 404 se o e-mail não for encontrado", async () => {
      // [ARRANGE]
      req.body = { email: "x@x.com" };
      mocks.solicitarRecuperacao.mockRejectedValueOnce(
        new Error("E-mail não encontrado"),
      );

      // [ACT]
      await controller.forgotPassword(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "E-mail não encontrado",
      });
    });

    /**
     * Qualquer outro Error: 500 com a mensagem do erro.
     */
    it("deve retornar status 500 se ocorrer um Error inesperado", async () => {
      // [ARRANGE]
      req.body = { email: "maria@gmail.com" };
      mocks.solicitarRecuperacao.mockRejectedValueOnce(new Error("SMTP caiu"));

      // [ACT]
      await controller.forgotPassword(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "SMTP caiu",
      });
    });

    /**
     * Tratamento de erro desconhecido.
     */
    it("deve retornar status 500 com 'Erro desconhecido' se ocorrer um não-Error", async () => {
      // [ARRANGE]
      req.body = { email: "maria@gmail.com" };
      mocks.solicitarRecuperacao.mockRejectedValueOnce("erro string");

      // [ACT]
      await controller.forgotPassword(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Erro desconhecido",
      });
    });
  });

  /**
   * Testes do método resetPassword(req, res):
   * Endpoint POST /auth/reset-password
   */
  describe("resetPassword", () => {
    /**
     * Caminho feliz: redefine a senha e responde 200.
     */
    it("deve retornar status 200 ao redefinir a senha", async () => {
      // [ARRANGE]
      req.body = { token: "abc123", novaSenha: "novaSenha@1" };
      mocks.redefinirSenha.mockResolvedValueOnce(undefined);

      // [ACT]
      await controller.resetPassword(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.redefinirSenha).toHaveBeenCalledWith("abc123", "novaSenha@1");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Senha redefinida com sucesso",
      });
    });

    /**
     * Validação: token ausente, vazio, só espaços ou não-string.
     */
    it.each([
      ["ausente", undefined],
      ["vazio", ""],
      ["só espaços", "   "],
      ["não string", 123],
    ])("deve retornar status 400 se o token for %s", async (_, token) => {
      // [ARRANGE]
      req.body = { token, novaSenha: "novaSenha@1" };

      // [ACT]
      await controller.resetPassword(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.redefinirSenha).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Token é obrigatório" });
    });

    /**
     * Validação: nova senha ausente, vazia, só espaços ou não-string.
     */
    it.each([
      ["ausente", undefined],
      ["vazia", ""],
      ["só espaços", "   "],
      ["não string", 123456],
    ])("deve retornar status 400 se a nova senha for %s", async (_, novaSenha) => {
      // [ARRANGE]
      req.body = { token: "abc123", novaSenha };

      // [ACT]
      await controller.resetPassword(req as Request, res as Response);

      // [ASSERT]
      expect(mocks.redefinirSenha).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Nova senha é obrigatória",
      });
    });

    /**
     * Regras de negócio do token: inválido, já utilizado ou expirado -> 400.
     */
    it.each(["Token inválido", "Token já utilizado", "Token expirado"])(
      "deve retornar status 400 com a mensagem '%s'",
      async (mensagem) => {
        // [ARRANGE]
        req.body = { token: "abc123", novaSenha: "novaSenha@1" };
        mocks.redefinirSenha.mockRejectedValueOnce(new Error(mensagem));

        // [ACT]
        await controller.resetPassword(req as Request, res as Response);

        // [ASSERT]
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: mensagem });
      },
    );

    /**
     * Qualquer outro Error: 500 com a mensagem do erro.
     */
    it("deve retornar status 500 se ocorrer um Error inesperado", async () => {
      // [ARRANGE]
      req.body = { token: "abc123", novaSenha: "novaSenha@1" };
      mocks.redefinirSenha.mockRejectedValueOnce(new Error("Falha no banco"));

      // [ACT]
      await controller.resetPassword(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Falha no banco",
      });
    });

    /**
     * Tratamento de erro desconhecido.
     */
    it("deve retornar status 500 com 'Erro desconhecido' se ocorrer um não-Error", async () => {
      // [ARRANGE]
      req.body = { token: "abc123", novaSenha: "novaSenha@1" };
      mocks.redefinirSenha.mockRejectedValueOnce(null);

      // [ACT]
      await controller.resetPassword(req as Request, res as Response);

      // [ASSERT]
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Ocorreu um erro no servidor",
        errorMessage: "Erro desconhecido",
      });
    });
  });
});