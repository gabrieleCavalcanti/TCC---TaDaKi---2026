
import { describe, it, expect } from 'vitest';
import { Contato } from '../../src/models/contato.model';

/**
 * Suíte de testes unitários para a classe de domínio Contato (Model).
 *
 * Testa a instanciação da entidade, seus getters e os métodos
 * de fábrica criar e editar.
 */

describe('Contato Model', () => {

    // TESTES DE INSTANCIAÇÃO

    it('deve instanciar um contato com todos os atributos', () => {
        // [ARRANGE]
        const telefone = '19999999999';
        const email = 'teste@email.com';
        const id_pessoa = 1;
        const id_contato = 10;
        const principal = 1;

        // [ACT]
        const contato = new Contato(
            telefone,
            email,
            id_pessoa,
            id_contato,
            principal
        );

        // [ASSERT]
        expect(contato).toBeInstanceOf(Contato);
        expect(contato.IdContato).toBe(id_contato);
        expect(contato.Telefone).toBe(telefone);
        expect(contato.Email).toBe(email);
        expect(contato.IdPessoa).toBe(id_pessoa);
        expect(contato.Principal).toBe(principal);
    });

    it('deve instanciar um contato sem informar o id_contato', () => {
        // [ARRANGE]
        const telefone = '19988887777';
        const email = 'contato@email.com';
        const id_pessoa = 2;

        // [ACT]
        const contato = new Contato(telefone, email, id_pessoa);

        // [ASSERT]
        expect(contato.IdContato).toBeUndefined();
        expect(contato.Telefone).toBe(telefone);
        expect(contato.Email).toBe(email);
        expect(contato.IdPessoa).toBe(id_pessoa);
    });

    it('deve utilizar 0 como valor padrão para principal', () => {
        // [ARRANGE]
        const telefone = '19977776666';
        const email = 'principal@email.com';
        const id_pessoa = 3;

        // [ACT]
        const contato = new Contato(telefone, email, id_pessoa);

        // [ASSERT]
        expect(contato.Principal).toBe(0);
    });

    // TESTES DOS GETTERS

    it('deve retornar corretamente o telefone', () => {
        // [ARRANGE]
        const telefone = '19999999999';
        const contato = new Contato(telefone, 'teste@email.com', 1);

        // [ACT]
        const resultado = contato.Telefone;

        // [ASSERT]
        expect(resultado).toBe(telefone);
    });

    it('deve retornar corretamente o email', () => {
        // [ARRANGE]
        const email = 'teste@email.com';
        const contato = new Contato('19999999999', email, 1);

        // [ACT]
        const resultado = contato.Email;

        // [ASSERT]
        expect(resultado).toBe(email);
    });

    it('deve retornar corretamente o id da pessoa', () => {
        // [ARRANGE]
        const id_pessoa = 5;
        const contato = new Contato('19999999999', 'teste@email.com', id_pessoa);

        // [ACT]
        const resultado = contato.IdPessoa;

        // [ASSERT]
        expect(resultado).toBe(id_pessoa);
    });

    it('deve retornar corretamente o principal', () => {
        // [ARRANGE]
        const principal = 1;
        const contato = new Contato(
            '19999999999',
            'teste@email.com',
            1,
            undefined,
            principal
        );

        // [ACT]
        const resultado = contato.Principal;

        // [ASSERT]
        expect(resultado).toBe(principal);
    });

    // TESTES DOS MÉTODOS DE FÁBRICA

    it('deve criar um contato utilizando o método criar', () => {
        // [ARRANGE]
        const telefone = '19999999999';
        const email = 'novo@email.com';
        const id_pessoa = 7;

        // [ACT]
        const contato = Contato.criar(telefone, email, id_pessoa);

        // [ASSERT]
        expect(contato).toBeInstanceOf(Contato);
        expect(contato.Telefone).toBe(telefone);
        expect(contato.Email).toBe(email);
        expect(contato.IdPessoa).toBe(id_pessoa);
        expect(contato.IdContato).toBeUndefined();
        expect(contato.Principal).toBe(0);
    });

    it('deve editar um contato utilizando o método editar', () => {
        // [ARRANGE]
        const telefone = '19966665555';
        const email = 'editado@email.com';
        const id_pessoa = 8;
        const id_contato = 15;

        // [ACT]
        const contato = Contato.editar(
            telefone,
            email,
            id_pessoa,
            id_contato
        );

        // [ASSERT]
        expect(contato).toBeInstanceOf(Contato);
        expect(contato.Telefone).toBe(telefone);
        expect(contato.Email).toBe(email);
        expect(contato.IdPessoa).toBe(id_pessoa);
        expect(contato.IdContato).toBe(id_contato);
        expect(contato.Principal).toBe(0);
    });

});
