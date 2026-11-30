
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EmailService } from '../../src/services/email.service';
import { EnvVar } from '../../src/config/EnvVar';

/**
 * Mock da biblioteca nodemailer.
 * Evita que os testes realizem conexões reais com o serviço de e-mail.
 */
const { mockSendMail, mockCreateTransport } = vi.hoisted(() => ({
    mockSendMail: vi.fn(),
    mockCreateTransport: vi.fn(),
}));

vi.mock('nodemailer', () => ({
    default: {
        createTransport: mockCreateTransport,
    },
}));

/**
 * Suíte de testes unitários para a classe EmailService.
 *
 * A camada de serviço é responsável pelo envio de e-mails utilizando
 * a biblioteca Nodemailer.
 * Aqui utilizamos mocks para simular a criação do transportador
 * e o envio das mensagens, sem realizar envios reais.
 */
describe('EmailService', () => {
    let service: EmailService;

    /**
     * Configuração executada antes de cada teste:
     * Limpa os mocks, configura o retorno simulado do Nodemailer
     * e instancia o serviço.
     */
    beforeEach(() => {
        vi.clearAllMocks();

        mockCreateTransport.mockReturnValue({
            sendMail: mockSendMail,
        });

        service = new EmailService();
    });

    /**
     * Testes do construtor:
     * Valida a configuração do transportador de e-mails.
     */
    describe('constructor', () => {
        it('deve chamar nodemailer.createTransport com as configurações do Gmail', () => {

            // [ASSERT] Verifica se createTransport foi chamado exatamente uma vez
            expect(mockCreateTransport).toHaveBeenCalledTimes(1);

            // [ASSERT] Verifica se o transportador recebeu as configurações corretas
            expect(mockCreateTransport).toHaveBeenCalledWith({
                service: 'gmail',
                auth: {
                    user: EnvVar.EMAIL_USER,
                    pass: EnvVar.EMAIL_PASSWORD,
                },
            });
        });
    });

    /**
     * Testes do método enviarEmail():
     * Valida o envio de um e-mail através do Nodemailer.
     */
    describe('enviarEmail', () => {
        it('deve chamar sendMail com os dados corretos do e-mail', async () => {

            // [ARRANGE] Dados fictícios do e-mail
            const destinatario = 'teste@email.com';
            const assunto = 'Recuperação de senha';
            const mensagem = 'Seu código de recuperação é 123456';

            // Simula o envio bem-sucedido do e-mail
            mockSendMail.mockResolvedValueOnce(undefined);

            // [ACT] Executa o método enviarEmail passando os dados
            const result = await service.enviarEmail(
                destinatario,
                assunto,
                mensagem
            );

            // [ASSERT] Verifica se sendMail foi chamado exatamente uma vez
            expect(mockSendMail).toHaveBeenCalledTimes(1);

            // [ASSERT] Verifica se o e-mail foi enviado com os dados corretos
            expect(mockSendMail).toHaveBeenCalledWith({
                from: `"TaDaKi" <${EnvVar.EMAIL_USER}>`,
                to: destinatario,
                subject: assunto,
                text: mensagem,
            });

            // [ASSERT] Verifica se o método não possui retorno
            expect(result).toBeUndefined();
        });

        /**
         * Valida o comportamento do serviço quando ocorre
         * uma falha durante o envio do e-mail.
         */
        it('deve propagar o erro quando ocorrer uma falha no envio do e-mail', async () => {

            // [ARRANGE] Simula um erro durante o envio
            const mockError = new Error('Erro ao enviar e-mail');

            mockSendMail.mockRejectedValueOnce(mockError);

            // [ACT] Executa o método enviarEmail
            const result = service.enviarEmail(
                'teste@email.com',
                'Recuperação de senha',
                'Mensagem de teste'
            );

            // [ASSERT] Verifica se o serviço propaga o erro recebido
            await expect(result).rejects.toThrow('Erro ao enviar e-mail');

            // [ASSERT] Verifica se sendMail foi chamado exatamente uma vez
            expect(mockSendMail).toHaveBeenCalledTimes(1);
        });
    });
});
