import { PessoaRepository } from "../repository/pessoa.repository";
import { Pessoa } from "../models/pessoa.model";

export class PessoaService {
  constructor(private _repository = new PessoaRepository()) {}

  async selecionaTodos() {
    return await this._repository.findAll();
  }

  async selecionaId(id_pessoa: number) {
    return await this._repository.findId(id_pessoa);
  }

  async selecionaNome(nome: string) {
    return await this._repository.findNome(nome);
  }

  async criar(nome: string, tipo: string, infoExtra: any) {
    const pessoa = Pessoa.criar(nome, tipo);
    return await this._repository.create(pessoa, infoExtra);
  }

  async editar(id: number, nome: string, infoExtra: any) {
    const pessoa = Pessoa.editar(nome, id);
    return await this._repository.update(pessoa, infoExtra);
  }

  async atualizarFotoPerfil(id_pessoa: number, url_foto_perfil: string) {
    return await this._repository.updateFotoPerfil(id_pessoa, url_foto_perfil);
  }
  async atualizarAvatarPadrao(
    id_pessoa: number,
    avatar_padrao: string
) {
    const avataresValidos = [
        "urso",
        "gato",
        "coelho",
        "loja",
        "robo"
    ];

    if (!avataresValidos.includes(avatar_padrao)) {
        throw new Error("Avatar inválido");
    }

    return await this._repository.updateAvatarPadrao(
        id_pessoa,
        avatar_padrao
    );
}

  async selecionaTodosClientes() {
    return await this._repository.findClientes();
  }

  async selecionaTodaOrganizacao() {
    return await this._repository.findOrganizacao();
  }
}
