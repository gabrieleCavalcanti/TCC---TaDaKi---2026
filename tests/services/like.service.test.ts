
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LikeService } from '../../src/services/like.service';
import { LikeRepository } from '../../src/repository/like.repository';

describe('LikeService', () => {

    let mockRepository: InstanceType<typeof LikeRepository>;
    let service: LikeService;

    beforeEach(() => {

        // [ARRANGE]
        // Cria um mock do LikeRepository.
        // Assim, os testes não acessam o banco de dados real.
        mockRepository = {
            postExiste: vi.fn(),
            findOne: vi.fn(),
            delete: vi.fn(),
            countByPost: vi.fn(),
            create: vi.fn(),
            findByPost: vi.fn(),
            findByClient: vi.fn()
        } as unknown as LikeRepository;

        service = new LikeService(mockRepository);
    });

    // TESTE DO MÉTODO TOGGLE

    it('deve lançar erro quando o ID do post for inválido', async () => {

        // [ARRANGE]
        const id_post = 0;
        const id_pessoa = 1;

        // [ACT]
        const resultado = service.toggle(id_post, id_pessoa);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('ID do post inválido');
        expect(mockRepository.postExiste).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o ID da pessoa for inválido', async () => {

        // [ARRANGE]
        const id_post = 1;
        const id_pessoa = 0;

        // [ACT]
        const resultado = service.toggle(id_post, id_pessoa);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('ID da pessoa inválido');
        expect(mockRepository.postExiste).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando o post não existir', async () => {

        // [ARRANGE]
        const id_post = 1;
        const id_pessoa = 2;

        vi.mocked(mockRepository.postExiste).mockResolvedValueOnce(false);

        // [ACT]
        const resultado = service.toggle(id_post, id_pessoa);

        // [ASSERT]
        await expect(resultado).rejects.toThrow('Post não encontrado');
        expect(mockRepository.postExiste).toHaveBeenCalledWith(id_post);
        expect(mockRepository.findOne).not.toHaveBeenCalled();
    });

    it('deve remover a curtida quando a pessoa já tiver curtido o post', async () => {

        // [ARRANGE]
        const id_post = 1;
        const id_pessoa = 2;
        const totalLikes = 5;

        vi.mocked(mockRepository.postExiste).mockResolvedValueOnce(true);
        vi.mocked(mockRepository.findOne).mockResolvedValueOnce([
            { id_post, id_pessoa }
        ] as any);
        vi.mocked(mockRepository.countByPost).mockResolvedValueOnce(totalLikes);
        vi.mocked(mockRepository.delete).mockResolvedValueOnce(undefined as any);

        // [ACT]
        const resultado = await service.toggle(id_post, id_pessoa);

        // [ASSERT]
        expect(mockRepository.delete).toHaveBeenCalledWith(id_post, id_pessoa);
        expect(mockRepository.countByPost).toHaveBeenCalledWith(id_post);
        expect(resultado).toEqual({
            curtiu: false,
            totalLikes
        });
    });

    it('deve criar uma curtida quando a pessoa ainda não tiver curtido o post', async () => {

        // [ARRANGE]
        const id_post = 1;
        const id_pessoa = 2;
        const totalLikes = 6;

        vi.mocked(mockRepository.postExiste).mockResolvedValueOnce(true);
        vi.mocked(mockRepository.findOne).mockResolvedValueOnce([]);
        vi.mocked(mockRepository.create).mockResolvedValueOnce(undefined as any);
        vi.mocked(mockRepository.countByPost).mockResolvedValueOnce(totalLikes);

        // [ACT]
        const resultado = await service.toggle(id_post, id_pessoa);

        // [ASSERT]
        expect(mockRepository.create).toHaveBeenCalledWith(id_post, id_pessoa);
        expect(mockRepository.countByPost).toHaveBeenCalledWith(id_post);
        expect(resultado).toEqual({
            curtiu: true,
            totalLikes
        });
    });

    // TESTE DO MÉTODO SELECIONABYPOST

    it('deve retornar as curtidas de um post', async () => {

        // [ARRANGE]
        const id_post = 1;
        const likes = [
            { id_post: 1, id_pessoa: 2 },
            { id_post: 1, id_pessoa: 3 }
        ];

        vi.mocked(mockRepository.findByPost).mockResolvedValueOnce(likes as any);

        // [ACT]
        const resultado = await service.selecionaByPost(id_post);

        // [ASSERT]
        expect(mockRepository.findByPost).toHaveBeenCalledWith(id_post);
        expect(resultado).toEqual(likes);
    });

    // TESTE DO MÉTODO SELECIONABYCLIENT

    it('deve retornar as curtidas de uma pessoa', async () => {

        // [ARRANGE]
        const id_pessoa = 2;
        const likes = [
            { id_post: 1, id_pessoa: 2 },
            { id_post: 3, id_pessoa: 2 }
        ];

        vi.mocked(mockRepository.findByClient).mockResolvedValueOnce(likes as any);

        // [ACT]
        const resultado = await service.selecionaByClient(id_pessoa);

        // [ASSERT]
        expect(mockRepository.findByClient).toHaveBeenCalledWith(id_pessoa);
        expect(resultado).toEqual(likes);
    });

    // TESTE DO MÉTODO VERIFICARLIKE

    it('deve retornar true quando a pessoa já curtiu o post', async () => {

        // [ARRANGE]
        const id_post = 1;
        const id_pessoa = 2;

        vi.mocked(mockRepository.findOne).mockResolvedValueOnce([
            { id_post, id_pessoa }
        ] as any);

        // [ACT]
        const resultado = await service.verificarLike(id_post, id_pessoa);

        // [ASSERT]
        expect(mockRepository.findOne).toHaveBeenCalledWith(id_post, id_pessoa);
        expect(resultado).toBe(true);
    });

    it('deve retornar false quando a pessoa ainda não curtiu o post', async () => {

        // [ARRANGE]
        const id_post = 1;
        const id_pessoa = 2;

        vi.mocked(mockRepository.findOne).mockResolvedValueOnce([]);

        // [ACT]
        const resultado = await service.verificarLike(id_post, id_pessoa);

        // [ASSERT]
        expect(mockRepository.findOne).toHaveBeenCalledWith(id_post, id_pessoa);
        expect(resultado).toBe(false);
    });

    // TESTE DO MÉTODO CONTARLIKES

    it('deve retornar a quantidade de curtidas de um post', async () => {

        // [ARRANGE]
        const id_post = 1;
        const totalLikes = 10;

        vi.mocked(mockRepository.countByPost).mockResolvedValueOnce(totalLikes);

        // [ACT]
        const resultado = await service.contarLikes(id_post);

        // [ASSERT]
        expect(mockRepository.countByPost).toHaveBeenCalledWith(id_post);
        expect(resultado).toBe(totalLikes);
    });

});
