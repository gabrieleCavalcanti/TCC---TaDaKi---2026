
import { describe, it, expect } from 'vitest';
import { Organizacao } from '../../src/models/organizacao.model';

/**
 * Suíte de testes unitários para a classe de domínio Organizacao (Model).
 *
 * Testa a instanciação da entidade, seus getters e os métodos
 * de fábrica criar e editar.
 */

describe('Organizacao Model', () => {

    // TESTES DE INSTANCIAÇÃO

    it('deve instanciar uma organização com todos os atributos', () => {
        // [ARRANGE]
        const id_area_atuacao = 1;
        const data_criacao = new Date('2026-01-15T10:00:00');
        const id_pessoa = 2;
        const cpf = '12345678900';
        const cnpj = '12345678000199';
        const id_organizacao = 10;

        // [ACT]
        const organizacao = new Organizacao(
            id_area_atuacao,
            data_criacao,
            id_pessoa,
            cpf,
            cnpj,
            id_organizacao
        );

        // [ASSERT]
        expect(organizacao).toBeInstanceOf(Organizacao);
        expect(organizacao.IdAreaAtuacao).toBe(id_area_atuacao);
        expect(organizacao.DataCriacao).toBe(data_criacao);
        expect(organizacao.IdPessoa).toBe(id_pessoa);
        expect(organizacao.Cpf).toBe(cpf);
        expect(organizacao.Cnpj).toBe(cnpj);
        expect(organizacao.IdOrganizacao).toBe(id_organizacao);
    });

    it('deve instanciar uma organização sem CPF, CNPJ e ID', () => {
        // [ARRANGE]
        const id_area_atuacao = 3;
        const data_criacao = new Date('2026-02-10T09:00:00');
        const id_pessoa = 4;

        // [ACT]
        const organizacao = new Organizacao(
            id_area_atuacao,
            data_criacao,
            id_pessoa
        );

        // [ASSERT]
        expect(organizacao.IdAreaAtuacao).toBe(id_area_atuacao);
        expect(organizacao.DataCriacao).toBe(data_criacao);
        expect(organizacao.IdPessoa).toBe(id_pessoa);
        expect(organizacao.Cpf).toBeUndefined();
        expect(organizacao.Cnpj).toBeUndefined();
        expect(organizacao.IdOrganizacao).toBeUndefined();
    });

    // TESTES DOS GETTERS

    it('deve retornar corretamente o id da pessoa', () => {
        // [ARRANGE]
        const organizacao = new Organizacao(
            1, new Date(), 5
        );

        // [ACT]
        const resultado = organizacao.IdPessoa;

        // [ASSERT]
        expect(resultado).toBe(5);
    });

    it('deve retornar corretamente o id da área de atuação', () => {
        // [ARRANGE]
        const organizacao = new Organizacao(
            7, new Date(), 1
        );

        // [ACT]
        const resultado = organizacao.IdAreaAtuacao;

        // [ASSERT]
        expect(resultado).toBe(7);
    });

    it('deve retornar corretamente o CPF', () => {
        // [ARRANGE]
        const cpf = '12345678900';
        const organizacao = new Organizacao(
            1, new Date(), 2, cpf
        );

        // [ACT]
        const resultado = organizacao.Cpf;

        // [ASSERT]
        expect(resultado).toBe(cpf);
    });

    it('deve retornar corretamente o CNPJ', () => {
        // [ARRANGE]
        const cnpj = '12345678000199';
        const organizacao = new Organizacao(
            1, new Date(), 2, undefined, cnpj
        );

        // [ACT]
        const resultado = organizacao.Cnpj;

        // [ASSERT]
        expect(resultado).toBe(cnpj);
    });

    it('deve retornar corretamente o id da organização', () => {
        // [ARRANGE]
        const id_organizacao = 15;
        const organizacao = new Organizacao(
            1, new Date(), 2, undefined, undefined, id_organizacao
        );

        // [ACT]
        const resultado = organizacao.IdOrganizacao;

        // [ASSERT]
        expect(resultado).toBe(id_organizacao);
    });

    it('deve retornar corretamente a data de criação', () => {
        // [ARRANGE]
        const data_criacao = new Date('2026-03-20T12:00:00');
        const organizacao = new Organizacao(
            1, data_criacao, 2
        );

        // [ACT]
        const resultado = organizacao.DataCriacao;

        // [ASSERT]
        expect(resultado).toBe(data_criacao);
    });

    // TESTES DOS MÉTODOS DE FÁBRICA

    it('deve criar uma organização utilizando o método criar', () => {
        // [ARRANGE]
        const id_area_atuacao = 2;
        const data_criacao = new Date('2026-04-10T10:00:00');
        const id_pessoa = 5;
        const cpf = '98765432100';
        const cnpj = '98765432000199';

        // [ACT]
        const organizacao = Organizacao.criar(
            id_area_atuacao,
            data_criacao,
            id_pessoa,
            cpf,
            cnpj
        );

        // [ASSERT]
        expect(organizacao).toBeInstanceOf(Organizacao);
        expect(organizacao.IdAreaAtuacao).toBe(id_area_atuacao);
        expect(organizacao.DataCriacao).toBe(data_criacao);
        expect(organizacao.IdPessoa).toBe(id_pessoa);
        expect(organizacao.Cpf).toBe(cpf);
        expect(organizacao.Cnpj).toBe(cnpj);
        expect(organizacao.IdOrganizacao).toBeUndefined();
    });

    it('deve editar uma organização utilizando o método editar', () => {
        // [ARRANGE]
        const id_area_atuacao = 3;
        const data_criacao = new Date('2026-05-15T10:00:00');
        const id_organizacao = 20;
        const cpf = '12345678900';
        const cnpj = '12345678000199';

        // [ACT]
        const organizacao = Organizacao.editar(
            id_area_atuacao,
            data_criacao,
            id_organizacao,
            cpf,
            cnpj
        );

        // [ASSERT]
        expect(organizacao).toBeInstanceOf(Organizacao);
        expect(organizacao.IdAreaAtuacao).toBe(id_area_atuacao);
        expect(organizacao.DataCriacao).toBe(data_criacao);
        expect(organizacao.IdPessoa).toBe(id_organizacao);
        expect(organizacao.Cpf).toBe(cpf);
        expect(organizacao.Cnpj).toBe(cnpj);
        expect(organizacao.IdOrganizacao).toBeUndefined();
    });

});
