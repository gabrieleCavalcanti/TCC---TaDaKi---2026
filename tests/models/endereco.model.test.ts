
import { describe, it, expect } from 'vitest';
import { Endereco } from '../../src/models/endereco.model';

/**
 * Suíte de testes unitários para a classe de domínio Endereco (Model).
 *
 * Testa a instanciação da entidade, seus getters e os métodos
 * de fábrica criar e editar.
 */

describe('Endereco Model', () => {

    // TESTES DE INSTANCIAÇÃO

    it('deve instanciar um endereço com todos os atributos', () => {
        // [ARRANGE]
        const rua = 'Rua das Flores';
        const numero = '123';
        const bairro = 'Centro';
        const municipio = 'Sumaré';
        const cep = '13170000';
        const uf = 'SP';
        const id_pessoa = 1;
        const id_endereco = 10;

        // [ACT]
        const endereco = new Endereco(
            rua,
            numero,
            bairro,
            municipio,
            cep,
            uf,
            id_pessoa,
            id_endereco
        );

        // [ASSERT]
        expect(endereco).toBeInstanceOf(Endereco);
        expect(endereco.IdEndereco).toBe(id_endereco);
        expect(endereco.Rua).toBe(rua);
        expect(endereco.Numero).toBe(numero);
        expect(endereco.Bairro).toBe(bairro);
        expect(endereco.Municipio).toBe(municipio);
        expect(endereco.Cep).toBe(cep);
        expect(endereco.Uf).toBe(uf);
        expect(endereco.IdPessoa).toBe(id_pessoa);
    });

    it('deve instanciar um endereço sem informar o id_endereco', () => {
        // [ARRANGE]
        const rua = 'Avenida Brasil';
        const numero = '456';
        const bairro = 'Jardim São Carlos';
        const municipio = 'Hortolândia';
        const cep = '13184000';
        const uf = 'SP';
        const id_pessoa = 2;

        // [ACT]
        const endereco = new Endereco(
            rua,
            numero,
            bairro,
            municipio,
            cep,
            uf,
            id_pessoa
        );

        // [ASSERT]
        expect(endereco.IdEndereco).toBeUndefined();
        expect(endereco.Rua).toBe(rua);
        expect(endereco.Numero).toBe(numero);
        expect(endereco.Bairro).toBe(bairro);
        expect(endereco.Municipio).toBe(municipio);
        expect(endereco.Cep).toBe(cep);
        expect(endereco.Uf).toBe(uf);
        expect(endereco.IdPessoa).toBe(id_pessoa);
    });

    // TESTES DOS GETTERS

    it('deve retornar corretamente a rua', () => {
        // [ARRANGE]
        const endereco = new Endereco(
            'Rua das Palmeiras', '100', 'Centro',
            'Sumaré', '13170000', 'SP', 1
        );

        // [ACT]
        const resultado = endereco.Rua;

        // [ASSERT]
        expect(resultado).toBe('Rua das Palmeiras');
    });

    it('deve retornar corretamente o número', () => {
        // [ARRANGE]
        const endereco = new Endereco(
            'Rua das Palmeiras', '100', 'Centro',
            'Sumaré', '13170000', 'SP', 1
        );

        // [ACT]
        const resultado = endereco.Numero;

        // [ASSERT]
        expect(resultado).toBe('100');
    });

    it('deve retornar corretamente o bairro', () => {
        // [ARRANGE]
        const endereco = new Endereco(
            'Rua das Palmeiras', '100', 'Centro',
            'Sumaré', '13170000', 'SP', 1
        );

        // [ACT]
        const resultado = endereco.Bairro;

        // [ASSERT]
        expect(resultado).toBe('Centro');
    });

    it('deve retornar corretamente o município', () => {
        // [ARRANGE]
        const endereco = new Endereco(
            'Rua das Palmeiras', '100', 'Centro',
            'Sumaré', '13170000', 'SP', 1
        );

        // [ACT]
        const resultado = endereco.Municipio;

        // [ASSERT]
        expect(resultado).toBe('Sumaré');
    });

    it('deve retornar corretamente o CEP', () => {
        // [ARRANGE]
        const endereco = new Endereco(
            'Rua das Palmeiras', '100', 'Centro',
            'Sumaré', '13170000', 'SP', 1
        );

        // [ACT]
        const resultado = endereco.Cep;

        // [ASSERT]
        expect(resultado).toBe('13170000');
    });

    it('deve retornar corretamente a UF', () => {
        // [ARRANGE]
        const endereco = new Endereco(
            'Rua das Palmeiras', '100', 'Centro',
            'Sumaré', '13170000', 'SP', 1
        );

        // [ACT]
        const resultado = endereco.Uf;

        // [ASSERT]
        expect(resultado).toBe('SP');
    });

    it('deve retornar corretamente o id da pessoa', () => {
        // [ARRANGE]
        const endereco = new Endereco(
            'Rua das Palmeiras', '100', 'Centro',
            'Sumaré', '13170000', 'SP', 5
        );

        // [ACT]
        const resultado = endereco.IdPessoa;

        // [ASSERT]
        expect(resultado).toBe(5);
    });

    // TESTES DOS MÉTODOS DE FÁBRICA

    it('deve criar um endereço utilizando o método criar', () => {
        // [ARRANGE]
        const rua = 'Rua Nova';
        const numero = '200';
        const bairro = 'Jardim Amanda';
        const municipio = 'Hortolândia';
        const cep = '13188000';
        const uf = 'SP';
        const id_pessoa = 3;

        // [ACT]
        const endereco = Endereco.criar(
            rua,
            numero,
            bairro,
            municipio,
            cep,
            uf,
            id_pessoa
        );

        // [ASSERT]
        expect(endereco).toBeInstanceOf(Endereco);
        expect(endereco.Rua).toBe(rua);
        expect(endereco.Numero).toBe(numero);
        expect(endereco.Bairro).toBe(bairro);
        expect(endereco.Municipio).toBe(municipio);
        expect(endereco.Cep).toBe(cep);
        expect(endereco.Uf).toBe(uf);
        expect(endereco.IdPessoa).toBe(id_pessoa);
        expect(endereco.IdEndereco).toBeUndefined();
    });

    it('deve editar um endereço utilizando o método editar', () => {
        // [ARRANGE]
        const rua = 'Rua Atualizada';
        const numero = '300';
        const bairro = 'Centro';
        const municipio = 'Sumaré';
        const cep = '13170000';
        const uf = 'SP';
        const id_pessoa = 4;
        const id_endereco = 20;

        // [ACT]
        const endereco = Endereco.editar(
            rua,
            numero,
            bairro,
            municipio,
            cep,
            uf,
            id_pessoa,
            id_endereco
        );

        // [ASSERT]
        expect(endereco).toBeInstanceOf(Endereco);
        expect(endereco.Rua).toBe(rua);
        expect(endereco.Numero).toBe(numero);
        expect(endereco.Bairro).toBe(bairro);
        expect(endereco.Municipio).toBe(municipio);
        expect(endereco.Cep).toBe(cep);
        expect(endereco.Uf).toBe(uf);
        expect(endereco.IdPessoa).toBe(id_pessoa);
        expect(endereco.IdEndereco).toBe(id_endereco);
    });

});
