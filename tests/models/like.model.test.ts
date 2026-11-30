
import { describe, it, expect } from 'vitest';
import { Like } from '../../src/models/like.model';

/**
 * Suíte de testes unitários para a classe de domínio Like (Model).
 *
 * Testa a instanciação da entidade, seus getters, a geração
 * automática da data e as validações do método de fábrica criar.
 */

describe('Like Model', () => {

    // TESTES DE INSTANCIAÇÃO

    it('deve instanciar um like com todos os atributos', () => {
        // [ARRANGE]
        const id_post = 1;
        const id_pessoa = 2;
        const data = new Date('2026-11-20T10:00:00');

        // [ACT]
        const like = new Like(id_post, id_pessoa, data);

        // [ASSERT]
        expect(like).toBeInstanceOf(Like);
        expect(like.id_post).toBe(id_post);
        expect(like.id_pessoa).toBe(id_pessoa);
        expect(like.data).toBe(data);
    });

    it('deve instanciar um like sem informar a data', () => {
        // [ARRANGE]
        const id_post = 3;
        const id_pessoa = 4;
        const antes = new Date();

        // [ACT]
        const like = new Like(id_post, id_pessoa);

        // [ASSERT]
        const depois = new Date();

        expect(like.data).toBeInstanceOf(Date);
        expect(like.data!.getTime()).toBeGreaterThanOrEqual(antes.getTime());
        expect(like.data!.getTime()).toBeLessThanOrEqual(depois.getTime());
    });

    // TESTES DOS GETTERS

    it('deve retornar corretamente o id do post', () => {
        // [ARRANGE]
        const id_post = 5;
        const like = new Like(id_post, 2);

        // [ACT]
        const resultado = like.id_post;

        // [ASSERT]
        expect(resultado).toBe(id_post);
    });

    it('deve retornar corretamente o id da pessoa', () => {
        // [ARRANGE]
        const id_pessoa = 6;
        const like = new Like(1, id_pessoa);

        // [ACT]
        const resultado = like.id_pessoa;

        // [ASSERT]
        expect(resultado).toBe(id_pessoa);
    });

    it('deve retornar corretamente a data informada', () => {
        // [ARRANGE]
        const data = new Date('2026-11-21T08:00:00');
        const like = new Like(1, 2, data);

        // [ACT]
        const resultado = like.data;

        // [ASSERT]
        expect(resultado).toBe(data);
    });

    // TESTES DO MÉTODO DE FÁBRICA

    it('deve criar um like utilizando o método criar', () => {
        // [ARRANGE]
        const id_post = 7;
        const id_pessoa = 8;

        // [ACT]
        const like = Like.criar(id_post, id_pessoa);

        // [ASSERT]
        expect(like).toBeInstanceOf(Like);
        expect(like.id_post).toBe(id_post);
        expect(like.id_pessoa).toBe(id_pessoa);
        expect(like.data).toBeInstanceOf(Date);
    });

    it('deve lançar erro ao criar um like com id_post igual a zero', () => {
        // [ARRANGE]
        const id_post = 0;
        const id_pessoa = 2;

        // [ACT] e [ASSERT]
        expect(() => Like.criar(id_post, id_pessoa))
            .toThrow('ID do post inválido');
    });

    it('deve lançar erro ao criar um like com id_post negativo', () => {
        // [ARRANGE]
        const id_post = -1;
        const id_pessoa = 2;

        // [ACT] e [ASSERT]
        expect(() => Like.criar(id_post, id_pessoa))
            .toThrow('ID do post inválido');
    });

    it('deve lançar erro ao criar um like com id_pessoa igual a zero', () => {
        // [ARRANGE]
        const id_post = 1;
        const id_pessoa = 0;

        // [ACT] e [ASSERT]
        expect(() => Like.criar(id_post, id_pessoa))
            .toThrow('ID da pessoa inválido');
    });

    it('deve lançar erro ao criar um like com id_pessoa negativo', () => {
        // [ARRANGE]
        const id_post = 1;
        const id_pessoa = -2;

        // [ACT] e [ASSERT]
        expect(() => Like.criar(id_post, id_pessoa))
            .toThrow('ID da pessoa inválido');
    });

});
