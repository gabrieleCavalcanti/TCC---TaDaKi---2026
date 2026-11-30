
import { describe, it, expect } from 'vitest';
import { Favorito } from '../../src/models/favoritos.model';

/**
 * Suíte de testes unitários para a classe de domínio Favorito (Model).
 *
 * Testa a instanciação da entidade, seus getters e o método
 * de fábrica criar.
 */

describe('Favorito Model', () => {

    // TESTES DE INSTANCIAÇÃO

    it('deve instanciar um favorito com todos os atributos', () => {
        // [ARRANGE]
        const id_cliente = 1;
        const id_organizacao = 5;
        const id_favorito = 10;

        // [ACT]
        const favorito = new Favorito(
            id_cliente,
            id_organizacao,
            id_favorito
        );

        // [ASSERT]
        expect(favorito).toBeInstanceOf(Favorito);
        expect(favorito.IdFavorito).toBe(id_favorito);
        expect(favorito.IdCliente).toBe(id_cliente);
        expect(favorito.IdOrganizacao).toBe(id_organizacao);
    });

    it('deve instanciar um favorito sem informar o id_favorito', () => {
        // [ARRANGE]
        const id_cliente = 2;
        const id_organizacao = 8;

        // [ACT]
        const favorito = new Favorito(id_cliente, id_organizacao);

        // [ASSERT]
        expect(favorito.IdFavorito).toBeUndefined();
        expect(favorito.IdCliente).toBe(id_cliente);
        expect(favorito.IdOrganizacao).toBe(id_organizacao);
    });

    // TESTES DOS GETTERS

    it('deve retornar corretamente o id do favorito', () => {
        // [ARRANGE]
        const favorito = new Favorito(1, 5, 15);

        // [ACT]
        const resultado = favorito.IdFavorito;

        // [ASSERT]
        expect(resultado).toBe(15);
    });

    it('deve retornar corretamente o id do cliente', () => {
        // [ARRANGE]
        const id_cliente = 3;
        const favorito = new Favorito(id_cliente, 5);

        // [ACT]
        const resultado = favorito.IdCliente;

        // [ASSERT]
        expect(resultado).toBe(id_cliente);
    });

    it('deve retornar corretamente o id da organização', () => {
        // [ARRANGE]
        const id_organizacao = 7;
        const favorito = new Favorito(1, id_organizacao);

        // [ACT]
        const resultado = favorito.IdOrganizacao;

        // [ASSERT]
        expect(resultado).toBe(id_organizacao);
    });

    // TESTE DO MÉTODO DE FÁBRICA

    it('deve criar um favorito utilizando o método criar', () => {
        // [ARRANGE]
        const id_cliente = 4;
        const id_organizacao = 9;

        // [ACT]
        const favorito = Favorito.criar(id_cliente, id_organizacao);

        // [ASSERT]
        expect(favorito).toBeInstanceOf(Favorito);
        expect(favorito.IdCliente).toBe(id_cliente);
        expect(favorito.IdOrganizacao).toBe(id_organizacao);
        expect(favorito.IdFavorito).toBeUndefined();
    });

});
