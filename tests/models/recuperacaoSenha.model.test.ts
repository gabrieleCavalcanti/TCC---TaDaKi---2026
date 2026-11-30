
import { describe, it, expect } from 'vitest';
import { RecuperacaoSenha } from '../../src/models/recuperacaoSenha.model';

/**
 * Suíte de testes unitários para a classe de domínio RecuperacaoSenha (Model).
 *
 * Testa a instanciação da entidade, seus getters, o valor padrão
 * do atributo usado e as validações do método de fábrica criar.
 */

describe('RecuperacaoSenha Model', () => {

    // TESTES DE INSTANCIAÇÃO

    it('deve instanciar uma recuperação de senha com todos os atributos', () => {
        // [ARRANGE]
        const id_pessoa_login = 1;
        const token_hash = 'hash-token-123';
        const data_expiracao = new Date('2026-12-01T10:00:00');
        const usado = true;
        const id_recuperacao = 10;

        // [ACT]
        const recuperacao = new RecuperacaoSenha(
            id_pessoa_login,
            token_hash,
            data_expiracao,
            usado,
            id_recuperacao
        );

        // [ASSERT]
        expect(recuperacao).toBeInstanceOf(RecuperacaoSenha);
        expect(recuperacao.id_recuperacao).toBe(id_recuperacao);
        expect(recuperacao.id_pessoa_login).toBe(id_pessoa_login);
        expect(recuperacao.token_hash).toBe(token_hash);
        expect(recuperacao.data_expiracao).toBe(data_expiracao);
        expect(recuperacao.usado).toBe(usado);
    });

    it('deve instanciar uma recuperação sem informar o id_recuperacao', () => {
        // [ARRANGE]
        const id_pessoa_login = 2;
        const token_hash = 'hash-token-456';
        const data_expiracao = new Date('2026-12-02T10:00:00');

        // [ACT]
        const recuperacao = new RecuperacaoSenha(
            id_pessoa_login,
            token_hash,
            data_expiracao
        );

        // [ASSERT]
        expect(recuperacao.id_recuperacao).toBeUndefined();
        expect(recuperacao.id_pessoa_login).toBe(id_pessoa_login);
        expect(recuperacao.token_hash).toBe(token_hash);
        expect(recuperacao.data_expiracao).toBe(data_expiracao);
        expect(recuperacao.usado).toBe(false);
    });

    it('deve utilizar false como valor padrão para usado', () => {
        // [ARRANGE]
        const data_expiracao = new Date('2026-12-03T10:00:00');

        // [ACT]
        const recuperacao = new RecuperacaoSenha(
            3,
            'hash-token-789',
            data_expiracao
        );

        // [ASSERT]
        expect(recuperacao.usado).toBe(false);
    });

    // TESTES DOS GETTERS

    it('deve retornar corretamente o id da recuperação', () => {
        // [ARRANGE]
        const recuperacao = new RecuperacaoSenha(
            1, 'hash-token', new Date(), false, 15
        );

        // [ACT]
        const resultado = recuperacao.id_recuperacao;

        // [ASSERT]
        expect(resultado).toBe(15);
    });

    it('deve retornar corretamente o id da pessoa login', () => {
        // [ARRANGE]
        const recuperacao = new RecuperacaoSenha(
            5, 'hash-token', new Date()
        );

        // [ACT]
        const resultado = recuperacao.id_pessoa_login;

        // [ASSERT]
        expect(resultado).toBe(5);
    });

    it('deve retornar corretamente o token hash', () => {
        // [ARRANGE]
        const token_hash = 'hash-token-teste';
        const recuperacao = new RecuperacaoSenha(
            1, token_hash, new Date()
        );

        // [ACT]
        const resultado = recuperacao.token_hash;

        // [ASSERT]
        expect(resultado).toBe(token_hash);
    });

    it('deve retornar corretamente a data de expiração', () => {
        // [ARRANGE]
        const data_expiracao = new Date('2026-12-10T15:00:00');
        const recuperacao = new RecuperacaoSenha(
            1, 'hash-token', data_expiracao
        );

        // [ACT]
        const resultado = recuperacao.data_expiracao;

        // [ASSERT]
        expect(resultado).toBe(data_expiracao);
    });

    it('deve retornar corretamente o status de usado', () => {
        // [ARRANGE]
        const recuperacao = new RecuperacaoSenha(
            1, 'hash-token', new Date(), true
        );

        // [ACT]
        const resultado = recuperacao.usado;

        // [ASSERT]
        expect(resultado).toBe(true);
    });

    // TESTES DO MÉTODO DE FÁBRICA CRIAR

    it('deve criar uma recuperação de senha utilizando o método criar', () => {
        // [ARRANGE]
        const id_pessoa_login = 4;
        const token_hash = 'hash-token-criacao';
        const data_expiracao = new Date('2026-12-15T10:00:00');

        // [ACT]
        const recuperacao = RecuperacaoSenha.criar(
            id_pessoa_login,
            token_hash,
            data_expiracao
        );

        // [ASSERT]
        expect(recuperacao).toBeInstanceOf(RecuperacaoSenha);
        expect(recuperacao.id_pessoa_login).toBe(id_pessoa_login);
        expect(recuperacao.token_hash).toBe(token_hash);
        expect(recuperacao.data_expiracao).toBe(data_expiracao);
        expect(recuperacao.usado).toBe(false);
        expect(recuperacao.id_recuperacao).toBeUndefined();
    });

    it('deve lançar erro ao criar uma recuperação com id_pessoa_login igual a zero', () => {
        // [ARRANGE]
        const id_pessoa_login = 0;

        // [ACT] e [ASSERT]
        expect(() => RecuperacaoSenha.criar(
            id_pessoa_login,
            'hash-token',
            new Date()
        )).toThrow('ID do usuário inválido');
    });

    it('deve lançar erro ao criar uma recuperação com id_pessoa_login negativo', () => {
        // [ARRANGE]
        const id_pessoa_login = -1;

        // [ACT] e [ASSERT]
        expect(() => RecuperacaoSenha.criar(
            id_pessoa_login,
            'hash-token',
            new Date()
        )).toThrow('ID do usuário inválido');
    });

    it('deve lançar erro ao criar uma recuperação sem token', () => {
        // [ARRANGE]
        const token_hash = '';

        // [ACT] e [ASSERT]
        expect(() => RecuperacaoSenha.criar(
            1,
            token_hash,
            new Date()
        )).toThrow('Token inválido');
    });

    it('deve lançar erro ao criar uma recuperação com token contendo apenas espaços', () => {
        // [ARRANGE]
        const token_hash = '   ';

        // [ACT] e [ASSERT]
        expect(() => RecuperacaoSenha.criar(
            1,
            token_hash,
            new Date()
        )).toThrow('Token inválido');
    });

    it('deve lançar erro ao criar uma recuperação sem data de expiração', () => {
        // [ARRANGE]
        const data_expiracao = null as unknown as Date;

        // [ACT] e [ASSERT]
        expect(() => RecuperacaoSenha.criar(
            1,
            'hash-token',
            data_expiracao
        )).toThrow('Data de expiração inválida');
    });

});
