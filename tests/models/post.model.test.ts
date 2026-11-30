
import { describe, it, expect } from 'vitest';
import { Post } from '../../src/models/post.model';

/**
 * Suíte de testes unitários para a classe de domínio Post (Model).
 *
 * Testa a instanciação da entidade, seus getters, o método
 * de fábrica criar e as validações do método editar.
 */

describe('Post Model', () => {

    // TESTES DE INSTANCIAÇÃO

    it('deve instanciar um post com todos os atributos', () => {
        // [ARRANGE]
        const vincularImagem = 'imagem-post.png';
        const titulo = 'Post de teste';
        const descricao = 'Descrição do post de teste';
        const id_categoria = 1;
        const status = 'Ativo';
        const id_organizacao = 2;
        const id_post = 10;

        // [ACT]
        const post = new Post(
            vincularImagem,
            titulo,
            descricao,
            id_categoria,
            status,
            id_organizacao,
            id_post
        );

        // [ASSERT]
        expect(post).toBeInstanceOf(Post);
        expect(post.id_post).toBe(id_post);
        expect(post.vincularImagem).toBe(vincularImagem);
        expect(post.titulo).toBe(titulo);
        expect(post.descricao).toBe(descricao);
        expect(post.id_categoria).toBe(id_categoria);
        expect(post.status).toBe(status);
        expect(post.id_organizacao).toBe(id_organizacao);
    });

    it('deve instanciar um post sem informar o id_post', () => {
        // [ARRANGE]
        const vincularImagem = 'imagem.png';
        const titulo = 'Novo post';
        const descricao = 'Descrição de um novo post';
        const id_categoria = 3;
        const status = 'Ativo';
        const id_organizacao = 4;

        // [ACT]
        const post = new Post(
            vincularImagem,
            titulo,
            descricao,
            id_categoria,
            status,
            id_organizacao
        );

        // [ASSERT]
        expect(post.id_post).toBeUndefined();
        expect(post.vincularImagem).toBe(vincularImagem);
        expect(post.titulo).toBe(titulo);
        expect(post.descricao).toBe(descricao);
        expect(post.id_categoria).toBe(id_categoria);
        expect(post.status).toBe(status);
        expect(post.id_organizacao).toBe(id_organizacao);
    });

    // TESTES DOS GETTERS

    it('deve retornar corretamente o id do post', () => {
        // [ARRANGE]
        const post = new Post('imagem.png', 'Título', 'Descrição', 1, 'Ativo', 2, 15);

        // [ACT]
        const resultado = post.id_post;

        // [ASSERT]
        expect(resultado).toBe(15);
    });

    it('deve retornar corretamente a imagem vinculada', () => {
        // [ARRANGE]
        const imagem = 'imagem-teste.png';
        const post = new Post(imagem, 'Título', 'Descrição', 1, 'Ativo', 2);

        // [ACT]
        const resultado = post.vincularImagem;

        // [ASSERT]
        expect(resultado).toBe(imagem);
    });

    it('deve retornar corretamente o título', () => {
        // [ARRANGE]
        const titulo = 'Meu primeiro post';
        const post = new Post('imagem.png', titulo, 'Descrição', 1, 'Ativo', 2);

        // [ACT]
        const resultado = post.titulo;

        // [ASSERT]
        expect(resultado).toBe(titulo);
    });

    it('deve retornar corretamente a descrição', () => {
        // [ARRANGE]
        const descricao = 'Descrição do post';
        const post = new Post('imagem.png', 'Título', descricao, 1, 'Ativo', 2);

        // [ACT]
        const resultado = post.descricao;

        // [ASSERT]
        expect(resultado).toBe(descricao);
    });

    it('deve retornar corretamente o id da categoria', () => {
        // [ARRANGE]
        const id_categoria = 5;
        const post = new Post('imagem.png', 'Título', 'Descrição', id_categoria, 'Ativo', 2);

        // [ACT]
        const resultado = post.id_categoria;

        // [ASSERT]
        expect(resultado).toBe(id_categoria);
    });

    it('deve retornar corretamente o status', () => {
        // [ARRANGE]
        const status = 'Inativo';
        const post = new Post('imagem.png', 'Título', 'Descrição', 1, status, 2);

        // [ACT]
        const resultado = post.status;

        // [ASSERT]
        expect(resultado).toBe(status);
    });

    it('deve retornar corretamente o id da organização', () => {
        // [ARRANGE]
        const id_organizacao = 8;
        const post = new Post('imagem.png', 'Título', 'Descrição', 1, 'Ativo', id_organizacao);

        // [ACT]
        const resultado = post.id_organizacao;

        // [ASSERT]
        expect(resultado).toBe(id_organizacao);
    });

    // TESTE DO MÉTODO DE FÁBRICA CRIAR

    it('deve criar um post utilizando o método criar', () => {
        // [ARRANGE]
        const vincularImagem = 'nova-imagem.png';
        const titulo = 'Post criado';
        const descricao = 'Descrição do post criado';
        const id_categoria = 2;
        const status = 'Ativo';
        const id_organizacao = 3;

        // [ACT]
        const post = Post.criar(
            vincularImagem,
            titulo,
            descricao,
            id_categoria,
            status,
            id_organizacao
        );

        // [ASSERT]
        expect(post).toBeInstanceOf(Post);
        expect(post.vincularImagem).toBe(vincularImagem);
        expect(post.titulo).toBe(titulo);
        expect(post.descricao).toBe(descricao);
        expect(post.id_categoria).toBe(id_categoria);
        expect(post.status).toBe(status);
        expect(post.id_organizacao).toBe(id_organizacao);
        expect(post.id_post).toBeUndefined();
    });

    // TESTES DO MÉTODO DE FÁBRICA EDITAR

    it('deve editar um post utilizando o método editar', () => {
        // [ARRANGE]
        const id_post = 10;
        const vincularImagem = 'imagem-atualizada.png';
        const titulo = 'Post atualizado';
        const descricao = 'Descrição atualizada';
        const id_categoria = 2;
        const status = 'Ativo';
        const id_organizacao = 3;

        // [ACT]
        const post = Post.editar(
            id_post,
            vincularImagem,
            titulo,
            descricao,
            id_categoria,
            status,
            id_organizacao
        );

        // [ASSERT]
        expect(post).toBeInstanceOf(Post);
        expect(post.id_post).toBe(id_post);
        expect(post.vincularImagem).toBe(vincularImagem);
        expect(post.titulo).toBe(titulo);
        expect(post.descricao).toBe(descricao);
        expect(post.id_categoria).toBe(id_categoria);
        expect(post.status).toBe(status);
        expect(post.id_organizacao).toBe(id_organizacao);
    });

    it('deve lançar erro ao editar um post com id_post igual a zero', () => {
        // [ARRANGE]
        const id_post = 0;

        // [ACT] e [ASSERT]
        expect(() => Post.editar(
            id_post, 'imagem.png', 'Título', 'Descrição', 1, 'Ativo', 2
        )).toThrow('ID do post inválido');
    });

    it('deve lançar erro ao editar um post com id_post negativo', () => {
        // [ARRANGE]
        const id_post = -1;

        // [ACT] e [ASSERT]
        expect(() => Post.editar(
            id_post, 'imagem.png', 'Título', 'Descrição', 1, 'Ativo', 2
        )).toThrow('ID do post inválido');
    });

    it('deve lançar erro ao editar um post com id_categoria igual a zero', () => {
        // [ARRANGE]
        const id_categoria = 0;

        // [ACT] e [ASSERT]
        expect(() => Post.editar(
            1, 'imagem.png', 'Título', 'Descrição', id_categoria, 'Ativo', 2
        )).toThrow('ID da categoria inválido');
    });

    it('deve lançar erro ao editar um post com id_categoria negativo', () => {
        // [ARRANGE]
        const id_categoria = -1;

        // [ACT] e [ASSERT]
        expect(() => Post.editar(
            1, 'imagem.png', 'Título', 'Descrição', id_categoria, 'Ativo', 2
        )).toThrow('ID da categoria inválido');
    });

    it('deve lançar erro ao editar um post com id_organizacao igual a zero', () => {
        // [ARRANGE]
        const id_organizacao = 0;

        // [ACT] e [ASSERT]
        expect(() => Post.editar(
            1, 'imagem.png', 'Título', 'Descrição', 1, 'Ativo', id_organizacao
        )).toThrow('ID da organização inválido');
    });

    it('deve lançar erro ao editar um post com id_organizacao negativo', () => {
        // [ARRANGE]
        const id_organizacao = -1;

        // [ACT] e [ASSERT]
        expect(() => Post.editar(
            1, 'imagem.png', 'Título', 'Descrição', 1, 'Ativo', id_organizacao
        )).toThrow('ID da organização inválido');
    });

});
