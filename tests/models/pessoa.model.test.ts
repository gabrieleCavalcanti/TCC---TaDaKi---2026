
import { describe, it, expect } from 'vitest';
import { Pessoa } from '../../src/models/pessoa.model';

describe('Pessoa Model', () => {

    /**
     * Testes do construtor
     */
    describe('Construtor', () => {

        it('deve criar uma pessoa com todos os atributos', () => {
            // [ARRANGE]
            const nome = 'Manoela';
            const tipo = 'CLIENTE';
            const id = 1;

            // [ACT]
            const pessoa = new Pessoa(nome, tipo, id);

            // [ASSERT]
            expect(pessoa.Nome).toBe(nome);
            expect(pessoa.Tipo).toBe(tipo);
            expect(pessoa.Id).toBe(id);
        });

        it('deve criar uma pessoa sem ID', () => {
            // [ARRANGE]
            const nome = 'Manoela';

            // [ACT]
            const pessoa = new Pessoa(nome);

            // [ASSERT]
            expect(pessoa.Nome).toBe(nome);
            expect(pessoa.Tipo).toBeUndefined();
            expect(pessoa.Id).toBeUndefined();
        });

        it('deve criar uma pessoa sem tipo', () => {
            // [ARRANGE]
            const nome = 'Manoela';
            const id = 1;

            // [ACT]
            const pessoa = new Pessoa(nome, undefined, id);

            // [ASSERT]
            expect(pessoa.Nome).toBe(nome);
            expect(pessoa.Tipo).toBeUndefined();
            expect(pessoa.Id).toBe(id);
        });

        it('deve lançar erro quando o nome tiver menos de 3 caracteres', () => {
            // [ARRANGE]
            const nome = 'AB';

            // [ACT] e [ASSERT]
            expect(() => new Pessoa(nome)).toThrow(
                'Nome deve ter pelo menos 3 caracteres'
            );
        });

        it('deve lançar erro quando o nome estiver vazio', () => {
            // [ARRANGE]
            const nome = '';

            // [ACT] e [ASSERT]
            expect(() => new Pessoa(nome)).toThrow(
                'Nome deve ter pelo menos 3 caracteres'
            );
        });

        it('deve lançar erro quando o nome tiver apenas espaços', () => {
            // [ARRANGE]
            const nome = '   ';

            // [ACT] e [ASSERT]
            expect(() => new Pessoa(nome)).toThrow(
                'Nome deve ter pelo menos 3 caracteres'
            );
        });

        it('deve lançar erro quando o nome ultrapassar 45 caracteres', () => {
            // [ARRANGE]
            const nome = 'A'.repeat(46);

            // [ACT] e [ASSERT]
            expect(() => new Pessoa(nome)).toThrow(
                'Nome deve ter no maximo 45 caracteres'
            );
        });
    });

    /**
     * Testes dos getters
     */
    describe('Getters', () => {

        it('deve retornar o ID da pessoa', () => {
            // [ARRANGE]
            const pessoa = new Pessoa('Manoela', 'CLIENTE', 1);

            // [ACT]
            const resultado = pessoa.Id;

            // [ASSERT]
            expect(resultado).toBe(1);
        });

        it('deve retornar o nome da pessoa', () => {
            // [ARRANGE]
            const pessoa = new Pessoa('Manoela');

            // [ACT]
            const resultado = pessoa.Nome;

            // [ASSERT]
            expect(resultado).toBe('Manoela');
        });

        it('deve retornar o tipo da pessoa', () => {
            // [ARRANGE]
            const pessoa = new Pessoa('Manoela', 'CLIENTE');

            // [ACT]
            const resultado = pessoa.Tipo;

            // [ASSERT]
            expect(resultado).toBe('CLIENTE');
        });
    });

    /**
     * Testes do setter
     */
    describe('Setter Nome', () => {

        it('deve atualizar o nome da pessoa', () => {
            // [ARRANGE]
            const pessoa = new Pessoa('Manoela');

            // [ACT]
            pessoa.Nome = 'Maria';

            // [ASSERT]
            expect(pessoa.Nome).toBe('Maria');
        });

        it('deve lançar erro ao atualizar com nome menor que 3 caracteres', () => {
            // [ARRANGE]
            const pessoa = new Pessoa('Manoela');

            // [ACT] e [ASSERT]
            expect(() => {
                pessoa.Nome = 'AB';
            }).toThrow('Nome deve ter pelo menos 3 caracteres');
        });

        it('deve lançar erro ao atualizar com nome vazio', () => {
            // [ARRANGE]
            const pessoa = new Pessoa('Manoela');

            // [ACT] e [ASSERT]
            expect(() => {
                pessoa.Nome = '';
            }).toThrow('Nome deve ter pelo menos 3 caracteres');
        });

        it('deve lançar erro ao atualizar com nome maior que 45 caracteres', () => {
            // [ARRANGE]
            const pessoa = new Pessoa('Manoela');

            // [ACT] e [ASSERT]
            expect(() => {
                pessoa.Nome = 'A'.repeat(46);
            }).toThrow('Nome deve ter no maximo 45 caracteres');
        });
    });

    /**
     * Testes dos métodos factory
     */
    describe('Método criar', () => {

        it('deve criar uma pessoa com nome e tipo', () => {
            // [ARRANGE]
            const nome = 'Manoela';
            const tipo = 'CLIENTE';

            // [ACT]
            const pessoa = Pessoa.criar(nome, tipo);

            // [ASSERT]
            expect(pessoa).toBeInstanceOf(Pessoa);
            expect(pessoa.Nome).toBe(nome);
            expect(pessoa.Tipo).toBe(tipo);
            expect(pessoa.Id).toBeUndefined();
        });

        it('deve lançar erro ao criar pessoa com nome inválido', () => {
            // [ARRANGE]
            const nome = 'AB';
            const tipo = 'CLIENTE';

            // [ACT] e [ASSERT]
            expect(() => Pessoa.criar(nome, tipo)).toThrow(
                'Nome deve ter pelo menos 3 caracteres'
            );
        });
    });

    describe('Método editar', () => {

        it('deve criar uma pessoa para edição com nome e ID', () => {
            // [ARRANGE]
            const nome = 'Maria';
            const id = 1;

            // [ACT]
            const pessoa = Pessoa.editar(nome, id);

            // [ASSERT]
            expect(pessoa).toBeInstanceOf(Pessoa);
            expect(pessoa.Nome).toBe(nome);
            expect(pessoa.Id).toBe(id);
            expect(pessoa.Tipo).toBeUndefined();
        });

        it('deve lançar erro ao editar com nome inválido', () => {
            // [ARRANGE]
            const nome = 'AB';
            const id = 1;

            // [ACT] e [ASSERT]
            expect(() => Pessoa.editar(nome, id)).toThrow(
                'Nome deve ter pelo menos 3 caracteres'
            );
        });
    });
});
