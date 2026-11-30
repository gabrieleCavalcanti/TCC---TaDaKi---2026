
import { describe, it, expect, vi, beforeEach } from 'vitest';
import crypto from 'crypto';
import { RecuperacaoSenhaService } from '../../src/services/recuperacaoSenha.service';

// Mocks dos métodos utilizados pelos serviços
const {
    mockFindByEmail,
    mockInvalidarRecuperacoesAnteriores,
    mockCriarRecuperacao,
    mockBuscarPorToken,
    mockMarcarComoUsado,
    mockAtualizarSenha,
    mockEnviarEmail,
    mockBcryptHash
} = vi.hoisted(() => ({
    mockFindByEmail: vi.fn(),
    mockInvalidarRecuperacoesAnteriores: vi.fn(),
    mockCriarRecuperacao: vi.fn(),
    mockBuscarPorToken: vi.fn(),
    mockMarcarComoUsado: vi.fn(),
    mockAtualizarSenha: vi.fn(),
    mockEnviarEmail: vi.fn(),
    mockBcryptHash: vi.fn()
}));

// Mock do LoginRepository
vi.mock('../../src/repository/LoginRepository', () => ({
    LoginRepository: class {
        findByEmail = mockFindByEmail;
        atualizarSenha = mockAtualizarSenha;
    }
}));

// Mock do RecuperacaoSenhaRepository
vi.mock('../../src/repository/recuperacaoSenha.repository', () => ({
    RecuperacaoSenhaRepository: class {
        invalidarRecuperacoesAnteriores = mockInvalidarRecuperacoesAnteriores;
        criarRecuperacao = mockCriarRecuperacao;
        buscarPorToken = mockBuscarPorToken;
        marcarComoUsado = mockMarcarComoUsado;
    }
}));

// Mock do EmailService
vi.mock('../../src/services/email.service', () => ({
    EmailService: class {
        enviarEmail = mockEnviarEmail;
    }
}));

// Mock do bcrypt
vi.mock('bcryptjs', () => ({
    default: {
        hash: mockBcryptHash
    }
}));

