
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PessoaService } from '../../src/services/pessoa.service';
import { Pessoa } from '../../src/models/pessoa.model';
import { PessoaRepository } from '../../src/repository/pessoa.repository';

describe('PessoaService', () => {

    let mockRepository: InstanceType<typeof PessoaRepository>;
    let service: PessoaService;

    beforeEach(() => {

        // [ARRANGE]
        // Cria um mock do PessoaRepository.
        // Evita que os testes acessem o banco de dados real.
        mockRepository = {
            findAll: vi.fn(),
            findId: vi.fn(),
            findNome: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            findClientes: vi.fn(),
            findOrganizacao: vi.fn()
        } as unknown as PessoaRepository;

        service = new PessoaService(mockRepository);
    });

    // TESTE DO MÉTODO SELECIONATODOS

    it('deve retornar todas as pessoas', async () => {

        // [ARRANGE]
        const pessoas = [
            { id_pessoa: 1, nome: 'João', tipo: 'Cliente' },
            { id_pessoa: 2, nome: 'Maria', tipo: 'Organização' }
        ];

        vi.mocked(mockRepository.findAll).mockResolvedValueOnce(pessoas as any);

        // [ACT]
        const resultado = await service.selecionaTodos();

        // [ASSERT]
        expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
        expect(resultado).toEqual(pessoas);
    });

    // TESTE DO MÉTODO SELECIONAID

    it('deve retornar uma pessoa pelo ID', async () => {

        // [ARRANGE]
        const id_pessoa = 1;

        const pessoa = [
            { id_pessoa, nome: 'João', tipo: 'Cliente' }
        ];

        vi.mocked(mockRepository.findId).mockResolvedValueOnce(pessoa as any);

        // [ACT]
        const resultado = await service.selecionaId(id_pessoa);

        // [ASSERT]
        expect(mockRepository.findId).toHaveBeenCalledWith(id_pessoa);
        expect(mockRepository.findId).toHaveBeenCalledTimes(1);
        expect(resultado).toEqual(pessoa);
    });

    // TESTE DO MÉTODO SELECIONANOME

    it('deve retornar uma pessoa pelo nome', async () => {

        // [ARRANGE]
        const nome = 'João';

        const pessoa = [
            { id_pessoa: 1, nome, tipo: 'Cliente' }
        ];

        vi.mocked(mockRepository.findNome).mockResolvedValueOnce(pessoa as any);

        // [ACT]
        const resultado = await service.selecionaNome(nome);

        // [ASSERT]
        expect(mockRepository.findNome).toHaveBeenCalledWith(nome);
        expect(mockRepository.findNome).toHaveBeenCalledTimes(1);
        expect(resultado).toEqual(pessoa);
    });

    // TESTE DO MÉTODO CRIAR

   it('deve criar uma pessoa', async () => {

    // [ARRANGE]
    const nome = 'João';
    const tipo = 'Cliente';

    const infoExtra = {
        data_nascimento: '2000-05-10'
    };

    const pessoaCriada = {
        insertId: 1,
        affectedRows: 1
    };

    vi.mocked(mockRepository.create).mockResolvedValueOnce(pessoaCriada as any);

    // [ACT]
    const resultado = await service.criar(nome, tipo, infoExtra);

    // [ASSERT]
    expect(mockRepository.create).toHaveBeenCalledTimes(1);

    const pessoaEnviada = vi.mocked(mockRepository.create).mock.calls[0][0];

    expect(pessoaEnviada).toBeInstanceOf(Pessoa);
    expect((pessoaEnviada as any)._nome).toBe(nome);
    expect((pessoaEnviada as any)._tipo).toBe(tipo);

    expect(mockRepository.create).toHaveBeenCalledWith(
        pessoaEnviada,
        infoExtra
    );

    expect(resultado).toEqual(pessoaCriada);
});

    // TESTE DO MÉTODO EDITAR

   it('deve editar uma pessoa', async () => {

    // [ARRANGE]
    const id = 1;
    const nome = 'João Atualizado';

    const infoExtra = {
        data_nascimento: '2001-05-10'
    };

    const pessoaAtualizada = {
        affectedRows: 1
    };

    vi.mocked(mockRepository.update).mockResolvedValueOnce(pessoaAtualizada as any);

    // [ACT]
    const resultado = await service.editar(id, nome, infoExtra);

    // [ASSERT]
    expect(mockRepository.update).toHaveBeenCalledTimes(1);

    const pessoaEnviada = vi.mocked(mockRepository.update).mock.calls[0][0];

    expect(pessoaEnviada).toBeInstanceOf(Pessoa);
    expect((pessoaEnviada as any)._nome).toBe(nome);
    expect((pessoaEnviada as any)._id_pessoa).toBe(id);

    expect(mockRepository.update).toHaveBeenCalledWith(
        pessoaEnviada,
        infoExtra
    );

    expect(resultado).toEqual(pessoaAtualizada);
});

    // TESTE DO MÉTODO SELECIONATODOSCLIENTES

    it('deve retornar todos os clientes', async () => {

        // [ARRANGE]
        const clientes = [
            { id_pessoa: 1, nome: 'João', tipo: 'Cliente' },
            { id_pessoa: 2, nome: 'Maria', tipo: 'Cliente' }
        ];

        vi.mocked(mockRepository.findClientes).mockResolvedValueOnce(clientes as any);

        // [ACT]
        const resultado = await service.selecionaTodosClientes();

        // [ASSERT]
        expect(mockRepository.findClientes).toHaveBeenCalledTimes(1);
        expect(resultado).toEqual(clientes);
    });

    // TESTE DO MÉTODO SELECIONATODAORGANIZACAO

    it('deve retornar todas as organizações', async () => {

        // [ARRANGE]
        const organizacoes = [
            { id_pessoa: 1, nome: 'Empresa A', tipo: 'Organização' },
            { id_pessoa: 2, nome: 'Empresa B', tipo: 'Organização' }
        ];

        vi.mocked(mockRepository.findOrganizacao).mockResolvedValueOnce(organizacoes as any);

        // [ACT]
        const resultado = await service.selecionaTodaOrganizacao();

        // [ASSERT]
        expect(mockRepository.findOrganizacao).toHaveBeenCalledTimes(1);
        expect(resultado).toEqual(organizacoes);
    });

});
