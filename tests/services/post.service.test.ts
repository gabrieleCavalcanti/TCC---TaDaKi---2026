
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PostService } from '../../src/services/post.service';
import { PostRepository } from '../../src/repository/post.repository';

describe('PostService', () => {

    let mockRepository: InstanceType<typeof PostRepository>;
    let service: PostService;

    beforeEach(() => {

        // [ARRANGE]
        // Cria um mock do PostRepository.
        // Evita que os testes acessem o banco de dados real.
        mockRepository = {
            findAll: vi.fn(),
            findArquivadosByOrganizacao: vi.fn(),
            create: vi.fn(),
            findById: vi.fn(),
            update: vi.fn(),
            arquivar: vi.fn(),
            desarquivar: vi.fn(),
            findByCategoria: vi.fn(),
            findByOrganizacao: vi.fn()
        } as unknown as PostRepository;

        service = new PostService(mockRepository);
    });

    // TESTE DO MÉTODO SELECIONARTODOS

    it('deve retornar todos os posts', async () => {

        // [ARRANGE]
        const posts = [
            { id_post: 1, titulo: 'Post 1' },
            { id_post: 2, titulo: 'Post 2' }
        ];

        vi.mocked(mockRepository.findAll).mockResolvedValueOnce(posts as any);

        // [ACT]
        const resultado = await service.selecionarTodos();

        // [ASSERT]
        expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
        expect(resultado).toEqual(posts);
    });

    // TESTE DO MÉTODO SELECIONAARQUIVADOSBYORGANIZACAO

    it('deve lançar erro quando o ID da organização for inválido', async () => {

        // [ARRANGE]
        const id_organizacao = 0;

        // [ACT]
        const resultado = service.selecionaArquivadosByOrganizacao(id_organizacao);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('ID da organização inválido');
        expect(mockRepository.findArquivadosByOrganizacao).not.toHaveBeenCalled();
    });

    it('deve retornar os posts arquivados de uma organização', async () => {

        // [ARRANGE]
        const id_organizacao = 1;
        const posts = [
            { id_post: 1, status: 'ARQUIVADO' },
            { id_post: 2, status: 'ARQUIVADO' }
        ];

        vi.mocked(mockRepository.findArquivadosByOrganizacao).mockResolvedValueOnce(posts as any);

        // [ACT]
        const resultado = await service.selecionaArquivadosByOrganizacao(id_organizacao);

        // [ASSERT]
        expect(mockRepository.findArquivadosByOrganizacao).toHaveBeenCalledWith(id_organizacao);
        expect(resultado).toEqual(posts);
    });

    // TESTE DO MÉTODO CRIAR

    it('deve criar um post', async () => {

        // [ARRANGE]
        const vincularImagem = 'imagem.png';
        const titulo = 'Novo post';
        const descricao = 'Descrição do post';
        const id_categoria = 1;
        const id_organizacao = 2;

        const postCriado = {
            id_post: 1,
            vincularImagem,
            titulo,
            descricao,
            id_categoria,
            status: 'PUBLICADO',
            id_organizacao
        };

        vi.mocked(mockRepository.create).mockResolvedValueOnce(postCriado as any);

        // [ACT]
        const resultado = await service.criar(
            vincularImagem,
            titulo,
            descricao,
            id_categoria,
            id_organizacao
        );

        // [ASSERT]
        expect(mockRepository.create).toHaveBeenCalledTimes(1);

        const postEnviado = vi.mocked(mockRepository.create).mock.calls[0][0];

        expect(postEnviado).toBeInstanceOf(Object);
        expect(postEnviado).toMatchObject({
            titulo,
            descricao,
            id_categoria,
            status: 'PUBLICADO',
            id_organizacao
        });

        expect(resultado).toEqual(postCriado);
    });

    // TESTE DO MÉTODO EDITAR

    it('deve lançar erro quando o post não for encontrado', async () => {

        // [ARRANGE]
        const id_post = 1;

        vi.mocked(mockRepository.findById).mockResolvedValueOnce([] as any);

        // [ACT]
        const resultado = service.editar(
            id_post,
            'imagem.png',
            'Título',
            'Descrição',
            1,
            2
        );

        // [ASSERT]
        await expect(resultado).rejects.toThrow('Post não encontrado');
        expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando tentar editar um post arquivado', async () => {

        // [ARRANGE]
        const id_post = 1;

        vi.mocked(mockRepository.findById).mockResolvedValueOnce([
            { id_post, status: 'ARQUIVADO' }
        ] as any);

        // [ACT]
        const resultado = service.editar(
            id_post,
            'imagem.png',
            'Título atualizado',
            'Descrição atualizada',
            1,
            2
        );

        // [ASSERT]
        await expect(resultado).rejects.toThrow(
            'Não é possível editar um post arquivado'
        );

        expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('deve editar um post publicado', async () => {

        // [ARRANGE]
        const id_post = 1;
        const vincularImagem = 'imagem-nova.png';
        const titulo = 'Título atualizado';
        const descricao = 'Descrição atualizada';
        const id_categoria = 2;
        const id_organizacao = 3;

        const postAtualizado = {
            id_post,
            titulo,
            descricao,
            status: 'PUBLICADO'
        };

        vi.mocked(mockRepository.findById).mockResolvedValueOnce([
            { id_post, status: 'PUBLICADO' }
        ] as any);

        vi.mocked(mockRepository.update).mockResolvedValueOnce(postAtualizado as any);

        // [ACT]
        const resultado = await service.editar(
            id_post,
            vincularImagem,
            titulo,
            descricao,
            id_categoria,
            id_organizacao
        );

        // [ASSERT]
        expect(mockRepository.findById).toHaveBeenCalledWith(id_post);
        expect(mockRepository.update).toHaveBeenCalledTimes(1);
        expect(mockRepository.update).toHaveBeenCalledWith(
            id_post,
            expect.objectContaining({
                titulo,
                descricao,
                id_categoria,
                status: 'PUBLICADO',
                id_organizacao
            })
        );

        expect(resultado).toEqual(postAtualizado);
    });

    // TESTE DO MÉTODO ARQUIVAR

    it('deve lançar erro quando o ID do post for inválido', async () => {

        // [ARRANGE]
        const id_post = 0;

        // [ACT]
        const resultado = service.arquivar(id_post);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('ID do post inválido');
        expect(mockRepository.findById).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o post não for encontrado ao arquivar', async () => {

        // [ARRANGE]
        const id_post = 1;

        vi.mocked(mockRepository.findById).mockResolvedValueOnce([] as any);

        // [ACT]
        const resultado = service.arquivar(id_post);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('Post não encontrado');
        expect(mockRepository.arquivar).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o post já estiver arquivado', async () => {

        // [ARRANGE]
        const id_post = 1;

        vi.mocked(mockRepository.findById).mockResolvedValueOnce([
            { id_post, status: 'ARQUIVADO' }
        ] as any);

        // [ACT]
        const resultado = service.arquivar(id_post);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('Este post já está arquivado');
        expect(mockRepository.arquivar).not.toHaveBeenCalled();
    });

    it('deve arquivar um post publicado', async () => {

        // [ARRANGE]
        const id_post = 1;

        vi.mocked(mockRepository.findById).mockResolvedValueOnce([
            { id_post, status: 'PUBLICADO' }
        ] as any);

        vi.mocked(mockRepository.arquivar).mockResolvedValueOnce(undefined as any);

        // [ACT]
        const resultado = await service.arquivar(id_post);

        // [ASSERT]
        expect(mockRepository.findById).toHaveBeenCalledWith(id_post);
        expect(mockRepository.arquivar).toHaveBeenCalledWith(id_post);
        expect(mockRepository.arquivar).toHaveBeenCalledTimes(1);
        expect(resultado).toBeUndefined();
    });

    // TESTE DO MÉTODO DESARQUIVAR

    it('deve lançar erro quando os IDs forem inválidos ao desarquivar', async () => {

        // [ARRANGE]
        const id_post = 0;
        const id_organizacao = 2;

        // [ACT]
        const resultado = service.desarquivar(id_post, id_organizacao);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('IDs inválidos.');
        expect(mockRepository.desarquivar).not.toHaveBeenCalled();
    });

    it('deve desarquivar um post', async () => {

        // [ARRANGE]
        const id_post = 1;
        const id_organizacao = 2;

        vi.mocked(mockRepository.desarquivar).mockResolvedValueOnce(undefined as any);

        // [ACT]
        const resultado = await service.desarquivar(id_post, id_organizacao);

        // [ASSERT]
        expect(mockRepository.desarquivar).toHaveBeenCalledWith(
            id_post,
            id_organizacao
        );
        expect(mockRepository.desarquivar).toHaveBeenCalledTimes(1);
        expect(resultado).toBeUndefined();
    });

    // TESTE DO MÉTODO SELECIONABYID

    it('deve retornar um post pelo ID', async () => {

        // [ARRANGE]
        const id_post = 1;
        const post = [{ id_post, titulo: 'Post de teste' }];

        vi.mocked(mockRepository.findById).mockResolvedValueOnce(post as any);

        // [ACT]
        const resultado = await service.selecionaById(id_post);

        // [ASSERT]
        expect(mockRepository.findById).toHaveBeenCalledWith(id_post);
        expect(resultado).toEqual(post);
    });

    // TESTE DO MÉTODO SELECIONABYCATEGORIA

    it('deve retornar os posts de uma categoria', async () => {

        // [ARRANGE]
        const id_categoria = 1;
        const posts = [
            { id_post: 1, id_categoria },
            { id_post: 2, id_categoria }
        ];

        vi.mocked(mockRepository.findByCategoria).mockResolvedValueOnce(posts as any);

        // [ACT]
        const resultado = await service.selecionaByCategoria(id_categoria);

        // [ASSERT]
        expect(mockRepository.findByCategoria).toHaveBeenCalledWith(id_categoria);
        expect(resultado).toEqual(posts);
    });

    // TESTE DO MÉTODO SELECIONABYORGANIZACAO

    it('deve retornar os posts de uma organização', async () => {

        // [ARRANGE]
        const id_organizacao = 1;
        const posts = [
            { id_post: 1, id_organizacao },
            { id_post: 2, id_organizacao }
        ];

        vi.mocked(mockRepository.findByOrganizacao).mockResolvedValueOnce(posts as any);

        // [ACT]
        const resultado = await service.selecionaByOrganizacao(id_organizacao);

        // [ASSERT]
        expect(mockRepository.findByOrganizacao).toHaveBeenCalledWith(id_organizacao);
        expect(resultado).toEqual(posts);
    });

});