describe('RecuperacaoSenhaService', () => {

    let service: RecuperacaoSenhaService;

    beforeEach(() => {

        // [ARRANGE]
        // Limpa os mocks antes de cada teste.
        vi.clearAllMocks();

        service = new RecuperacaoSenhaService();
    });

    // TESTES DO MÉTODO SOLICITARRECUPERACAO

    it('deve lançar erro quando o e-mail estiver vazio', async () => {

        // [ARRANGE]
        const email = '';

        // [ACT]
        const resultado = service.solicitarRecuperacao(email);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('E-mail é obrigatório');
        expect(mockFindByEmail).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o e-mail não for encontrado', async () => {

        // [ARRANGE]
        const email = 'teste@email.com';

        mockFindByEmail.mockResolvedValueOnce(null);

        // [ACT]
        const resultado = service.solicitarRecuperacao(email);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('E-mail não encontrado');

        expect(mockFindByEmail).toHaveBeenCalledWith(email);
        expect(mockInvalidarRecuperacoesAnteriores).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o ID do usuário não for encontrado', async () => {

        // [ARRANGE]
        const email = 'teste@email.com';

        mockFindByEmail.mockResolvedValueOnce({
            id_pessoa_login: null
        });

        // [ACT]
        const resultado = service.solicitarRecuperacao(email);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('ID do usuário não encontrado');

        expect(mockInvalidarRecuperacoesAnteriores).not.toHaveBeenCalled();
    });

    it('deve solicitar a recuperação de senha com sucesso', async () => {

        // [ARRANGE]
        const email = '  TESTE@EMAIL.COM  ';
        const emailFormatado = 'teste@email.com';
        const id_pessoa_login = 1;

        mockFindByEmail.mockResolvedValueOnce({
            id_pessoa_login
        });

        mockInvalidarRecuperacoesAnteriores.mockResolvedValueOnce(undefined);
        mockCriarRecuperacao.mockResolvedValueOnce(undefined);
        mockEnviarEmail.mockResolvedValueOnce(undefined);

        // [ACT]
        const resultado = await service.solicitarRecuperacao(email);

        // [ASSERT]
        expect(mockFindByEmail).toHaveBeenCalledWith(emailFormatado);

        expect(mockInvalidarRecuperacoesAnteriores)
            .toHaveBeenCalledWith(id_pessoa_login);

        expect(mockCriarRecuperacao).toHaveBeenCalledTimes(1);

        const argumentosCriacao = mockCriarRecuperacao.mock.calls[0];

        expect(argumentosCriacao[0]).toBe(id_pessoa_login);
        expect(argumentosCriacao[1]).toMatch(/^[a-f0-9]{64}$/);
        expect(argumentosCriacao[2]).toBeInstanceOf(Date);

        // Verifica se a expiração foi configurada para aproximadamente 15 minutos.
        const diferencaMinutos =
            (argumentosCriacao[2].getTime() - Date.now()) / 60000;

        expect(diferencaMinutos).toBeGreaterThan(14);
        expect(diferencaMinutos).toBeLessThanOrEqual(15);

        expect(mockEnviarEmail).toHaveBeenCalledWith(
            emailFormatado,
            'Recuperação de senha - TaDaKi',
            expect.stringContaining('Este link é válido por 15 minutos.')
        );

        expect(resultado).toBeUndefined();
    });

    // TESTES DO MÉTODO REDEFINIRSENHA

    it('deve lançar erro quando o token estiver vazio', async () => {

        // [ARRANGE]
        const token = '';
        const novaSenha = 'Senha123';

        // [ACT]
        const resultado = service.redefinirSenha(token, novaSenha);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('Token é obrigatório');

        expect(mockBuscarPorToken).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando a nova senha estiver vazia', async () => {

        // [ARRANGE]
        const token = 'token-teste';
        const novaSenha = '';

        // [ACT]
        const resultado = service.redefinirSenha(token, novaSenha);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('Nova senha é obrigatória');

        expect(mockBuscarPorToken).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o token não for encontrado', async () => {

        // [ARRANGE]
        const token = 'token-teste';
        const novaSenha = 'Senha123';

        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        mockBuscarPorToken.mockResolvedValueOnce([]);

        // [ACT]
        const resultado = service.redefinirSenha(token, novaSenha);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('Token inválido');

        expect(mockBuscarPorToken).toHaveBeenCalledWith(tokenHash);
        expect(mockAtualizarSenha).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o token já tiver sido utilizado', async () => {

        // [ARRANGE]
        const token = 'token-teste';
        const novaSenha = 'Senha123';

        mockBuscarPorToken.mockResolvedValueOnce([
            {
                id_recuperacao: 1,
                id_pessoa_login: 2,
                usado: true,
                data_expiracao: new Date(Date.now() + 60000)
            }
        ]);

        // [ACT]
        const resultado = service.redefinirSenha(token, novaSenha);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('Token já utilizado');

        expect(mockAtualizarSenha).not.toHaveBeenCalled();
        expect(mockMarcarComoUsado).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o token estiver expirado', async () => {

        // [ARRANGE]
        const token = 'token-teste';
        const novaSenha = 'Senha123';

        mockBuscarPorToken.mockResolvedValueOnce([
            {
                id_recuperacao: 1,
                id_pessoa_login: 2,
                usado: false,
                data_expiracao: new Date(Date.now() - 60000)
            }
        ]);

        // [ACT]
        const resultado = service.redefinirSenha(token, novaSenha);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('Token expirado');

        expect(mockAtualizarSenha).not.toHaveBeenCalled();
        expect(mockMarcarComoUsado).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o ID da recuperação não for encontrado', async () => {

        // [ARRANGE]
        const token = 'token-teste';
        const novaSenha = 'Senha123';
        const id_pessoa_login = 2;

        mockBuscarPorToken.mockResolvedValueOnce([
            {
                id_recuperacao: null,
                id_pessoa_login,
                usado: false,
                data_expiracao: new Date(Date.now() + 60000)
            }
        ]);

        mockBcryptHash.mockResolvedValueOnce('senha-hash');

        // [ACT]
        const resultado = service.redefinirSenha(token, novaSenha);

        // [ASSERT]
        await expect(resultado).rejects.toThrow(
            'ID da recuperação não encontrado'
        );

        // O serviço atualiza a senha antes de validar o ID da recuperação.
        expect(mockAtualizarSenha).toHaveBeenCalledWith(
            id_pessoa_login,
            'senha-hash'
        );

        expect(mockMarcarComoUsado).not.toHaveBeenCalled();
    });

    it('deve redefinir a senha com sucesso', async () => {

        // [ARRANGE]
        const token = 'token-teste';
        const novaSenha = 'NovaSenha123';
        const id_recuperacao = 1;
        const id_pessoa_login = 2;
        const passwordHash = 'senha-criptografada';

        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        mockBuscarPorToken.mockResolvedValueOnce([
            {
                id_recuperacao,
                id_pessoa_login,
                usado: false,
                data_expiracao: new Date(Date.now() + 60000)
            }
        ]);

        mockBcryptHash.mockResolvedValueOnce(passwordHash);
        mockAtualizarSenha.mockResolvedValueOnce(undefined);
        mockMarcarComoUsado.mockResolvedValueOnce(undefined);

        // [ACT]
        const resultado = await service.redefinirSenha(token, novaSenha);

        // [ASSERT]
        expect(mockBuscarPorToken).toHaveBeenCalledWith(tokenHash);

        expect(mockBcryptHash).toHaveBeenCalledWith(novaSenha, 10);

        expect(mockAtualizarSenha).toHaveBeenCalledWith(
            id_pessoa_login,
            passwordHash
        );

        expect(mockMarcarComoUsado).toHaveBeenCalledWith(id_recuperacao);

        expect(resultado).toBeUndefined();
    });

});
